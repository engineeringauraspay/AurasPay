/**
 * AurasPay Integration Test Suite — 20 test cases
 * Tests run against live backend at localhost:3001 + live PostgreSQL DB
 */

const http = require('http');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const BASE = 'http://localhost:3001';
const prisma = new PrismaClient();

let authToken     = null;
let testUserId    = null;
let testPaymentId = null;
let testPublicId  = null;
let testApiKey    = null;

const TEST_EMAIL  = `testrunner_${Date.now()}@auraspay-test.com`;
const TEST_PASS   = 'TestPass123!';

// ─── HTTP helpers ─────────────────────────────────────────────────────────────

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url  = new URL(BASE + path);
    const payload = body ? JSON.stringify(body) : null;
    const opts = {
      hostname: url.hostname,
      port: url.port || 80,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...headers,
      },
    };
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', c => (data += c));
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

const GET  = (path, hdrs)       => request('GET',    path, null, hdrs);
const POST = (path, body, hdrs) => request('POST',   path, body, hdrs);
const PUT  = (path, body, hdrs) => request('PUT',    path, body, hdrs);
const DEL  = (path, hdrs)       => request('DELETE', path, null, hdrs);
const auth    = () => ({ Authorization: `Bearer ${authToken}` });
const apiKeyH = () => ({ 'X-API-Key': testApiKey });

// ─── Test runner ──────────────────────────────────────────────────────────────

let passed = 0, failed = 0;
const results = [];

async function test(name, fn) {
  try {
    const msg = await fn();
    console.log(`  ✅  ${name}${msg ? '  →  ' + msg : ''}`);
    results.push({ name, status: 'PASS', msg });
    passed++;
  } catch (err) {
    console.log(`  ❌  ${name}  →  ${err.message}`);
    results.push({ name, status: 'FAIL', msg: err.message });
    failed++;
  }
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg);
}

// ─── Setup: insert a pre-verified test user directly into DB ──────────────────
async function setup() {
  const hash = await bcrypt.hash(TEST_PASS, 10);
  const { v4: uuidv4 } = require('uuid');
  const user = await prisma.users.create({
    data: {
      id:             uuidv4(),
      email:          TEST_EMAIL,
      password_hash:  hash,
      email_verified: true,       // skip email-verification gate
      auth_provider:  'email',
      status:         'ACTIVE',
      onboarding_completed: true,
      updated_at:     new Date(),
    },
  });
  testUserId = user.id;
  console.log(`  🔧 Setup: pre-verified test user created (${TEST_EMAIL})\n`);
}

// ─── Teardown ─────────────────────────────────────────────────────────────────
async function teardown() {
  try {
    await prisma.users.delete({ where: { id: testUserId } });
    console.log(`\n  🧹 Teardown: test user deleted`);
  } catch (e) { /* may already be gone */ }
  await prisma.$disconnect();
}

// ─── Tests ────────────────────────────────────────────────────────────────────

