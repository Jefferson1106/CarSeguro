const { randomBytes, scrypt: scryptCallback } = require('crypto');
const { promisify } = require('util');
const scrypt = promisify(scryptCallback);
module.exports = async function hashClave(clave) {
  if (typeof clave !== 'string' || clave.length < 8 || Buffer.byteLength(clave, 'utf8') > 1024) throw Object.assign(new Error('La clave debe tener al menos 8 caracteres y maximo 1024 bytes'), { statusCode: 400 });
  const sal = randomBytes(16).toString('hex');
  const hash = await scrypt(clave, sal, 64);
  return 'scrypt:' + sal + ':' + hash.toString('hex');
};
