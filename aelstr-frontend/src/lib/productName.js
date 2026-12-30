const format = (n) => Number(n).toLocaleString('id-ID');

/**
 * Memecah nama nominal supaya jumlahnya bisa ditonjolkan di kartu.
 * "284 (254+30) Diamonds" menjadi { amount: "284", unit: "Diamonds", bonus: "254 + bonus 30" }.
 * Nama tanpa angka di depan, seperti "Weekly Diamonds Pass", hanya mengisi unit.
 */
export function splitProductName(name) {
  const withBonus = name.match(/^(\d+) \((\d+)\+(\d+)\) (.+)$/);
  if (withBonus) {
    const [, total, base, extra, unit] = withBonus;
    if (Number(base) + Number(extra) === Number(total)) {
      return {
        amount: format(total),
        unit,
        bonus: extra === '0' ? '' : `${format(base)} + bonus ${format(extra)}`,
      };
    }
  }

  const plain = name.match(/^(\d[\d.]*) (.+)$/);
  if (plain) return { amount: format(plain[1].replaceAll('.', '')), unit: plain[2], bonus: '' };

  return { amount: '', unit: name, bonus: '' };
}
