// Isi QRIS statis milik toko, hasil membaca gambar QRIS.
// Kalau ganti QRIS, cukup ganti teks ini. Nama toko dan NMID ikut terbaca dari sini.
const STATIC_QRIS =
  '00020101021126570011ID.DANA.WWW011893600915394529851102099452985110303UMI51440014ID.CO.QRIS.WWW0215ID10254159892640303UMI5204549953033605802ID5906Fakhri6015Kabupaten Lampu6105341536304EDA0';

// Format QRIS: kode 2 digit, panjang isi 2 digit, lalu isinya
function parseFields(text) {
  const fields = new Map();
  for (let i = 0; i < text.length; ) {
    const length = Number(text.slice(i + 2, i + 4));
    fields.set(text.slice(i, i + 2), text.slice(i + 4, i + 4 + length));
    i += 4 + length;
  }
  return fields;
}

const field = (tag, value) => tag + String(value.length).padStart(2, '0') + value;

// CRC-16/CCITT-FALSE, kode pengaman di akhir setiap QRIS
function crc16(text) {
  let crc = 0xffff;
  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

const staticFields = parseFields(STATIC_QRIS);

export const MERCHANT = {
  name: staticFields.get('59'),
  nmid: parseFields(staticFields.get('51')).get('02'),
};

/** Isi QRIS dengan nominal terkunci, jadi pembeli tidak perlu mengetik jumlahnya. */
export function qrisForAmount(amount) {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error(`Nominal QRIS tidak valid: ${amount}`);
  }

  const fields = new Map(staticFields);
  fields.set('01', '12'); // 11 = nominal diketik pembeli, 12 = nominal sudah ditentukan
  fields.set('54', String(amount));
  fields.delete('63');

  const body = [...fields]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([tag, value]) => field(tag, value))
    .join('') + '6304';

  return body + crc16(body);
}
