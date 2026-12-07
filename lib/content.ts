/**
 * Semua teks & gambar situs yang bisa diubah dari dashboard (menu "Konten Website").
 * Nilai default = isi situs saat ini, jadi situs tetap tampil sama sebelum ada yang diubah.
 * Setiap bagian disimpan sebagai satu baris JSON di tabel `settings`.
 */

export type Slide = { image: string; imagePos: string; alt: string; tag: string; title: string; text: string; ctaLabel: string; ctaType: 'wa' | 'link'; ctaLink: string; ctaWaText: string };
export type LinkItem = { label: string; href: string };
export type Usp = { title: string; text: string; icon: string };
export type Faq = { q: string; a: string };
export type GalleryItem = { image: string; alt: string };
export type Service = { title: string; text: string };

export type BusinessContent = {
  name: string; legalName: string; alternateNames: string[]; slogan: string; description: string;
  logoInitials: string; logoText: string;
  waNumber: string; phones: string[];
  streetAddress: string; locality: string; region: string; postalCode: string; addressFull: string;
  openingDays: string[]; opens: string; closes: string; hoursText: string; hoursShort: string;
  mapsUrl: string; latitude: string; longitude: string;
  areaServed: string[]; storeImage: string;
};

export type HomeContent = {
  seoTitle: string; seoDescription: string;
  topbarLeft: string; topbarRight: string;
  headerCtaLabel: string; headerCtaWaText: string; searchPlaceholder: string;
  slides: Slide[];
  banner1Label: string; banner1Title: string; banner1Cta: string; banner1Link: string;
  banner2Label: string; banner2Title: string; banner2Cta: string; banner2WaText: string;
  services: Service[];
  uspLabel: string;
  catalogEyebrow: string; catalogTitle: string; catalogAllWaText: string;
  inspirationTitle: string; inspirationText: string; gallery: GalleryItem[];
  storeTitle: string; storeText: string; directionsLabel: string; chatLabel: string; chatWaText: string;
  floatingWaText: string;
};

export type PlafonContent = {
  seoTitle: string; seoDescription: string; heroImage: string;
  headerSubtitle: string; headerCtaLabel: string; headerCtaWaText: string;
  heroTitle: string; heroText: string;
  uspEyebrow: string; uspTitle: string; usps: Usp[];
  calcEyebrow: string; calcTitle: string; calcNote: string; calcCta: string; calcCtaNote: string;
  ekatalogImage: string; ekatalogEyebrow: string; ekatalogTitle: string; ekatalogText: string; ekatalogCta: string; ekatalogWaText: string;
  variantOrder: string;
  ornamenEyebrow: string; ornamenTitle: string; ornamenText: string;
  faqTitle: string; faqs: Faq[];
  footerText: string;
};

export type FooterContent = {
  tagline: string;
  col1Title: string; col1Links: LinkItem[];
  col2Title: string; col2Links: LinkItem[];
  contactTitle: string; copyright: string;
};

export type SiteContent = { business: BusinessContent; home: HomeContent; plafon: PlafonContent; footer: FooterContent };
export type SectionKey = keyof SiteContent;

