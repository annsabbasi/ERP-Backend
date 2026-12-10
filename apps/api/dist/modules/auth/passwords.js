"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ARGON2_ALGORITHM = exports.ARGON2_PARAMS = void 0;
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
exports.needsRehash = needsRehash;
exports.dummyPasswordHash = dummyPasswordHash;
exports.isCommonPassword = isCommonPassword;
exports.passwordRules = passwordRules;
exports.assertPasswordAllowed = assertPasswordAllowed;
exports.singleFactorOk = singleFactorOk;
const contracts_1 = require("@erp/contracts");
const argon2_1 = require("@node-rs/argon2");
const language_common_1 = require("@zxcvbn-ts/language-common");
const problem_1 = require("../../common/problem");
// Password storage and policy (Part 05 §5.4, OWASP Password Storage Cheat Sheet).
/** Argon2id at the OWASP minimum: 19 MiB, 2 iterations, parallelism 1. */
exports.ARGON2_PARAMS = { memoryCost: 19_456, timeCost: 2, parallelism: 1 };
exports.ARGON2_ALGORITHM = 'argon2id';
/** The Argon2id hash (PHC string: the parameters are stored in it). */
function hashPassword(password) {
    // Algorithm.Argon2id is 2 in @node-rs/argon2; the PHC string records it as well.
    return (0, argon2_1.hash)((0, contracts_1.normalizePassword)(password), { ...exports.ARGON2_PARAMS, algorithm: 2 });
}
async function verifyPassword(stored, password) {
    try {
        return await (0, argon2_1.verify)(stored, (0, contracts_1.normalizePassword)(password));
    }
    catch {
        return false;
    }
}
/** A hash made with weaker parameters than today's is replaced at the next sign-in. */
function needsRehash(stored) {
    const m = /^\$argon2id\$v=\d+\$m=(\d+),t=(\d+),p=(\d+)\$/.exec(stored);
    if (!m)
        return true;
    return (Number(m[1]) < exports.ARGON2_PARAMS.memoryCost ||
        Number(m[2]) < exports.ARGON2_PARAMS.timeCost ||
        Number(m[3]) !== exports.ARGON2_PARAMS.parallelism);
}
/** Verified when an e-mail has no account, so both cases take the same time (§5.3.4). */
let dummyHash;
function dummyPasswordHash() {
    dummyHash ??= hashPassword('no account has this password, it only takes time');
    return dummyHash;
}
/** The 49,233 most common passwords (zxcvbn-ts common list), compared without case. */
const COMMON = new Set(language_common_1.dictionary['passwords-common'].map((p) => (0, contracts_1.normalizePassword)(p).toLowerCase()));
function isCommonPassword(password) {
    return COMMON.has((0, contracts_1.normalizePassword)(password).toLowerCase());
}
/** All rules, including the common-password list that only the server holds. */
function passwordRules(password, context) {
    return [
        ...(0, contracts_1.checkPassword)(password, context),
        { key: 'not_common', ok: !isCommonPassword(password) },
    ];
}
/** Throws 400 validation_failed, one error per broken rule, for the field `field`. */
function assertPasswordAllowed(password, context, field = 'password') {
    const broken = passwordRules(password, context).filter((r) => !r.ok);
    if (broken.length === 0)
        return;
    const messages = {
        length: `Use at least ${context.mfa ? contracts_1.PASSWORD_POLICY.minWithMfa : contracts_1.PASSWORD_POLICY.minWithoutMfa} characters`,
        max_length: `Use at most ${contracts_1.PASSWORD_POLICY.max} characters`,
        not_email: 'Do not use your e-mail address in the password',
        not_company: 'Do not use the company name in the password',
        not_common: 'This password is too common; choose another',
    };
    throw new problem_1.ProblemException('validation_failed', 'The password does not meet the rules', {
        errors: broken.map((r) => ({ field, message: messages[r.key] ?? r.key, code: r.key })),
    });
}
/** Long enough to be used without MFA (gap G16). */
function singleFactorOk(password) {
    return (0, contracts_1.passwordLength)(password) >= contracts_1.PASSWORD_POLICY.minWithoutMfa;
}
//# sourceMappingURL=passwords.js.map