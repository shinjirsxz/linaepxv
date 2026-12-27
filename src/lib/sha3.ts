/**
 * SHA3-512 murni TypeScript (tanpa dependency, tanpa node:crypto).
 *
 * Kenapa ada file ini: proof-of-work ChatGPT memakai SHA3-512, sedangkan
 * Web Crypto (crypto.subtle) TIDAK mendukung SHA-3, dan `import "crypto"`
 * dari Node butuh flag nodejs_compat di Cloudflare Workers. Implementasi
 * ini jalan di mana saja (Workers, Node, browser).
 *
 * Lane 64-bit disimpan sebagai pasangan Uint32 [lo, hi] (little-endian).
 */

const ROUNDS = 24;
const RATE = 72; // byte, untuk SHA3-512 (200 - 2*64)

const PI: number[] = [];
const ROTL: number[] = [];
const IOTA_LO = new Uint32Array(ROUNDS);
const IOTA_HI = new Uint32Array(ROUNDS);

// Konstanta rho/pi/iota dibangkitkan sekali saat modul dimuat.
(() => {
  let R = 1n;
  let x = 1;
  let y = 0;
  for (let round = 0; round < ROUNDS; round++) {
    [x, y] = [y, (2 * x + 3 * y) % 5];
    PI.push(2 * (5 * y + x));
    ROTL.push((((round + 1) * (round + 2)) / 2) % 64);
    let t = 0n;
    for (let j = 0; j < 7; j++) {
      R = ((R << 1n) ^ ((R >> 7n) * 0x71n)) % 256n;
      if (R & 2n) t ^= 1n << ((1n << BigInt(j)) - 1n);
    }
    IOTA_LO[round] = Number(t & 0xffffffffn);
    IOTA_HI[round] = Number((t >> 32n) & 0xffffffffn);
  }
})();

function keccakF(s: Uint32Array): void {
  const B = new Uint32Array(10);
  for (let round = 0; round < ROUNDS; round++) {
    // θ
    for (let i = 0; i < 10; i++) B[i] = s[i] ^ s[i + 10] ^ s[i + 20] ^ s[i + 30] ^ s[i + 40];
    for (let i = 0; i < 10; i += 2) {
      const prev = (i + 8) % 10;
      const next = (i + 2) % 10;
      const lo = B[next];
      const hi = B[next + 1];
      const dLo = ((lo << 1) | (hi >>> 31)) ^ B[prev];
      const dHi = ((hi << 1) | (lo >>> 31)) ^ B[prev + 1];
      for (let j = 0; j < 50; j += 10) {
        s[i + j] ^= dLo;
        s[i + j + 1] ^= dHi;
      }
    }
    // ρ + π
    let curLo = s[2];
    let curHi = s[3];
    for (let t = 0; t < 24; t++) {
      const n = ROTL[t];
      let nLo: number;
      let nHi: number;
      if (n < 32) {
        nHi = (curHi << n) | (curLo >>> (32 - n));
        nLo = (curLo << n) | (curHi >>> (32 - n));
      } else {
        const m = n - 32;
        nHi = (curLo << m) | (curHi >>> (32 - m));
        nLo = (curHi << m) | (curLo >>> (32 - m));
      }
      const p = PI[t];
      curLo = s[p];
      curHi = s[p + 1];
      s[p] = nLo;
      s[p + 1] = nHi;
    }
    // χ
    for (let j = 0; j < 50; j += 10) {
      for (let i = 0; i < 10; i++) B[i] = s[j + i];
      for (let i = 0; i < 10; i++) s[j + i] ^= ~B[(i + 2) % 10] & B[(i + 4) % 10];
    }
    // ι
    s[0] ^= IOTA_LO[round];
    s[1] ^= IOTA_HI[round];
  }
}

const HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
const encoder = new TextEncoder();

/** SHA3-512 dari string (UTF-8) → hex 128 karakter. */
export function sha3_512Hex(input: string): string {
  const msg = encoder.encode(input);
  const padded = new Uint8Array(Math.ceil((msg.length + 1) / RATE) * RATE);
  padded.set(msg);
  padded[msg.length] ^= 0x06;
  padded[padded.length - 1] ^= 0x80;

  const state = new Uint32Array(50);
  for (let off = 0; off < padded.length; off += RATE) {
    for (let i = 0; i < RATE / 4; i++) {
      const b = off + i * 4;
      state[i] ^= padded[b] | (padded[b + 1] << 8) | (padded[b + 2] << 16) | (padded[b + 3] << 24);
    }
    keccakF(state);
  }

  let hex = "";
  for (let i = 0; i < 16; i++) {
    const w = state[i];
    hex += HEX[w & 0xff] + HEX[(w >>> 8) & 0xff] + HEX[(w >>> 16) & 0xff] + HEX[(w >>> 24) & 0xff];
  }
  return hex;
}
