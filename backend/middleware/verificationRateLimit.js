const rateLimitStore = new Map();

// Configuration
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

function checkRateLimit(email) {
  const now = Date.now();
  const record = rateLimitStore.get(email);

  // No record or expired window - allow attempt
  if (!record || now >= record.resetAt.getTime()) {
    return {
      allowed: true,
      attemptsRemaining: MAX_ATTEMPTS - 1,
      resetAt: new Date(now + WINDOW_MS)
    };
  }

  // Check if limit exceeded
  if (record.attempts >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      attemptsRemaining: 0,
      resetAt: record.resetAt
    };
  }

  // Within limit
  return {
    allowed: true,
    attemptsRemaining: MAX_ATTEMPTS - record.attempts - 1,
    resetAt: record.resetAt
  };
}

function incrementRateLimit(email) {
  const now = Date.now();
  const record = rateLimitStore.get(email);

  if (!record || now >= record.resetAt.getTime()) {
    // Create new record or reset expired one
    rateLimitStore.set(email, {
      attempts: 1,
      resetAt: new Date(now + WINDOW_MS)
    });
  } else {
    // Increment existing record
    record.attempts += 1;
    rateLimitStore.set(email, record);
  }
}

function clearRateLimit(email) {
  rateLimitStore.delete(email);
}

function cleanupExpiredRecords() {
  const now = Date.now();
  let cleanedCount = 0;

  for (const [email, record] of rateLimitStore.entries()) {
    if (now >= record.resetAt.getTime()) {
      rateLimitStore.delete(email);
      cleanedCount++;
    }
  }

  if (cleanedCount > 0) {
    console.log(`[Rate Limit] Cleaned up ${cleanedCount} expired records`);
  }
}

function getRateLimitStats() {
  return {
    totalRecords: rateLimitStore.size,
    maxAttempts: MAX_ATTEMPTS,
    windowMinutes: WINDOW_MS / 60000
  };
}

// Start automatic cleanup
const cleanupInterval = setInterval(cleanupExpiredRecords, CLEANUP_INTERVAL_MS);

// Ensure cleanup stops when process exits
process.on('SIGTERM', () => {
  clearInterval(cleanupInterval);
});

process.on('SIGINT', () => {
  clearInterval(cleanupInterval);
});

module.exports = {
  checkRateLimit,
  incrementRateLimit,
  clearRateLimit,
  getRateLimitStats,
  MAX_ATTEMPTS,
  WINDOW_MS
};
