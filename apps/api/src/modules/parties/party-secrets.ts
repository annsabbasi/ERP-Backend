import { Injectable } from '@nestjs/common';
import { readAuthConfig } from '../auth/auth.config';
import { decrypt, deriveKey, encrypt, hmac } from '../auth/crypto';

// Sensitive party fields (Part 04 §4.9.4, Part 11 §11.1): national ID numbers and bank account
// numbers are stored only as AES-256-GCM ciphertext; national IDs also get a keyed hash so
// duplicates can be found without decrypting every row. Each purpose has its own sub-key,
// derived from AUTH_ENCRYPTION_KEY with HKDF, so no key serves two purposes.

type Keys = { idCipher: Buffer; idHash: Buffer; bankCipher: Buffer; fingerprint: Buffer };

/** The letters and digits of an identifier, in capitals: "35202-1234567-1" → "3520212345671". */
export function identifierCore(value: string): string {
  return value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}

/** The last ten digits of a phone number, or null when it has fewer than seven. */
export function phoneKey(phone: string | null | undefined): string | null {
  const digits = (phone ?? '').replace(/\D/g, '');
  return digits.length >= 7 ? digits.slice(-10) : null;
}

@Injectable()
export class PartySecrets {
  private cached?: Keys;

  private get keys(): Keys {
    if (!this.cached) {
      const master = readAuthConfig().encryptionKey;
      if (!master) {
        throw new Error('AUTH_ENCRYPTION_KEY is not set, so sensitive party fields cannot be used');
      }
      this.cached = {
        idCipher: deriveKey(master, 'party-identity-numbers'),
        idHash: deriveKey(master, 'party-identity-hash'),
        bankCipher: deriveKey(master, 'party-bank-accounts'),
        fingerprint: deriveKey(master, 'party-audit-fingerprints'),
      };
    }
    return this.cached;
  }

  sealNationalId(value: string): { encrypted: Uint8Array<ArrayBuffer>; hash: string } {
    return {
      encrypted: toBytes(encrypt(this.keys.idCipher, Buffer.from(value, 'utf8'))),
      hash: this.nationalIdHash(value),
    };
  }

  openNationalId(sealed: Uint8Array): string {
    return decrypt(this.keys.idCipher, Buffer.from(sealed)).toString('utf8');
  }

  /** The same for "35202-1234567-1" and "3520212345671", so formatting cannot hide a duplicate. */
  nationalIdHash(value: string): string {
    return hmac(this.keys.idHash, identifierCore(value));
  }

  sealBankAccount(value: string): Uint8Array<ArrayBuffer> {
    return toBytes(encrypt(this.keys.bankCipher, Buffer.from(value, 'utf8')));
  }

  openBankAccount(sealed: Uint8Array): string {
    return decrypt(this.keys.bankCipher, Buffer.from(sealed)).toString('utf8');
  }

  /**
   * A short keyed fingerprint of a sensitive value for the audit log: it shows that the value
   * changed without revealing it, and cannot be reversed without the key.
   */
  fingerprint(value: string | null): string | null {
    return value === null
      ? null
      : `#${hmac(this.keys.fingerprint, identifierCore(value)).slice(0, 12)}`;
  }
}

/** A fresh Uint8Array over its own ArrayBuffer, as Prisma's Bytes fields expect. */
function toBytes(buffer: Buffer): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(buffer.length));
  bytes.set(buffer);
  return bytes;
}
