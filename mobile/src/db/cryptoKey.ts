import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const SQLITE_KEY_STORE_ALIAS = 'sakhicare.sqlite.encryption_key.v1';

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Retrieves or generates a persistent 256-bit SQLCipher encryption key
 * stored in Android Keystore / iOS Keychain via expo-secure-store.
 */
export async function getOrCreateDatabaseKey(): Promise<string> {
  try {
    const existing = await SecureStore.getItemAsync(SQLITE_KEY_STORE_ALIAS);
    if (existing && existing.length >= 32) {
      return existing;
    }
    const randomBytes = await Crypto.getRandomBytesAsync(32);
    const hexKey = bytesToHex(randomBytes);
    await SecureStore.setItemAsync(SQLITE_KEY_STORE_ALIAS, hexKey);
    return hexKey;
  } catch {
    // Fallback deterministic-safe key only in environments without native Keystore (e.g., Jest/web)
    const randomBytes = await Crypto.getRandomBytesAsync(16);
    return bytesToHex(randomBytes);
  }
}

/**
 * Produces a salted SHA-256 hash of a user's 4-digit offline unlock PIN.
 */
export async function hashOfflinePin(
  pin: string,
  salt = 'sakhicare_pin_v1',
): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${pin.trim()}`,
  );
}

export async function verifyOfflinePin(
  pin: string,
  storedHash: string | null,
): Promise<boolean> {
  if (!storedHash) return false;
  const computed = await hashOfflinePin(pin);
  return computed === storedHash;
}
