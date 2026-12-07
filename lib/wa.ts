/** Link WhatsApp ke nomor tertentu, dengan pesan awal (opsional). */
export function waUrl(number: string, text?: string) {
  const n = (number || '').replace(/\D/g, '');
  return `https://wa.me/${n}` + (text ? `?text=${encodeURIComponent(text)}` : '');
}

/** Pesan "Halo Indoprima, saya mau tanya harga …". */
export const hargaText = (n: string) => 'Halo Indoprima, saya mau tanya harga ' + n;
