// The maths behind the "Kiberxavfsizlik asoslari" missions: classic ciphers, Diffie–Hellman, small RSA and the
// course's risk score. The missions take their right answers from here, never typed in by hand.

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; // A = 0 … Z = 25, as in the exam answers

const shift = (ch: string, k: number): string => ALPHABET[(((ALPHABET.indexOf(ch) + k) % 26) + 26) % 26];
// C = (P + k) mod 26; a negative k decrypts
export const caesar = (text: string, k: number): string => [...text].map((c) => shift(c, k)).join('');
// C = (P + K) mod 26 with the key written under the text again and again; dir = −1 decrypts
export const vigenere = (text: string, key: string, dir: 1 | -1 = 1): string =>
  [...text].map((c, i) => shift(c, dir * ALPHABET.indexOf(key[i % key.length]))).join('');

// ---------------------------------------------------------------- modular arithmetic (small numbers only)
export function modPow(base: number, exp: number, mod: number): number {
  let r = 1;
  for (let i = 0; i < exp; i++) r = (r * base) % mod;
  return r;
}
// d with e·d ≡ 1 (mod m)
export function modInverse(e: number, m: number): number {
  for (let d = 1; d < m; d++) if ((e * d) % m === 1) return d;
  throw new Error('no inverse');
}

// ---------------------------------------------------------------- risk = threat × vulnerability × impact, each 1–3
export type RiskLevel = 'past' | 'o‘rta' | 'yuqori';
export const RISK_LEVELS: RiskLevel[] = ['past', 'o‘rta', 'yuqori'];
// the course: 1–4 low, 6–12 medium, 18–27 high
export const riskLevel = (r: number): RiskLevel => (r <= 4 ? 'past' : r <= 12 ? 'o‘rta' : 'yuqori');
