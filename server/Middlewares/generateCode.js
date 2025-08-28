const crypto = require('crypto');
const bcrypt = require('bcrypt');

async function generateHashedCode() {
  const plainCode = crypto
    .randomBytes(8) // 8 bytes gives more than 10 alphanumeric chars
    .toString('base64')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 10); // ensure exactly 10 chars

  const salt = await bcrypt.genSalt(10);
  const hashedCode = await bcrypt.hash(plainCode, salt);

  return { plainCode, hashedCode };
}

module.exports = generateHashedCode;
