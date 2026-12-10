"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PartySecrets = void 0;
exports.identifierCore = identifierCore;
exports.phoneKey = phoneKey;
const common_1 = require("@nestjs/common");
const auth_config_1 = require("../auth/auth.config");
const crypto_1 = require("../auth/crypto");
/** The letters and digits of an identifier, in capitals: "35202-1234567-1" → "3520212345671". */
function identifierCore(value) {
    return value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}
/** The last ten digits of a phone number, or null when it has fewer than seven. */
function phoneKey(phone) {
    const digits = (phone ?? '').replace(/\D/g, '');
    return digits.length >= 7 ? digits.slice(-10) : null;
}
let PartySecrets = class PartySecrets {
    cached;
    get keys() {
        if (!this.cached) {
            const master = (0, auth_config_1.readAuthConfig)().encryptionKey;
            if (!master) {
                throw new Error('AUTH_ENCRYPTION_KEY is not set, so sensitive party fields cannot be used');
            }
            this.cached = {
                idCipher: (0, crypto_1.deriveKey)(master, 'party-identity-numbers'),
                idHash: (0, crypto_1.deriveKey)(master, 'party-identity-hash'),
                bankCipher: (0, crypto_1.deriveKey)(master, 'party-bank-accounts'),
                fingerprint: (0, crypto_1.deriveKey)(master, 'party-audit-fingerprints'),
            };
        }
        return this.cached;
    }
    sealNationalId(value) {
        return {
            encrypted: toBytes((0, crypto_1.encrypt)(this.keys.idCipher, Buffer.from(value, 'utf8'))),
            hash: this.nationalIdHash(value),
        };
    }
    openNationalId(sealed) {
        return (0, crypto_1.decrypt)(this.keys.idCipher, Buffer.from(sealed)).toString('utf8');
    }
    /** The same for "35202-1234567-1" and "3520212345671", so formatting cannot hide a duplicate. */
    nationalIdHash(value) {
        return (0, crypto_1.hmac)(this.keys.idHash, identifierCore(value));
    }
    sealBankAccount(value) {
        return toBytes((0, crypto_1.encrypt)(this.keys.bankCipher, Buffer.from(value, 'utf8')));
    }
    openBankAccount(sealed) {
        return (0, crypto_1.decrypt)(this.keys.bankCipher, Buffer.from(sealed)).toString('utf8');
    }
    /**
     * A short keyed fingerprint of a sensitive value for the audit log: it shows that the value
     * changed without revealing it, and cannot be reversed without the key.
     */
    fingerprint(value) {
        return value === null
            ? null
            : `#${(0, crypto_1.hmac)(this.keys.fingerprint, identifierCore(value)).slice(0, 12)}`;
    }
};
exports.PartySecrets = PartySecrets;
exports.PartySecrets = PartySecrets = __decorate([
    (0, common_1.Injectable)()
], PartySecrets);
/** A fresh Uint8Array over its own ArrayBuffer, as Prisma's Bytes fields expect. */
function toBytes(buffer) {
    const bytes = new Uint8Array(new ArrayBuffer(buffer.length));
    bytes.set(buffer);
    return bytes;
}
//# sourceMappingURL=party-secrets.js.map