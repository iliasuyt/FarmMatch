export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function validEmail(email: string) {
  return email.trim().length <= 254 && /^[^\s@]+@[^\s@]+$/.test(email.trim());
}
