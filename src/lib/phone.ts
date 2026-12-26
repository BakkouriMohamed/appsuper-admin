/** Met un numéro au format international. Un numéro marocain peut commencer par 05, 06, 07 ou 08. */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/[\s.()-]/g, "");
  if (digits.startsWith("00")) digits = `+${digits.slice(2)}`;
  if (/^0[5-8]\d{8}$/.test(digits)) return `+212${digits.slice(1)}`;
  if (digits.startsWith("+212")) {
    const local = digits.slice(4).replace(/^0/, "");
    return /^[5-8]\d{8}$/.test(local) ? `+212${local}` : null;
  }
  return /^\+[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

/** +212612345678 devient 06 12 34 56 78. Les autres pays gardent leur format international. */
export function formatPhone(phone: string): string {
  if (!phone.startsWith("+212")) return phone;
  return `0${phone.slice(4)}`.replace(/(\d{2})(?=\d)/g, "$1 ");
}