export const ICONS: Record<string, { label: string; path: string }> = {
  api: { label: 'Api', path: 'M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-7.5z' },
  air: { label: 'Tetes air', path: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z' },
  rayap: { label: 'Serangga', path: 'M9 7a3 3 0 0 1 6 0M8 9h8v6a4 4 0 0 1-8 0V9zM4 13h4M16 13h4M5 8l3 2M19 8l-3 2M5 19l3-2M19 19l-3-2M12 9v10' },
  perisai: { label: 'Perisai', path: 'M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6l7-3zM9 12l2 2 4-4' },
  daurulang: { label: 'Daur ulang', path: 'M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3M5 4v4h4M19 20v-4h-4' },
  bintang: { label: 'Bintang', path: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6z' },
};

export const DEFAULT_CONTENT: SiteContent = {
  business: {
    name: 'Indoprima Bulukumba',
    legalName: 'PT Indoprima Aluminium',
    alternateNames: ['Indo Prima (Toko Bahan Bangunan dan Interior)', 'Indoprima', 'Toko Indoprima Aluminium Bulukumba', 'Toko Indoprima (TACO)'],
    slogan: 'Spesialis Interior & Atap',
    description:
      'Toko bahan bangunan spesialis interior & atap di Bulukumba, Sulawesi Selatan: plafon PVC Mozart, wall panel WPC, HPL & vinyl lantai TACO, ornamen fitting lampu, hardware furniture TACO, spandek custom dan baja ringan. Gratis konsultasi & hitung kebutuhan bahan via WhatsApp.',
    logoInitials: 'IP',
    logoText: 'INDOPRIMA',
    waNumber: '6282226897783',
    phones: ['0822-2689-7783', '0851-6653-9038'],
    streetAddress: 'Jl. Mairo Ela-Ela, Kec. Ujung Bulu',
    locality: 'Bulukumba',
    region: 'Sulawesi Selatan',
    postalCode: '92518',
    addressFull: 'Jl. Mairo Ela-Ela, Kec. Ujung Bulu, Kabupaten Bulukumba, Sulawesi Selatan 92518',
    openingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '08:00',
    closes: '17:00',
    hoursText: 'Senin – Sabtu: 08.00 – 17.00 WITA · Minggu: Tutup',
    hoursShort: 'Senin–Sabtu 08.00–17.00 WITA',
    mapsUrl:
      'https://www.google.com/maps/place/Indo+Prima+(Toko+Bahan+Bangunan+dan+Interior)/@-5.5487803,120.2078513,561m/data=!3m2!1e3!4b1!4m6!3m5!1s0x2dbbff84f67a9d03:0x6b80ca90106c0e2e!8m2!3d-5.5487803!4d120.2078513!16s%2Fg%2F11v0j873kl',
    latitude: '-5.5487803',
    longitude: '120.2078513',
    areaServed: ['Bulukumba', 'Bantaeng', 'Sinjai', 'Jeneponto', 'Bone', 'Makassar', 'Luwu Timur'],
    storeImage: '/img/a4ad09247e89b3e45af0ca709da2a732.jpg',
  },
  home: {
    seoTitle: 'Indoprima Bulukumba — Spesialis Interior & Atap',
    seoDescription:
      'Spesialis interior & atap di Bulukumba: plafon PVC, wall panel, HPL & vinyl TACO, spandek custom dan baja ringan. Konsultasi & hitung bahan gratis via WhatsApp.',
    topbarLeft: 'Gratis konsultasi & hitung kebutuhan bahan via WhatsApp',
    topbarRight: 'Jl. Mairo Ela-Ela, Ujung Bulu, Bulukumba · Senin–Sabtu 08.00–17.00 WITA',
    headerCtaLabel: 'Konsultasi Admin',
    headerCtaWaText: 'Halo Indoprima, saya mau konsultasi',
    searchPlaceholder: 'Cari plafon PVC, wallpanel, spandek, HPL…',
    slides: [
      { image: '/img/a4ad09247e89b3e45af0ca709da2a732.jpg', imagePos: '70% 40%', alt: 'Toko Indoprima Aluminium Bulukumba', tag: 'Toko kami di Bulukumba', title: 'Spesialis Interior & Atap — plafon PVC sampai spandek, lengkap di sini.', text: 'Kirim ukuran ruangan atau atap Anda. Admin bantu hitungkan bahan dan kirim penawaran lewat WhatsApp.', ctaLabel: 'Konsultasi Gratis', ctaType: 'wa', ctaLink: '', ctaWaText: 'Halo Indoprima, saya mau tanya harga dan konsultasi kebutuhan bahan' },
      { image: '/img/461c0d59358617ef23d0591e2d410244.jpg', imagePos: 'center 45%', alt: 'Plafon PVC putih dengan drop ceiling motif kayu', tag: 'Plafon PVC', title: 'Plafon PVC motif kayu & putih — anti rayap, tanpa cat.', text: 'Puluhan motif siap kirim, lengkap dengan lis dan aksesoris pemasangan.', ctaLabel: 'Lihat Motif Plafon', ctaType: 'link', ctaLink: '/plafon-pvc', ctaWaText: '' },
      { image: '/img/c00666749cdc7bbee1fa17f5287a3997.jpg', imagePos: 'center', alt: 'Lembaran spandek', tag: 'Atap', title: 'Spandek dipotong sesuai ukuran atap Anda.', text: 'Kirim panjang atap, kami siapkan lembaran yang pas. Lengkap dengan rangka baja ringan.', ctaLabel: 'Pesan Spandek', ctaType: 'wa', ctaLink: '', ctaWaText: 'Halo Indoprima, saya mau tanya harga spandek custom' },
    ],
    banner1Label: 'KALKULATOR GRATIS',
    banner1Title: 'Hitung kebutuhan plafon PVC dalam 10 detik',
    banner1Cta: 'Coba sekarang →',
    banner1Link: '/plafon-pvc',
    banner2Label: 'KONTRAKTOR & APLIKATOR',
    banner2Title: 'Harga partai untuk proyek plafon & atap',
    banner2Cta: 'Minta penawaran →',
    banner2WaText: 'Halo Indoprima, saya kontraktor, mau tanya harga partai',
    services: [
      { title: 'Konsultasi gratis', text: 'Tanya motif & ukuran via WA' },
      { title: 'Dihitungkan', text: 'Kebutuhan bahan tepat, tidak sisa' },
      { title: 'Potong ukuran', text: 'Spandek custom sesuai atap' },
      { title: 'Antar ke proyek', text: 'Bulukumba s/d Makassar & Luwu Timur' },
    ],
    uspLabel: 'Keunggulan plafon PVC:',
    catalogEyebrow: 'KATALOG PRODUK',
    catalogTitle: 'Spesialis interior & atap',
    catalogAllWaText: 'Halo Indoprima, mohon kirim katalog lengkap',
    inspirationTitle: 'Inspirasi plafon & interior',
    inspirationText: 'Kirim foto ruangan Anda — admin bantu pilihkan motif yang cocok.',
    gallery: [
      { image: '/img/461c0d59358617ef23d0591e2d410244.jpg', alt: 'Plafon PVC putih dengan drop ceiling motif kayu' },
      { image: '/img/391002d6419bcc89477c3b6126382aa9.jpg', alt: 'Plafon PVC putih bertingkat dengan bingkai motif kayu' },
      { image: '/img/cdda1c3add6558186c589bea536497ca.jpg', alt: 'Proyek dinding TV dengan wallpanel motif kayu, partisi kisi dan kabinet gantung' },
      { image: '/img/503552724cd6961831a144afec7965db.jpg', alt: 'Proyek kanopi atap spandek oleh Indoprima di beberapa rumah' },
    ],
    storeTitle: 'Kunjungi toko kami',
    storeText:
      'Salah satu toko bahan bangunan utama di Bulukumba — melayani rumah tangga, aplikator, kontraktor hingga toko bangunan, dengan pengiriman ke Bulukumba, Bantaeng, Sinjai, Jeneponto, Bone, Makassar hingga Luwu Timur.',
    directionsLabel: 'Petunjuk Arah',
    chatLabel: 'Chat Admin',
    chatWaText: 'Halo Indoprima',
    floatingWaText: 'Halo Indoprima',
  },
  plafon: {
    seoTitle: 'Plafon PVC Bulukumba — Indoprima',
    seoDescription:
      'Plafon PVC Mozart di Bulukumba: anti rayap, tahan air, tanpa cat, 100+ motif. Hitung kebutuhan batang & lis dengan kalkulator gratis, lalu minta harga via WhatsApp.',
    heroImage: '/img/391002d6419bcc89477c3b6126382aa9.jpg',
    headerSubtitle: 'Aluminium & Bahan Bangunan',
    headerCtaLabel: 'Chat Admin',
    headerCtaWaText: 'Halo Indoprima, saya mau tanya plafon PVC',
    heroTitle: 'Plafon PVC di Bulukumba',
    heroText: 'Anti rayap, tahan air, tanpa dicat. Pilih motif, hitung kebutuhan batang & lis, lalu kirim ke admin untuk harga terbaru.',
    uspEyebrow: 'KEUNGGULAN PLAFON PVC',
    uspTitle: 'Satu kali pasang, aman & awet bertahun-tahun',
    usps: [
      { title: 'Tahan Rambat Api', text: 'Tidak mudah menyebarkan api — lebih aman untuk rumah dan ruko.', icon: 'api' },
      { title: 'Tahan Air', text: 'Tidak lapuk, mengembang atau berjamur saat terkena bocoran dan udara lembap.', icon: 'air' },
      { title: 'Anti Rayap', text: 'Bahan PVC tidak dimakan rayap — beda dengan plafon kayu dan triplek.', icon: 'rayap' },
      { title: 'Awet & Kuat', text: 'Tidak mudah melengkung, retak atau pudar. Hampir tanpa perawatan dan tanpa cat ulang.', icon: 'perisai' },
      { title: 'Dapat Didaur Ulang', text: 'Material yang bisa didaur ulang — pilihan lebih ramah lingkungan.', icon: 'daurulang' },
      { title: 'Motif Pilihan', text: 'Motif kayu, polos dan marmer yang dipilih untuk tampilan interior modern.', icon: 'bintang' },
    ],
    calcEyebrow: 'KALKULATOR PLAFON',
    calcTitle: 'Berapa batang yang Anda butuhkan?',
    calcNote: 'Estimasi sudah termasuk cadangan potong 10%. Ukuran papan & lis sesuaikan dengan produk IPB.',
    calcCta: 'Kirim Hitungan ke Admin & Minta Harga',
    calcCtaNote: 'Admin akan konfirmasi motif, stok dan ongkos kirim.',
    ekatalogImage: '/img/e35e543042f2cc1dd35648481a635f58.jpg',
    ekatalogEyebrow: 'MEREK YANG KAMI JUAL',
    ekatalogTitle: 'Plafon PVC Mozart — tebal 8 mm, 100+ motif',
    ekatalogText: 'Pilihan motif kayu, polos, marmer hingga 3D. Di bawah ini motif populer — minta e-katalog lengkap lewat WhatsApp.',
    ekatalogCta: 'Minta E-Katalog Lengkap',
    ekatalogWaText: 'Halo Indoprima, mohon kirim e-katalog Plafon PVC Mozart',
    variantOrder: 'Kayu, Polos, Marmer, 3D & Dekoratif',
    ornamenEyebrow: 'ORNAMEN FITTING LAMPU · DIAMETER 30 CM',
    ornamenTitle: 'Sentuhan mewah di tengah plafon Anda',
    ornamenText: 'Ornamen dudukan lampu gantung dengan pilihan bentuk persegi, bintang dan segi delapan — serasi dengan plafon PVC putih maupun motif kayu.',
    faqTitle: 'Pertanyaan seputar plafon PVC',
    faqs: [
      { q: 'Berapa harga plafon PVC per meter di Bulukumba?', a: 'Harga plafon PVC bergantung pada motif, panjang papan (3, 4 atau 6 m) dan jumlah yang dibutuhkan, jadi paling tepat dihitung sesuai ukuran ruangan Anda. Gunakan kalkulator di halaman ini untuk menghitung kebutuhan batang plafon dan lis, lalu kirim hasilnya ke admin kami lewat WhatsApp untuk mendapatkan harga terbaru beserta ongkos kirim.' },
      { q: 'Plafon PVC vs gypsum, mana lebih awet?', a: 'Untuk ruangan yang lembap atau rawan bocor, plafon PVC umumnya lebih awet: tahan air, tidak lapuk atau berjamur, tidak dimakan rayap dan tidak perlu dicat ulang. Plafon gypsum unggul pada permukaan yang rata tanpa sambungan dan bisa dicat sesuai selera, tetapi mudah rusak bila terkena air. Pilihan terbaik tergantung kondisi atap dan tampilan yang Anda inginkan — admin kami siap membantu menyarankan.' },
      { q: 'Apakah Indoprima bisa antar ke lokasi?', a: 'Bisa. Kami mengirim ke Bulukumba, Bantaeng, Sinjai, Jeneponto, Bone, Makassar hingga Luwu Timur. Ongkos kirim dan jadwal pengiriman silakan dikonsultasikan dengan admin kami lewat WhatsApp.' },
      { q: 'Apakah tersedia tukang pasang?', a: 'Untuk kebutuhan pemasangan, silakan konsultasikan dengan admin kami lewat WhatsApp. Sampaikan lokasi proyek serta ukuran ruangan agar admin dapat memberikan informasi yang sesuai.' },
    ],
    footerText: 'PT Indoprima Aluminium · Bulukumba',
  },
  footer: {
    tagline: 'PT Indoprima Aluminium — spesialis interior & atap di Bulukumba.',
    col1Title: 'Interior',
    col1Links: [
      { label: 'Plafon PVC', href: '/plafon-pvc' },
      { label: 'Wallpanel', href: '/produk?kategori=wpc' },
      { label: 'HPL Taco', href: '/produk?kategori=hpl' },
      { label: 'Vinyl Taco', href: '/produk?kategori=vinyl' },
      { label: 'Ornamen Lampu', href: '/produk?kategori=ornamen' },
      { label: 'Hardware TACO', href: '/produk?kategori=hardware' },
    ],
    col2Title: 'Atap & Lainnya',
    col2Links: [
      { label: 'Spandek Custom', href: '/produk?kategori=atap' },
      { label: 'Baja Ringan', href: '/produk?kategori=atap' },
      { label: 'Aluminium & Kaca', href: '/#katalog' },
      { label: 'Bahan Bangunan', href: '/#katalog' },
    ],
    contactTitle: 'Hubungi',
    copyright: '© 2026 PT Indoprima Aluminium · Bulukumba',
  },
};

/* ---------- Definisi form untuk dashboard ---------- */

export type FieldDef =
  | { key: string; label: string; type: 'heading'; help?: string }
  | { key: string; label: string; type: 'text' | 'textarea' | 'image' | 'url' | 'wa' | 'time'; help?: string; placeholder?: string }
  | { key: string; label: string; type: 'tags'; help?: string; placeholder?: string }
  | { key: string; label: string; type: 'days'; help?: string }
  | { key: string; label: string; type: 'select'; options: { value: string; label: string }[]; help?: string }
  | { key: string; label: string; type: 'list'; itemLabel: string; titleKey: string; fields: FieldDef[]; help?: string };

export type SectionDef = { key: SectionKey; title: string; description: string; icon: string; fields: FieldDef[] };

const H = (label: string, help?: string): FieldDef => ({ key: '_' + label, label, type: 'heading', help });
const WA_HELP = 'Pesan yang otomatis terisi saat pengunjung menekan tombol ini (pengunjung masih bisa mengubahnya).';

export const SECTIONS: SectionDef[] = [
  {
    key: 'business', title: 'Info Toko & Kontak', icon: 'store',
    description: 'Nama toko, nomor WhatsApp, alamat, jam buka dan peta. Dipakai di seluruh halaman dan di data Google.',
    fields: [
      H('Identitas'),
      { key: 'name', label: 'Nama toko', type: 'text' },
      { key: 'legalName', label: 'Nama perusahaan', type: 'text' },
      { key: 'slogan', label: 'Slogan', type: 'text', help: 'Tampil di bawah logo.' },
      { key: 'logoInitials', label: 'Inisial logo', type: 'text', help: '2 huruf di kotak logo, mis. "IP".' },
      { key: 'logoText', label: 'Tulisan logo', type: 'text' },
      { key: 'description', label: 'Deskripsi singkat toko', type: 'textarea', help: 'Untuk Google dan mesin AI. Tulis apa adanya, tanpa klaim berlebihan.' },
      { key: 'alternateNames', label: 'Nama lain toko', type: 'tags', help: 'Mis. nama di Google Maps. Satu nama per baris.' },
      H('WhatsApp & Telepon'),
      { key: 'waNumber', label: 'Nomor WhatsApp tujuan', type: 'text', placeholder: '6282226897783', help: 'Semua tombol WhatsApp diarahkan ke nomor ini. Tulis dengan awalan 62, tanpa spasi/tanda +.' },
      { key: 'phones', label: 'Nomor yang ditampilkan', type: 'tags', placeholder: '0822-2689-7783', help: 'Satu nomor per baris, mis. 0822-2689-7783.' },
      H('Alamat & Peta'),
      { key: 'addressFull', label: 'Alamat lengkap (tampil di situs)', type: 'textarea' },
      { key: 'streetAddress', label: 'Jalan & kecamatan', type: 'text' },
      { key: 'locality', label: 'Kota / kabupaten', type: 'text' },
      { key: 'region', label: 'Provinsi', type: 'text' },
      { key: 'postalCode', label: 'Kode pos', type: 'text' },
      { key: 'mapsUrl', label: 'Link Google Maps', type: 'url' },
      { key: 'latitude', label: 'Latitude', type: 'text' },
      { key: 'longitude', label: 'Longitude', type: 'text' },
      { key: 'areaServed', label: 'Area pengiriman', type: 'tags', help: 'Satu daerah per baris. Juga muncul sebagai pilihan lokasi di form WhatsApp.' },
      H('Jam Buka'),
      { key: 'openingDays', label: 'Hari buka', type: 'days' },
      { key: 'opens', label: 'Jam buka', type: 'time' },
      { key: 'closes', label: 'Jam tutup', type: 'time' },
      { key: 'hoursText', label: 'Teks jam buka (lengkap)', type: 'text' },
      { key: 'hoursShort', label: 'Teks jam buka (singkat)', type: 'text' },
      H('Foto'),
      { key: 'storeImage', label: 'Foto tampak depan toko', type: 'image' },
    ],
  },
  {
    key: 'home', title: 'Halaman Beranda', icon: 'home',
    description: 'Slider utama, banner, layanan, inspirasi, lokasi toko dan judul di Google.',
    fields: [
      H('Tampilan di Google'),
      { key: 'seoTitle', label: 'Judul halaman', type: 'text', help: 'Ideal di bawah 60 karakter.' },
      { key: 'seoDescription', label: 'Deskripsi halaman', type: 'textarea', help: 'Ideal 120–160 karakter.' },
      H('Bagian atas'),
      { key: 'topbarLeft', label: 'Teks bar atas (kiri)', type: 'text' },
      { key: 'topbarRight', label: 'Teks bar atas (kanan)', type: 'text' },
      { key: 'headerCtaLabel', label: 'Tombol WhatsApp di header', type: 'text' },
      { key: 'headerCtaWaText', label: 'Pesan WA tombol header', type: 'wa', help: WA_HELP },
      { key: 'searchPlaceholder', label: 'Teks contoh di kolom cari', type: 'text' },
      H('Slider utama'),
      {
        key: 'slides', label: 'Slide', type: 'list', itemLabel: 'Slide', titleKey: 'title',
        fields: [
          { key: 'image', label: 'Gambar', type: 'image' },
          { key: 'alt', label: 'Keterangan gambar', type: 'text', help: 'Jelaskan isi gambar (untuk Google & tunanetra).' },
          { key: 'imagePos', label: 'Posisi fokus gambar', type: 'select', options: [
            { value: 'center', label: 'Tengah' }, { value: 'center 45%', label: 'Tengah agak atas' }, { value: '70% 40%', label: 'Kanan atas' },
            { value: 'left center', label: 'Kiri' }, { value: 'right center', label: 'Kanan' }, { value: 'center top', label: 'Atas' }, { value: 'center bottom', label: 'Bawah' },
          ] },
          { key: 'tag', label: 'Label kecil', type: 'text' },
          { key: 'title', label: 'Judul', type: 'textarea' },
          { key: 'text', label: 'Teks', type: 'textarea' },
          { key: 'ctaLabel', label: 'Tulisan tombol', type: 'text' },
          { key: 'ctaType', label: 'Tombol mengarah ke', type: 'select', options: [{ value: 'wa', label: 'WhatsApp (lewat form)' }, { value: 'link', label: 'Halaman lain di situs' }] },
          { key: 'ctaWaText', label: 'Pesan WhatsApp', type: 'wa', help: 'Diisi bila tombol mengarah ke WhatsApp.' },
          { key: 'ctaLink', label: 'Alamat halaman', type: 'url', placeholder: '/plafon-pvc', help: 'Diisi bila tombol mengarah ke halaman lain.' },
        ],
      },
      H('Banner samping'),
      { key: 'banner1Label', label: 'Banner kuning — label', type: 'text' },
      { key: 'banner1Title', label: 'Banner kuning — judul', type: 'text' },
      { key: 'banner1Cta', label: 'Banner kuning — tulisan tombol', type: 'text' },
      { key: 'banner1Link', label: 'Banner kuning — alamat halaman', type: 'url' },
      { key: 'banner2Label', label: 'Banner putih — label', type: 'text' },
      { key: 'banner2Title', label: 'Banner putih — judul', type: 'text' },
      { key: 'banner2Cta', label: 'Banner putih — tulisan tombol', type: 'text' },
      { key: 'banner2WaText', label: 'Banner putih — pesan WhatsApp', type: 'wa', help: WA_HELP },
      H('Layanan (4 langkah)'),
      { key: 'services', label: 'Layanan', type: 'list', itemLabel: 'Layanan', titleKey: 'title', fields: [
        { key: 'title', label: 'Judul', type: 'text' }, { key: 'text', label: 'Keterangan', type: 'text' },
      ] },
      { key: 'uspLabel', label: 'Label strip keunggulan', type: 'text', help: 'Daftar keunggulannya diambil dari halaman Plafon PVC.' },
      H('Katalog'),
      { key: 'catalogEyebrow', label: 'Label kecil', type: 'text' },
      { key: 'catalogTitle', label: 'Judul katalog', type: 'text' },
      { key: 'catalogAllWaText', label: 'Pesan WA "Minta katalog lengkap"', type: 'wa', help: 'Nama kategori ditambahkan otomatis di akhir pesan.' },
      H('Inspirasi'),
      { key: 'inspirationTitle', label: 'Judul', type: 'text' },
      { key: 'inspirationText', label: 'Teks', type: 'text' },
      { key: 'gallery', label: 'Foto inspirasi', type: 'list', itemLabel: 'Foto', titleKey: 'alt', fields: [
        { key: 'image', label: 'Gambar', type: 'image' }, { key: 'alt', label: 'Keterangan gambar', type: 'text' },
      ] },
      H('Lokasi toko'),
      { key: 'storeTitle', label: 'Judul', type: 'text' },
      { key: 'storeText', label: 'Teks', type: 'textarea' },
      { key: 'directionsLabel', label: 'Tombol peta', type: 'text' },
      { key: 'chatLabel', label: 'Tombol chat', type: 'text' },
      { key: 'chatWaText', label: 'Pesan WA tombol chat', type: 'wa', help: WA_HELP },
      { key: 'floatingWaText', label: 'Pesan WA tombol melayang (pojok kanan bawah)', type: 'wa', help: WA_HELP },
    ],
  },
  {
    key: 'plafon', title: 'Halaman Plafon PVC', icon: 'layers',
    description: 'Judul, keunggulan, kalkulator, e-katalog, ornamen dan tanya-jawab (FAQ).',
    fields: [
      H('Tampilan di Google'),
      { key: 'seoTitle', label: 'Judul halaman', type: 'text' },
      { key: 'seoDescription', label: 'Deskripsi halaman', type: 'textarea' },
      H('Bagian atas'),
      { key: 'headerSubtitle', label: 'Teks di bawah logo', type: 'text' },
      { key: 'headerCtaLabel', label: 'Tombol WhatsApp di header', type: 'text' },
      { key: 'headerCtaWaText', label: 'Pesan WA tombol header', type: 'wa', help: WA_HELP },
      { key: 'heroImage', label: 'Gambar latar', type: 'image' },
      { key: 'heroTitle', label: 'Judul besar', type: 'text' },
      { key: 'heroText', label: 'Teks', type: 'textarea' },
      H('Keunggulan'),
      { key: 'uspEyebrow', label: 'Label kecil', type: 'text' },
      { key: 'uspTitle', label: 'Judul', type: 'text' },
      { key: 'usps', label: 'Keunggulan', type: 'list', itemLabel: 'Keunggulan', titleKey: 'title', fields: [
        { key: 'title', label: 'Judul', type: 'text' },
        { key: 'text', label: 'Keterangan', type: 'textarea' },
        { key: 'icon', label: 'Ikon', type: 'select', options: Object.entries(ICONS).map(([value, v]) => ({ value, label: v.label })) },
      ] },
      H('Kalkulator'),
      { key: 'calcEyebrow', label: 'Label kecil', type: 'text' },
      { key: 'calcTitle', label: 'Judul', type: 'text' },
      { key: 'calcNote', label: 'Catatan', type: 'text' },
      { key: 'calcCta', label: 'Tulisan tombol', type: 'text' },
      { key: 'calcCtaNote', label: 'Teks di bawah tombol', type: 'text' },
      H('E-katalog & motif'),
      { key: 'ekatalogImage', label: 'Gambar sampul', type: 'image' },
      { key: 'ekatalogEyebrow', label: 'Label kecil', type: 'text' },
      { key: 'ekatalogTitle', label: 'Judul', type: 'text' },
      { key: 'ekatalogText', label: 'Teks', type: 'textarea' },
      { key: 'ekatalogCta', label: 'Tulisan tombol', type: 'text' },
      { key: 'ekatalogWaText', label: 'Pesan WhatsApp', type: 'wa', help: WA_HELP },
      { key: 'variantOrder', label: 'Urutan tab motif', type: 'text', help: 'Pisahkan dengan koma. Motif diambil dari kolom "Varian" produk kategori Plafon.' },
      H('Ornamen lampu'),
      { key: 'ornamenEyebrow', label: 'Label kecil', type: 'text' },
      { key: 'ornamenTitle', label: 'Judul', type: 'text' },
      { key: 'ornamenText', label: 'Teks', type: 'textarea', help: 'Daftar ornamennya diambil dari produk kategori Ornamen Lampu.' },
      H('Tanya-jawab (FAQ)'),
      { key: 'faqTitle', label: 'Judul', type: 'text' },
      { key: 'faqs', label: 'Pertanyaan', type: 'list', itemLabel: 'Pertanyaan', titleKey: 'q', fields: [
        { key: 'q', label: 'Pertanyaan', type: 'text' }, { key: 'a', label: 'Jawaban', type: 'textarea' },
      ] },
      { key: 'footerText', label: 'Teks footer halaman ini', type: 'text' },
    ],
  },
  {
    key: 'footer', title: 'Footer (bagian bawah)', icon: 'panel',
    description: 'Teks dan tautan di bagian paling bawah halaman beranda, produk dan detail produk.',
    fields: [
      { key: 'tagline', label: 'Teks di bawah logo', type: 'text' },
      { key: 'col1Title', label: 'Judul kolom 1', type: 'text' },
      { key: 'col1Links', label: 'Tautan kolom 1', type: 'list', itemLabel: 'Tautan', titleKey: 'label', fields: [
        { key: 'label', label: 'Tulisan', type: 'text' }, { key: 'href', label: 'Alamat', type: 'url' },
      ] },
      { key: 'col2Title', label: 'Judul kolom 2', type: 'text' },
      { key: 'col2Links', label: 'Tautan kolom 2', type: 'list', itemLabel: 'Tautan', titleKey: 'label', fields: [
        { key: 'label', label: 'Tulisan', type: 'text' }, { key: 'href', label: 'Alamat', type: 'url' },
      ] },
      { key: 'contactTitle', label: 'Judul kolom kontak', type: 'text' },
      { key: 'copyright', label: 'Teks hak cipta', type: 'text' },
    ],
  },
];

export const DAYS = [
  { value: 'Monday', label: 'Senin' }, { value: 'Tuesday', label: 'Selasa' }, { value: 'Wednesday', label: 'Rabu' },
  { value: 'Thursday', label: 'Kamis' }, { value: 'Friday', label: 'Jumat' }, { value: 'Saturday', label: 'Sabtu' }, { value: 'Sunday', label: 'Minggu' },
];

/** Gabungkan nilai tersimpan dengan default (kolom yang belum diisi memakai default). */
export function mergeSection<K extends SectionKey>(key: K, stored: unknown): SiteContent[K] {
  const def = DEFAULT_CONTENT[key] as Record<string, unknown>;
  const out: Record<string, unknown> = { ...def };
  if (stored && typeof stored === 'object') {
    for (const k of Object.keys(def)) {
      const v = (stored as Record<string, unknown>)[k];
      if (v === undefined || v === null) continue;
      if (Array.isArray(def[k]) !== Array.isArray(v)) continue;
      if (!Array.isArray(def[k]) && typeof v !== 'string') continue;
      out[k] = v;
    }
  }
  return out as SiteContent[K];
}

/** "0822-2689-7783" → "+62-822-2689-7783" (format schema.org). */
export function phoneIntl(p: string) {
  const d = p.trim();
  if (d.startsWith('+')) return d;
  if (d.startsWith('0')) return '+62-' + d.slice(1);
  if (d.startsWith('62')) return '+' + d;
  return d;
}
