"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.randomToken = randomToken;
exports.sha256 = sha256;
exports.safeEqual = safeEqual;
exports.deriveKey = deriveKey;
exports.hmac = hmac;
exports.encrypt = encrypt;
exports.decrypt = decrypt;
const node_crypto_1 = require("node:crypto");
// Small, audited building blocks; nothing here logs or returns a secret it did not create.
/** 32 random bytes as base64url: refresh tokens, link tokens, MFA challenges (§10.6). */
function randomToken(bytes = 32) {
    return (0, node_crypto_1.randomBytes)(bytes).toString('base64url');
}
/** Tokens are stored as their SHA-256 only. */
function sha256(value) {
    return (0, node_crypto_1.createHash)('sha256').update(value, 'utf8').digest('hex');
}
function safeEqual(a, b) {
    const x = Buffer.from(a);
    const y = Buffer.from(b);
    return x.length === y.length && (0, node_crypto_1.timingSafeEqual)(x, y);
}
/** A sub-key for one purpose, so one secret never serves two. */
function deriveKey(master, purpose) {
    return Buffer.from((0, node_crypto_1.hkdfSync)('sha256', master, Buffer.alloc(0), `erp:${purpose}`, 32));
}
function hmac(key, value) {
    return (0, node_crypto_1.createHmac)('sha256', key).update(value, 'utf8').digest('hex');
}
const VERSION = 1;
/** AES-256-GCM: version (1) | IV (12) | tag (16) | ciphertext. */
function encrypt(key, plain) {
    const iv = (0, node_crypto_1.randomBytes)(12);
    const cipher = (0, node_crypto_1.createCipheriv)('aes-256-gcm', key, iv);
    const body = Buffer.concat([cipher.update(plain), cipher.final()]);
    return Buffer.concat([Buffer.from([VERSION]), iv, cipher.getAuthTag(), body]);
}
function decrypt(key, sealed) {
    if (sealed[0] !== VERSION)
        throw new Error('unknown ciphertext version');
    const decipher = (0, node_crypto_1.createDecipheriv)('aes-256-gcm', key, sealed.subarray(1, 13));
    decipher.setAuthTag(sealed.subarray(13, 29));
    return Buffer.concat([decipher.update(sealed.subarray(29)), decipher.final()]);
}
//# sourceMappingURL=crypto.js.map