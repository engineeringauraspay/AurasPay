const crypto = require('crypto');

/**
 * Generates a secure, URL-safe public identifier for payment links.
 * Format: pay_[22 base64url chars] (132 bits entropy)
 * Example: pay_7kX9mNpQ2sT4vW6yZ8aB1c
 *
 * @returns {string} A unique public identifier
 */
function generatePublicId() {
  // Generate 16 random bytes (128 bits of entropy)
  const randomBytes = crypto.randomBytes(16);

  // Convert to base64url (URL-safe base64)
  // base64url uses - and _ instead of + and /, and has no padding
  const base64url = randomBytes
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');

  // Return with pay_ prefix (22 chars from 16 bytes = ~128 bits entropy)
  return `pay_${base64url}`;
}

/**
 * Validates a public ID format.
 * @param {string} publicId - The public ID to validate
 * @returns {boolean} True if the format is valid
 */
function isValidPublicId(publicId) {
  if (!publicId || typeof publicId !== 'string') {
    return false;
  }

  // Must start with 'pay_' and have 22 base64url characters after
  const pattern = /^pay_[A-Za-z0-9_-]{22}$/;
  return pattern.test(publicId);
}

module.exports = {
  generatePublicId,
  isValidPublicId
};
