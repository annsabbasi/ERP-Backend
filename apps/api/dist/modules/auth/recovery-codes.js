"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RECOVERY_CODE_COUNT = void 0;
exports.newRecoveryCodes = newRecoveryCodes;
exports.normalizeRecoveryCode = normalizeRecoveryCode;
exports.hashRecoveryCode = hashRecoveryCode;
const node_crypto_1 = require("node:crypto");
const crypto_1 = require("./crypto");
// Recovery codes (§5.3.9): 10 single-use codes of 10 Crockford Base32 characters (50 bits),
// shown once as "ABCDE-FGHJK". Stored as an HMAC under a server key, so a copied table is
// not enough to try codes offline.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
exports.RECOVERY_CODE_COUNT = 10;
function newRecoveryCodes() {
    return Array.from({ length: exports.RECOVERY_CODE_COUNT }, () => {
        let code = '';
        for (let i = 0; i < 10; i++)
            code += ALPHABET[(0, node_crypto_1.randomInt)(32)];
        return `${code.slice(0, 5)}-${code.slice(5)}`;
    });
}
/** How people type them: any case, spaces or dashes, O for 0 and I or L for 1. */
function normalizeRecoveryCode(input) {
    return input.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
}
function hashRecoveryCode(key, input) {
    return (0, crypto_1.hmac)(key, normalizeRecoveryCode(input));
}
//# sourceMappingURL=recovery-codes.js.map