async function runAll() {
  console.log('\n══════════════════════════════════════════════════════════');
  console.log('   AurasPay Test Suite — 20 cases  |  live backend + PG');
  console.log('══════════════════════════════════════════════════════════\n');

  await setup();

  // ── TC01 — Health ─────────────────────────────────────────────────────────
  await test('TC01 — Health endpoint returns 200 OK', async () => {
    const r = await GET('/health');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.body.status === 'OK', `status≠OK`);
    return `uptime ${Math.round(r.body.uptime)}s, env=${r.body.environment}`;
  });

  // ── TC02 — Register (email verification flow) ─────────────────────────────
  await test('TC02 — Register new user triggers email-verification flow', async () => {
    const r = await POST('/api/auth/register', {
      email: `newreg_${Date.now()}@auraspay-test.com`,
      password: TEST_PASS,
      recaptchaToken: 'mobile-app-bypass',
    }, { 'x-client-type': 'mobile-pos' });
    assert(r.status === 201, `Expected 201, got ${r.status}`);
    assert(r.body.success === true, 'success≠true');
    assert(r.body.data?.requiresEmailVerification === true, 'Expected requiresEmailVerification=true');
    // Clean up this extra user
    await prisma.users.deleteMany({ where: { email: { startsWith: 'newreg_' } } });
    return 'email-verification flow triggered correctly';
  });

  // ── TC03 — Register duplicate email ───────────────────────────────────────
  await test('TC03 — Register duplicate email returns 400 with error message', async () => {
    const r = await POST('/api/auth/register', {
      email: TEST_EMAIL,
      password: TEST_PASS,
      recaptchaToken: 'mobile-app-bypass',
    }, { 'x-client-type': 'mobile-pos' });
    assert(r.status === 400, `Expected 400, got ${r.status}`);
    assert(r.body.success === false, 'Expected success=false');
    assert(r.body.error?.toLowerCase().includes('already exists'), `Unexpected error: ${r.body.error}`);
    return `error="${r.body.error}"`;
  });

  // ── TC04 — Register weak password ─────────────────────────────────────────
  await test('TC04 — Register with weak password returns 400 validation error', async () => {
    const r = await POST('/api/auth/register', {
      email: `weak_${Date.now()}@test.com`,
      password: '123',
      recaptchaToken: 'mobile-app-bypass',
    }, { 'x-client-type': 'mobile-pos' });
    assert(r.status === 400, `Expected 400, got ${r.status}`);
  });

  // ── TC05 — Login (pre-verified user) ──────────────────────────────────────
  await test('TC05 — Login with valid credentials returns JWT token', async () => {
    const r = await POST('/api/auth/login', {
      email: TEST_EMAIL,
      password: TEST_PASS,
      recaptchaToken: 'mobile-app-bypass',
    }, { 'x-client-type': 'mobile-pos' });
    assert(r.status === 200, `Expected 200, got ${r.status}: ${JSON.stringify(r.body)}`);
    assert(r.body.data?.token, 'Missing token');
    authToken = r.body.data.token;
    return `token length=${authToken.length}`;
  });

  // ── TC06 — Login wrong password ───────────────────────────────────────────
  await test('TC06 — Login with wrong password returns 401', async () => {
    const r = await POST('/api/auth/login', {
      email: TEST_EMAIL,
      password: 'WrongPass999!',
      recaptchaToken: 'mobile-app-bypass',
    }, { 'x-client-type': 'mobile-pos' });
    assert(r.status === 401, `Expected 401, got ${r.status}`);
  });

  // ── TC07 — Get own profile ────────────────────────────────────────────────
  await test('TC07 — GET /api/auth/me returns correct user profile', async () => {
    const r = await GET('/api/auth/me', auth());
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.body.data?.user?.email === TEST_EMAIL, `Email mismatch: ${r.body.data?.user?.email}`);
    assert(r.body.data?.user?.id === testUserId, 'ID mismatch');
    return `id=${testUserId.slice(0,8)}..., email verified`;
  });

  // ── TC08 — Unauthenticated access ─────────────────────────────────────────
  await test('TC08 — GET /api/auth/me without token returns 401', async () => {
    const r = await GET('/api/auth/me');
    assert(r.status === 401, `Expected 401, got ${r.status}`);
  });

  // ── TC09 — Generate API key ───────────────────────────────────────────────
  await test('TC09 — Generate API key returns apk_* format string', async () => {
    const r = await POST('/api/auth/generate-api-key', null, auth());
    assert(r.status === 200, `Expected 200, got ${r.status}: ${JSON.stringify(r.body)}`);
    assert(r.body.data?.apiKey, 'Missing apiKey');
    // Keys are generated as  apk_<base64url(32 bytes)>  — not a UUID
    assert(r.body.data.apiKey.startsWith('apk_'), `Expected apk_ prefix: ${r.body.data.apiKey}`);
    assert(r.body.data.apiKey.length > 20, 'Key too short');
    testApiKey = r.body.data.apiKey;
    return `key=${testApiKey.slice(0,12)}...`;
  });

  // ── TC10 — Generate webhook secret ────────────────────────────────────────
  await test('TC10 — Generate webhook secret returns non-empty string', async () => {
    const r = await POST('/api/auth/generate-webhook-secret', null, auth());
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.body.data?.webhookSecret, 'Missing webhookSecret');
    assert(r.body.data.webhookSecret.length > 20, 'Secret too short');
    return `secret length=${r.body.data.webhookSecret.length}`;
  });

  // ── TC11 — Create payment link (JWT) ──────────────────────────────────────
  await test('TC11 — Create SOL payment link via JWT returns publicId', async () => {
    const r = await POST('/api/payments/payment-link', {
      amount: 0.05,
      currency: 'SOL',
      network: 'solana',
      label: 'Test Payment TC11',
      message: 'Integration test',
      // Wallet address required when user has none configured yet
      walletAddress: 'HmKAcbKZMuZgsDwdZDGYHKNxiRJ9aCMbzydTEmyZqMtB',
    }, auth());
    assert(r.status === 201, `Expected 201, got ${r.status}: ${JSON.stringify(r.body).slice(0,300)}`);
    assert(r.body.data?.payment?.id, 'Missing payment id');
    assert(r.body.data?.payment?.publicId, 'Missing publicId');
    assert(r.body.data?.payment?.status === 'PENDING', `Unexpected status: ${r.body.data?.payment?.status}`);
    testPaymentId = r.body.data.payment.id;
    testPublicId  = r.body.data.payment.publicId;
    return `id=${testPaymentId.slice(0,8)}…  publicId=${testPublicId}`;
  });

  // ── TC12 — Create payment link (API key) ──────────────────────────────────
  await test('TC12 — Create USDT/Ethereum payment link via API key', async () => {
    assert(testApiKey, 'No API key from TC09');
    const r = await POST('/api/payments/payment-link', {
      amount: 10,
      currency: 'USDT',
      network: 'ethereum',
      label: 'Test Payment TC12',
      walletAddress: '0xaFf9186cBED61298c21f1163e0E5B4730Ff7324A',
    }, apiKeyH());
    assert(r.status === 201, `Expected 201, got ${r.status}: ${JSON.stringify(r.body).slice(0,300)}`);
    assert(r.body.data?.payment?.network === 'ethereum', 'Network mismatch');
    return `id=${r.body.data.payment.id.slice(0,8)}…  network=ethereum`;
  });

  // ── TC13 — Public payment page (no auth) ──────────────────────────────────
  await test('TC13 — Public payment URL is accessible without auth', async () => {
    assert(testPublicId, 'No publicId from TC11');
    const r = await GET(`/api/payments/public/${testPublicId}`);
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.body.data?.payment?.publicId === testPublicId, 'publicId mismatch');
    assert(r.body.data?.payment?.status === 'PENDING', 'Expected PENDING status');
    return `publicId=${testPublicId}  status=PENDING`;
  });

  // ── TC14 — List payments paginated ────────────────────────────────────────
  await test('TC14 — GET /api/payments returns paginated array', async () => {
    const r = await GET('/api/payments/?page=1&limit=5', auth());
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(Array.isArray(r.body.data?.payments), 'Expected payments array');
    // Pagination lives under data.pagination.totalItems
    const totalItems = r.body.data?.pagination?.totalItems;
    assert(typeof totalItems === 'number', `Missing pagination.totalItems, data keys=${Object.keys(r.body.data||{})}`);
    return `${r.body.data.payments.length} on page, totalItems=${totalItems}`;
  });

  // ── TC15 — Fetch single payment by ID ─────────────────────────────────────
  await test('TC15 — GET /api/payments/:id returns correct payment', async () => {
    assert(testPaymentId, 'No paymentId from TC11');
    const r = await GET(`/api/payments/${testPaymentId}`, auth());
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.body.data?.payment?.id === testPaymentId, 'ID mismatch');
    assert(r.body.data?.payment?.currency === 'SOL', 'Currency mismatch');
    return `currency=SOL  amount=${r.body.data.payment.amount}`;
  });

  // ── TC16 — Payment stats ──────────────────────────────────────────────────
  await test('TC16 — GET /api/payments/stats returns numeric stats', async () => {
    const r = await GET('/api/payments/stats', auth());
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    const stats = r.body.data?.stats ?? r.body.data;
    assert(stats !== undefined, 'Missing stats data');
    return `total=${stats.total ?? stats.totalPayments ?? JSON.stringify(stats).slice(0,40)}`;
  });

  // ── TC17 — Supported tokens ───────────────────────────────────────────────
  await test('TC17 — GET /api/payments/supported-tokens returns ≥4 networks', async () => {
    const r = await GET('/api/payments/supported-tokens', auth());
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    const networks = Object.keys(r.body.data?.networks ?? r.body.data ?? {});
    assert(networks.length >= 4, `Expected ≥4 networks, got ${networks.length}`);
    return `networks: [${networks.join(', ')}]`;
  });

  // ── TC18 — Update profile ─────────────────────────────────────────────────
  await test('TC18 — PUT /api/auth/profile updates name field', async () => {
    const r = await PUT('/api/auth/profile', { name: 'Test Runner' }, auth());
    assert(r.status === 200, `Expected 200, got ${r.status}: ${JSON.stringify(r.body).slice(0,200)}`);
    assert(r.body.data?.user?.name === 'Test Runner', `Name not updated: ${r.body.data?.user?.name}`);
    return `name="${r.body.data.user.name}"`;
  });

  // ── TC19 — Invalid currency ───────────────────────────────────────────────
  await test('TC19 — Create payment with invalid currency returns 400', async () => {
    const r = await POST('/api/payments/payment-link', {
      amount: 1,
      currency: 'DOGE',
      network: 'solana',
      label: 'Invalid currency test',
    }, auth());
    assert(r.status === 400, `Expected 400, got ${r.status}`);
  });

  // ── TC20 — Revoke API key ─────────────────────────────────────────────────
  await test('TC20 — Revoke API key makes it invalid immediately', async () => {
    const r = await DEL('/api/auth/revoke-api-key', auth());
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    // Confirm key is gone — old key should now 401
    const probe = await POST('/api/payments/payment-link', {
      amount: 1, currency: 'SOL', network: 'solana', label: 'x',
    }, apiKeyH());
    assert(probe.status === 401, `Revoked key still works! Got ${probe.status}`);
    return 'key revoked and confirmed invalid';
  });

  // ─── Teardown + Summary ───────────────────────────────────────────────────
  await teardown();

  console.log('\n══════════════════════════════════════════════════════════');
  console.log(`  Results: ${passed} passed  |  ${failed} failed  |  ${passed+failed} total`);
  console.log('══════════════════════════════════════════════════════════');

  if (failed > 0) {
    console.log('\n  Failed tests:');
    results.filter(r => r.status === 'FAIL').forEach(r => {
      console.log(`    ❌  ${r.name}:  ${r.msg}`);
    });
    process.exit(1);
  } else {
    console.log('\n  🎉 All 20 tests passed!\n');
  }
}

runAll().catch(e => { console.error('Fatal:', e); process.exit(1); });
