
const express    = require('express');
const { TronWeb } = require('tronweb');
const { PrismaClient } = require('@prisma/client');
const fs         = require('fs');
const path       = require('path');
const { logger } = require('../utils/logger');
const tronService = require('../services/tronService');

const router = express.Router();
const prisma = new PrismaClient();

// ─── Load ABI ─────────────────────────────────────────────────────────────────

const ABI_PATH = path.join(__dirname, '../abi/AurasPaySplitterTron.json');

let _artifact = null;
function loadArtifact() {
  if (!_artifact) {
    if (!fs.existsSync(ABI_PATH)) {
      throw new Error(
        'backend/abi/AurasPaySplitterTron.json not found. ' +
        'Deploy the contract first: cd tron && node scripts/deploy.js mainnet'
      );
    }
    _artifact = JSON.parse(fs.readFileSync(ABI_PATH, 'utf8'));
  }
  return _artifact;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SPLITTER_CONTRACT  = process.env.TRON_SPLITTER_CONTRACT  || '';
const TRON_NETWORK       = process.env.TRON_NETWORK            || 'mainnet'; // 'mainnet' | 'nile'
const PLATFORM_FEE_WALLET = process.env.TRON_PLATFORM_FEE_WALLET || 'THcfsWPwLdsWtqdkp3CJhTR5bnKsoGcP51';

// USDT TRC-20 contract addresses
const USDT_CONTRACTS = {
  mainnet: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
  nile:    'TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf'
};

// Energy limits (in SUN — 1 TRX = 1,000,000 SUN)
// These are MAX limits shown in TronLink; actual cost is usually much lower.
const FEE_LIMITS = {
  approve: 30_000_000,  //  30 TRX max — standard TRC-20 approve (~5 TRX actual)
  split:   80_000_000,  //  80 TRX max — splitTokenPayment: 2 transferFrom calls
  trx:     20_000_000   //  20 TRX max — splitPayment: 2 TRX transfers (~3 TRX actual)
};

// ─── TronWeb instances ────────────────────────────────────────────────────────

const TRONGRID_API_KEY = process.env.TRONGRID_API_KEY || '';
const TRON_FULL_HOST   = TRON_NETWORK === 'nile'
  ? 'https://nile.trongrid.io'
  : 'https://api.trongrid.io';

const tronWebHeaders = TRONGRID_API_KEY ? { 'TRON-PRO-API-KEY': TRONGRID_API_KEY } : {};

// Used for validation and address conversion
const tronWeb = new TronWeb({ fullHost: TRON_FULL_HOST, headers: tronWebHeaders });

// Used to build unsigned transactions for WalletConnect flow
const tronWebBuild = new TronWeb({ fullHost: TRON_FULL_HOST, headers: tronWebHeaders });

function isValidTron(address) {
  try { return address && tronWeb.isAddress(address); }
  catch { return false; }
}

function toHex(base58Address) {
  try { return tronWeb.address.toHex(base58Address); }
  catch { return base58Address; }
}

/**
 * Build a full unsigned Tron TriggerSmartContract transaction.
 */
async function buildUnsignedTx(contractAddress, functionSelector, options, parameters, senderAddress) {
  const { transaction, result } = await tronWebBuild.transactionBuilder.triggerSmartContract(
    contractAddress,
    functionSelector,
    options,
    parameters,
    tronWebBuild.address.toHex(senderAddress)
  );
  if (!result?.result) throw new Error(`Failed to build tx: ${JSON.stringify(result)}`);
  return transaction;
}

/**
 * Build a full unsigned TRX TransferContract transaction.
 * Building server-side avoids TronLink's WebView proxy making the HTTP call,
 * which causes "external request error" on some mobile versions.
 */
async function buildUnsignedTrxTransfer(to, amountSun, from) {
  const tx = await tronWebBuild.transactionBuilder.sendTrx(to, amountSun, from);
  if (!tx || !tx.txID) throw new Error(`Failed to build TRX transfer: ${JSON.stringify(tx)}`);
  return tx;
}

// ─── GET /api/tron-pay/:paymentId ────────────────────────────────────────────

router.get('/:paymentId', async (req, res) => {
  try {
    const payment = await prisma.payments.findFirst({
      where:  { public_id: req.params.paymentId },
      select: { id: true, label: true, status: true }
    });

    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    if (payment.status !== 'PENDING') {
      return res.status(410).json({ error: `Payment is ${payment.status}` });
    }

    res.json({
      label: payment.label || 'AURAS Pay',
      icon:  `${process.env.BACKEND_URL || ''}/logo.png`
    });
  } catch (err) {
    logger.error('Tron Pay GET error:', err);
    res.status(500).json({ error: 'Failed to get payment info' });
  }
});

// ─── POST /api/tron-pay/:paymentId ───────────────────────────────────────────

router.post('/:paymentId', async (req, res) => {
  try {
    const { paymentId }          = req.params;
    const { account, walletconnect } = req.body;  // walletconnect: true → return full unsigned txs

    // ── Validate inputs ────────────────────────────────────────────────────
    if (!account) {
      return res.status(400).json({ error: 'Missing account (customer Tron address)' });
    }
    if (!isValidTron(account)) {
      return res.status(400).json({ error: 'Invalid Tron address' });
    }
    if (!SPLITTER_CONTRACT || !isValidTron(SPLITTER_CONTRACT)) {
      return res.status(500).json({
        error: 'TRON_SPLITTER_CONTRACT not configured. Deploy the contract and add it to .env.'
      });
    }

    // ── Fetch payment ──────────────────────────────────────────────────────
    const payment = await prisma.payments.findFirst({
      where:  { public_id: paymentId },
      select: {
        id: true, amount: true, currency: true, network: true,
        recipient_address: true, status: true, label: true
      }
    });

    if (!payment)                      return res.status(404).json({ error: 'Payment not found' });
    if (payment.status !== 'PENDING')  return res.status(410).json({ error: `Payment is already ${payment.status}` });
    if (payment.network !== 'tron')    return res.status(400).json({ error: 'This endpoint only handles Tron payments' });

    if (!payment.recipient_address || !isValidTron(payment.recipient_address)) {
      return res.status(400).json({ error: 'Invalid merchant address on payment record' });
    }

    const merchantHex = toHex(payment.recipient_address);
    const currency    = payment.currency;

    // ── TRX — build unsigned splitPayment tx server-side ──────────────────
    // The client only needs to sign + broadcast. No transactionBuilder HTTP
    // calls from the WebView (which fail in TronLink mobile DApp browser).
    if (currency === 'TRX') {
      const amountSun = Math.round(parseFloat(payment.amount) * 1_000_000);

      logger.info(
        `Tron Pay TX built for ${paymentId}: ` +
        `${payment.amount} TRX → splitter → ${payment.recipient_address}`
      );

      const unsignedTx = await buildUnsignedTx(
        SPLITTER_CONTRACT,
        'splitPayment(address)',
        { callValue: amountSun, feeLimit: FEE_LIMITS.trx },
        [{ type: 'address', value: merchantHex }],
        account
      );

      return res.json({
        currency:            'TRX',
        requiresApproval:    false,
        message:             `${payment.label}`,
        unsignedTransaction: unsignedTx,
        transaction:         unsignedTx   // TronLink Transaction Request protocol field
      });
    }

    // ── USDT — build both unsigned txs server-side ─────────────────────────
    if (currency === 'USDT') {
      const usdtContract = USDT_CONTRACTS[TRON_NETWORK] || USDT_CONTRACTS.mainnet;
      const splitterHex  = toHex(SPLITTER_CONTRACT);
      const usdtHex      = toHex(usdtContract);
      const amountUnits  = Math.round(parseFloat(payment.amount) * 1_000_000);

      logger.info(
        `Tron Pay USDT TX built for ${paymentId}: ` +
        `${payment.amount} USDT → ${payment.recipient_address} via ${SPLITTER_CONTRACT}`
      );

      const [approveTx, splitTx] = await Promise.all([
        buildUnsignedTx(
          usdtContract,
          'approve(address,uint256)',
          { callValue: 0, feeLimit: FEE_LIMITS.approve },
          [{ type: 'address', value: splitterHex }, { type: 'uint256', value: amountUnits }],
          account
        ),
        buildUnsignedTx(
          SPLITTER_CONTRACT,
          'splitTokenPayment(address,address,uint256)',
          { callValue: 0, feeLimit: FEE_LIMITS.split },
          [{ type: 'address', value: usdtHex }, { type: 'address', value: merchantHex }, { type: 'uint256', value: amountUnits }],
          account
        )
      ]);

      return res.json({
        currency:             'USDT',
        requiresApproval:     true,
        message:              `${payment.label} — includes 1% AURAS Pay fee`,
        unsignedTransactions: [
          { step: 'approve', transaction: approveTx },
          { step: 'split',   transaction: splitTx   }
        ]
      });
    }

    return res.status(400).json({ error: `Unsupported currency for Tron: ${currency}` });

  } catch (err) {
    logger.error('Tron Pay POST error:', err);
    res.status(500).json({ error: 'Failed to build payment transaction' });
  }
});

// ─── POST /api/tron-pay/:paymentId/confirm ───────────────────────────────────
// Called by the frontend immediately after broadcasting a transaction.
// Verifies the txId directly via TronGrid and marks the payment COMPLETED.
// Falls back gracefully if the tx isn't indexed yet (frontend can keep polling).

router.post('/:paymentId/confirm', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { txId }      = req.body;

    if (!txId || typeof txId !== 'string' || txId.length < 10) {
      return res.status(400).json({ error: 'Missing or invalid txId' });
    }

    const payment = await prisma.payments.findFirst({
      where:  { public_id: paymentId },
      select: { id: true, amount: true, currency: true, network: true, recipient_address: true, status: true }
    });

    if (!payment)                     return res.status(404).json({ error: 'Payment not found' });
    if (payment.network !== 'tron')   return res.status(400).json({ error: 'Not a Tron payment' });
    if (payment.status === 'COMPLETED') {
      return res.json({ confirmed: true, status: 'COMPLETED' });
    }
    if (payment.status !== 'PENDING') {
      return res.status(410).json({ error: `Payment is ${payment.status}` });
    }

    // Retry up to 5 times — TronGrid can take a few seconds to index a new tx
    let result = { verified: false };
    for (let attempt = 0; attempt < 5; attempt++) {
      if (attempt > 0) await new Promise(r => setTimeout(r, 2000));
      result = await tronService.verifyPayment({
        txHash:    txId,
        recipient: payment.recipient_address,
        amount:    payment.amount,
        token:     payment.currency
      });
      if (result.verified) break;
      logger.info(`Tron confirm attempt ${attempt + 1}/5 for ${paymentId}: ${result.error || 'not verified'}`);
    }

    if (!result.verified) {
      return res.json({ confirmed: false, reason: result.error || 'Transaction not verified yet' });
    }

    await prisma.payments.update({
      where: { id: payment.id },
      data:  { status: 'COMPLETED', transaction_signature: txId, verified_at: new Date() }
    });

    logger.info(`Tron payment ${paymentId} confirmed via /confirm endpoint (tx: ${txId})`);
    return res.json({ confirmed: true, status: 'COMPLETED' });

  } catch (err) {
    logger.error('Tron confirm error:', err);
    res.status(500).json({ error: 'Failed to confirm payment' });
  }
});

module.exports = router;
