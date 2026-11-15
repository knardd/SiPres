const crypto = require('crypto');

const CHARSET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Menghasilkan token acak kombinasi angka dan huruf kapital (cryptographically secure).
 * @param {number} length Panjang token (default: 8)
 * @returns {string} Contoh: '7K9X2M4P'
 */
function generateParentToken(length = 8) {
  let result = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = crypto.randomInt(0, CHARSET.length);
    result += CHARSET[randomIndex];
  }
  return result;
}

module.exports = { generateParentToken };
