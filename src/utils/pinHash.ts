export const PIN_DISABLED_VALUE = "NO_PIN_ENABLED";

export function isPinEnabled(pinHash?: string | null): boolean {
  return Boolean(pinHash && pinHash !== PIN_DISABLED_VALUE);
}

export async function hashPin(uid: string, pin: string): Promise<string> {
  const normalizedPin = pin.trim();
  if (!/^\d{6}$/.test(normalizedPin)) {
    throw new Error("PIN harus terdiri dari 6 digit angka.");
  }

  const payload = `catatan-keuangan:v1:${uid}:${normalizedPin}`;
  const data = new TextEncoder().encode(payload);
  const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function verifyPinHash(
  uid: string,
  pin: string,
  expectedHash: string,
): Promise<boolean> {
  if (!isPinEnabled(expectedHash) || !expectedHash) return false;
  const candidate = await hashPin(uid, pin);
  if (candidate.length !== expectedHash.length) return false;

  let diff = 0;
  for (let i = 0; i < candidate.length; i += 1) {
    diff |= candidate.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  return diff === 0;
}
