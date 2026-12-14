export function normalizeCode(value) {
  return value.trim().toUpperCase();
}

export function isValidCode(value) {
  return /^[A-F0-9]{32}$/.test(value);
}

export function createCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}
