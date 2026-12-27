/**
 * Penyensoran data sensitif untuk leaderboard absen.
 *
 * Dipanggil di server (absen-store.ts) SEBELUM data keluar ke mana pun,
 * jadi berlaku untuk halaman web DAN endpoint bot.
 *
 * Yang disensor di teks nama:
 *   - nomor telepon / WhatsApp  (8 digit atau lebih, boleh ada +, spasi, -, ., ( ))
 *   - JID WhatsApp              (628xxx@s.whatsapp.net, xxx@lid, @c.us, @g.us)
 *   - alamat email
 */

/** Sensor deretan digit: sisakan 2 digit awal + 2 digit akhir. 6281234567890 → 62*********90 */
function maskDigits(digits: string): string {
  if (digits.length <= 4) return "*".repeat(digits.length);
  return digits.slice(0, 2) + "*".repeat(digits.length - 4) + digits.slice(-2);
}

const JID_RE = /\b\d{5,}(?::\d+)?@(?:s\.whatsapp\.net|lid|c\.us|g\.us|broadcast)\b/gi;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Deretan karakter yang "terlihat seperti nomor": diawali digit, boleh + di depan
const PHONE_RE = /\+?\d[\d\s().-]{6,}\d/g;

export function censorText(input: string): string {
  let out = input;

  out = out.replace(JID_RE, (m) => maskDigits(m.split("@")[0].replace(/\D/g, "")));

  out = out.replace(EMAIL_RE, (m) => {
    const [user, domain] = m.split("@");
    return `${user.slice(0, 1)}***@${domain}`;
  });

  out = out.replace(PHONE_RE, (m) => {
    const digits = m.replace(/\D/g, "");
    if (digits.length < 8) return m; // terlalu pendek untuk nomor telepon
    // Tanggal seperti 2024-10-17 / 17.10.2024 jangan ikut disensor
    if (/^(\d{4}[-.]\d{1,2}[-.]\d{1,2}|\d{1,2}[-.]\d{1,2}[-.]\d{4})$/.test(m.trim())) return m;
    const plus = m.trim().startsWith("+") ? "+" : "";
    return plus + maskDigits(digits);
  });

  return out;
}
