import type { Spec } from './types';

/**
 * Katalog awal — dipindahkan apa adanya dari data situs sebelumnya (lib/home-data.ts & lib/plafon-data.ts).
 * Dipakai untuk mengisi database pertama kali, dan sebagai cadangan bila database tidak bisa dihubungi.
 * Jangan tambahkan klaim/spesifikasi yang tidak ada di situs asli.
 */
export type SeedProduct = {
  slug: string;
  name: string;
  subtitle: string;
  variant: string;
  tag: string;
  badge: string;
  image: string;
  imageContain: boolean;
  description: string;
  specs: Spec[];
};
export type SeedCategory = {
  slug: string;
  navLabel: string;
  title: string;
  note: string;
  moreUrl: string;
  moreLabel: string;
  products: SeedProduct[];
};

export function slugify(s: string) {
  return s
    .replace(/\[[^\]]*\]/g, ' ')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 150);
}

const P = (p: Partial<SeedProduct> & { name: string; image: string; slug: string }): SeedProduct => ({
  subtitle: '',
  variant: '',
  tag: '',
  badge: '',
  imageContain: false,
  description: '',
  specs: [],
  ...p,
});

const plafon = [
  { code: '8093R', cat: 'Polos', tag: 'Terlaris', sub: 'Polos · Terlaris', img: '/img/bc7e6da3af950c55df547650cf4582dd.jpg' },
  { code: '8101', cat: 'Polos', tag: 'Putih doff', sub: 'Putih doff', img: '/img/fe05b88289a1ada059cb317639284b8f.jpg' },
  { code: '8020', cat: 'Polos', tag: 'Putih', sub: 'Putih', img: '/img/10e88d4758e5eaea7d1a418535f026c9.jpg' },
  { code: '8091N', cat: 'Polos', tag: 'Hitam', sub: 'Hitam', img: '/img/a12a08ca9add56eaeb8fda62434c3ea2.jpg' },
  { code: '8001', cat: 'Kayu', tag: 'Motif kayu', sub: 'Motif kayu', img: '/img/fc75e8009c308fd641e8202cf04a250b.jpg' },
  { code: '8007', cat: 'Kayu', tag: 'Motif kayu', sub: 'Motif kayu', img: '/img/d879671b4a9f2fe428f76f2726c9cd54.jpg' },
  { code: '8054', cat: 'Kayu', tag: 'Kayu + list emas', sub: 'Kayu + list emas', img: '/img/7220678192d78b4e403eafdd1a4b984f.jpg' },
  { code: '8076', cat: 'Kayu', tag: 'Kayu terang', sub: 'Kayu terang', img: '/img/642cc9c0e8ec8714aead9dffc0af1859.jpg' },
  { code: '8017', cat: 'Marmer', tag: 'Marmer putih', sub: 'Marmer putih', img: '/img/c3c294515c340ec23f3ac5486668c765.jpg' },
  { code: '8049', cat: 'Marmer', tag: 'Marmer gelap', sub: 'Marmer gelap', img: '/img/cbaa74cfaf2e581a56a416d5d9ba8fd0.jpg' },
  { code: '8082', cat: 'Marmer', tag: 'Marmer hijau', sub: 'Marmer hijau', img: '/img/8fc6ab289f63f8ab16708b57fe7a1fb9.jpg' },
  { code: '8112', cat: 'Marmer', tag: 'Marmer putih', sub: 'Marmer putih', img: '/img/e0e2f94dd7a34a72b7f9c0e5e43fb2ac.jpg' },
  { code: '8095', cat: '3D & Dekoratif', tag: '3D gelombang', sub: '3D gelombang', img: '/img/76436603346726ce29d44be636d58c3a.jpg' },
  { code: '8113', cat: '3D & Dekoratif', tag: '3D daun', sub: '3D daun', img: '/img/e253095e7eb6cdd82b4beec17a99a3d1.jpg' },
  { code: '8103', cat: '3D & Dekoratif', tag: 'Geometri emas', sub: 'Geometri emas', img: '/img/eefbab633b194d786a6a715d40ff75b5.jpg' },
  { code: '8023', cat: '3D & Dekoratif', tag: 'Garis dekoratif', sub: 'Garis dekoratif', img: '/img/7c1097334234eca73124569b39b6f49e.jpg' },
];

const wpc = [
  { code: 'WPC 001', color: 'Hijau sage', img: '/img/93cb332649db149cca5f2138b6565551.jpg' },
  { code: 'WPC 002', color: 'Kayu gelap', img: '/img/cfa4b0fd5b468dc7d5884f3bb5f5a04e.jpg' },
  { code: 'WPC 004', color: 'Putih marmer', img: '/img/519f7a2aef1a12b5cc73d2d414347f78.jpg' },
  { code: 'WPC 005', color: 'Abu-abu', img: '/img/e48b6fed27f807ccd9d9fa658723a14b.jpg' },
  { code: 'WPC 010', color: 'Kayu terang', img: '/img/93ee3b1dbb0ca7c94070a94693c4bfcd.jpg' },
  { code: 'WPC 015', color: 'Hitam', img: '/img/6d891b851562ad4a2edc89b413dce500.jpg' },
];

const hpl = [
  { name: 'TH 131 AA Treco Wood', img: '/img/be7cc1ac43d48ebeca497045d07fd895.jpg' },
  { name: 'TH 372 H New Rhumba', img: '/img/270aa09f1438fce067b998d7f4e8cc60.jpg' },
  { name: 'TH 109 AA Spice Cherry', img: '/img/301f3a180816faead3880bc1cbce561e.jpg' },
  { name: 'TH 361 H Sol Cherry', img: '/img/06a3bcd5866a2ef04950f2320c399af9.jpg' },
  { name: 'TH 846 J Crimson Maple', img: '/img/ab7ec3c1ce7862fdd49eb07fe2f9ce0f.jpg' },
  { name: 'TH 1200 FC Fine Cherry', img: '/img/26f98e64802b3b8ace3a3ed8af5af9fe.jpg' },
  { name: 'TH 266 B Red Cherry', img: '/img/918480ab459c55a0df19f4fc715c5d13.jpg' },
  { name: 'TH 202 B Golden Cherry', img: '/img/59f0abdf6f0afbd48b415dc3407cc2be.jpg' },
  { name: 'TH 151 B New Cherry Wood', img: '/img/4fea7b02285196fac99431cc288c8a26.jpg' },
  { name: 'TH 890 FC Amondo Cherry', img: '/img/ec883597fc63eb2e32b6c9b14d647e97.jpg' },
  { name: 'TH 362 H Mono Deluxe', img: '/img/4d15f956a3d88ffc47f08fcb36f88c01.jpg' },
];

const vinyl = [
  { code: 'TV 5527 SPC', name: 'Charcoal Terrazzo', cat: 'Batu', tex: 'Fine Texture', isNew: true, img: '/img/d653d1825149856b9ea75912fda38a98.jpg' },
  { code: 'TV 5526 SPC', name: 'Pebble Terrazzo', cat: 'Batu', tex: 'Fine Texture', isNew: true, img: '/img/32e131976a9717cfdc80649ab88dae3a.jpg' },
  { code: 'TV 5525 SPC', name: 'Arctic Terrazzo', cat: 'Batu', tex: 'Fine Texture', isNew: true, img: '/img/3da9cdee19cfe5850173f985dacdf625.jpg' },
  { code: 'TV 5524 SPC', name: 'Cocoa Oak', cat: 'Kayu', tex: 'Fine Texture', isNew: true, img: '/img/10acc1781e12e444dde3e5e1db01a197.jpg' },
  { code: 'TV 5523 SPC', name: 'Smoke Oak', cat: 'Kayu', tex: 'Fine Texture', isNew: true, img: '/img/772394809f8802432d7d82fffd034848.jpg' },
  { code: 'TV 5522 SPC', name: 'Barley Oak', cat: 'Kayu', tex: 'Fine Texture', isNew: true, img: '/img/ac6fe2b93a278fc4e6d45f5681d3e754.jpg' },
  { code: 'TV 5521 SPC', name: 'Santiago Oak', cat: 'Kayu', tex: 'Deep Texture', isNew: false, img: '/img/aef89c5b29376708823f2118f0d42326.jpg' },
  { code: 'TV 5520 SPC', name: 'Vienna Oak', cat: 'Kayu', tex: 'Deep Texture', isNew: false, img: '/img/b45c957012d779cb47d9c49aa0a2a94c.jpg' },
  { code: 'TV 5519 SPC', name: 'Brown Sterling', cat: 'Batu', tex: 'Fine Texture Stone', isNew: false, img: '/img/231a13dfe859511d493b9234f92a3daa.jpg' },
  { code: 'TV 5518 SPC', name: 'Grey Sterling', cat: 'Batu', tex: 'Fine Texture Stone', isNew: false, img: '/img/188cf40f56f354c17c2f4cf8987370e6.jpg' },
  { code: 'TV 5517 SPC', name: 'Grey Air', cat: 'Batu', tex: 'Fine Texture Stone', isNew: false, img: '/img/7cc0b8f3194d974d32798559228308e9.jpg' },
  { code: 'TV 5501 SPC', name: 'Tuscany Oak', cat: 'Kayu', tex: 'Fine Texture', isNew: false, img: '/img/7635630bd396b147175ff60b7a3bcf48.jpg' },
  { code: 'TV 5507 SPC', name: 'Finnish Oak', cat: 'Kayu', tex: 'Fine Texture', isNew: false, img: '/img/c55b0fa3ee4def57ba86e1a3b98cdc3a.jpg' },
  { code: 'TV 5502 SPC', name: 'Ottawa Oak', cat: 'Kayu', tex: 'Fine Texture', isNew: false, img: '/img/73df615e478db15a3ff2cf14077c147a.jpg' },
  { code: 'TV 5508 SPC', name: 'Madeira Walnut', cat: 'Kayu', tex: 'Fine Texture', isNew: false, img: '/img/83cc9d8afe964ef403beb5f2160efffb.jpg' },
  { code: 'TV 5503 SPC', name: 'Valencia Oak', cat: 'Kayu', tex: 'Fine Texture', isNew: false, img: '/img/d970862bc24a98e365b1be3333ec3abd.jpg' },
  { code: 'TV 5509 SPC', name: 'Wild Cherry', cat: 'Kayu', tex: 'Fine Texture', isNew: false, img: '/img/e1c8c761a965a0872f56b23299929e12.jpg' },
  { code: 'TV 5504 SPC', name: 'Golden Acacia', cat: 'Kayu', tex: 'Fine Texture', isNew: false, img: '/img/3c73c80b3f72fedaf71bfe499e647edf.jpg' },
  { code: 'TV 5505 SPC', name: 'Carson Oak', cat: 'Kayu', tex: 'Fine Texture', isNew: false, img: '/img/5ab8446d750793ea0067b0e93877d487.jpg' },
  { code: 'TV 5510 SPC', name: 'Canyon Oak', cat: 'Kayu', tex: 'Fine Texture', isNew: false, img: '/img/9028dcc13cb11eea5638eaadd7121d44.jpg' },
  { code: 'TV 5511 SPC', name: 'Ontario Hickory', cat: 'Kayu', tex: 'Fine Texture', isNew: false, img: '/img/8c4d6dda58d2276589133ce511f94660.jpg' },
  { code: 'TV 5512 SPC', name: 'Somerset Applewood', cat: 'Kayu', tex: 'Fine Texture', isNew: false, img: '/img/58e0abd60ae0d1b6339d3bbe674129df.jpg' },
  { code: 'TV 5516 SPC', name: 'Concrete', cat: 'Batu', tex: 'Stone', isNew: false, img: '/img/3e96454082d9c01b393132a34361db57.jpg' },
];

const ornamen = [
  { type: '3025', shape: 'Persegi', color: 'emas – putih', img: '/img/b1b67b826184ac89c6e7322763520be5.png' },
  { type: '3214', shape: 'Persegi', color: 'hitam – putih', img: '/img/5aec59e23c7124efbafe5cf79ffb3f00.png' },
  { type: '3225', shape: 'Persegi', color: 'hitam', img: '/img/4a1b1dbe65df77af25d86c09f58c217a.png' },
  { type: '3219', shape: 'Persegi', color: 'coklat emas – putih', img: '/img/117ca08bdd178c5052be89cdc98bc444.png' },
  { type: '3223', shape: 'Bintang', color: 'putih – silver', img: '/img/0ff3613b8476ac9322da13fdf4f67b6c.png' },
  { type: '3127', shape: 'Bintang', color: 'emas', img: '/img/681b1ad5e11392c02c4fa1eebad30576.png' },
  { type: '3131', shape: 'Bintang', color: 'putih – krem', img: '/img/29623ef2270e6be8e9845a738ff9fa96.png' },
  { type: '3125', shape: 'Segi delapan', color: 'putih – emas', img: '/img/5c4ed681c83a0915c3f49f07fbc552da.png' },
  { type: '3117', shape: 'Segi delapan', color: 'putih – emas', img: '/img/462a96224a5518060342f13d592bdd74.png' },
];

const hardware = [
  { code: 'BBS 009 PO', cat: 'Ball Bearing', desc: 'Push Open Ball Bearing Slide Full Extension 45', tag: 'Push open', img: '/img/9e248084c8585636732fd0368c9ebeff.png' },
  { code: 'BBS 008 SC', cat: 'Ball Bearing', desc: 'Soft Closing Ball Bearing Slide Full Extension 45', tag: 'Soft closing', img: '/img/11efabb8685833c009ad9337ca7b162a.png' },
  { code: 'BBS 005 SC', cat: 'Ball Bearing', desc: 'Soft Closing Ball Bearing Slide Full Extension 36', tag: 'Soft closing', img: '/img/073d1cb56f2204ecb77c4f23cd904df4.png' },
  { code: 'BBS 006 FE', cat: 'Ball Bearing', desc: 'Ball Bearing Slide Full Extension 45', tag: 'Full extension', img: '/img/36bcfc9c6329f1ad5dc9340af60a9f44.png' },
  { code: 'BBS 007 FE', cat: 'Ball Bearing', desc: 'Ball Bearing Slide Full Extension 37', tag: 'Full extension', img: '/img/f3e573bbd381bb5003b7504955f70ee2.png' },
  { code: 'BBS 010 FE', cat: 'Ball Bearing', desc: 'Ball Bearing Slide Full Extension 35', tag: 'Full extension', img: '/img/d9504e7fb1b4e74eaf66567254093aa5.png' },
  { code: 'US 001 SC', cat: 'Undermount', desc: 'Soft Closing Undermount Slide Full Extension with Clip-On', tag: 'Soft closing', img: '/img/01b2aa680526c1167bd5d5caf315394f.png' },
  { code: 'US 002 PO', cat: 'Undermount', desc: 'Push Open Undermount Slide Full Extension with Clip-On', tag: 'Baru', img: '/img/999785be610192162ba26dafba896233.png' },
  { code: 'US 003 POSC', cat: 'Undermount', desc: 'Push Open Soft Closing Undermount Slide Full Extension with Clip-On', tag: 'Baru', img: '/img/787004251cb9a988f5c083262060cefc.png' },
  { code: 'RLT 001 FE', cat: 'Roller', desc: 'White Side Mount Drawer Slide', tag: 'Putih', img: '/img/3ef7e8ab62c9599c8436dee612d6d9b1.png' },
  { code: 'RLT 002 FE', cat: 'Roller', desc: 'Black Side Mount Drawer Slide', tag: 'Hitam', img: '/img/2e6bea5731b5d0347114b6a2631306de.png' },
];

const atap = [
  { name: 'Spandek Custom (potong ukuran)', spec: '[tebal] · [warna] · panjang sesuai pesanan', tag: 'Terlaris', img: '/img/c00666749cdc7bbee1fa17f5287a3997.jpg' },
  { name: 'Baja Ringan Kanal C [ukuran]', spec: '[tebal] · panjang 6 m · galvanis', tag: 'Rangka atap', img: '/img/6f89e8f18062646a20c15c186f57bdb3.jpg' },
  { name: 'Reng Baja Ringan [ukuran]', spec: '[tebal] · panjang 6 m · galvanis', tag: 'Rangka atap', img: '/img/fb100674a0f9ead361d5bd8016080333.jpg' },
  { name: 'Bubungan / Nok Spandek', spec: '[ukuran] · lapisan pasir hitam', tag: 'Aksesoris', img: '/img/0ef4e7b37babcd3c955439f80992301b.jpg' },
];

export const seedCatalog: SeedCategory[] = [
  {
    slug: 'plafon', navLabel: 'Plafon PVC', title: 'Plafon PVC Mozart',
    note: 'Tebal 8 mm, 100+ motif. Lihat halaman plafon untuk kalkulator & keunggulan.',
    moreUrl: '/plafon-pvc', moreLabel: 'Kalkulator & detail plafon →',
    products: plafon.map((x) => P({
      slug: slugify('plafon pvc mozart moz ' + x.code), name: 'MOZ ' + x.code, subtitle: 'Plafon PVC Mozart · ' + x.sub,
      variant: x.cat, tag: x.tag, image: x.img,
      specs: [{ label: 'Merek', value: 'Mozart' }, { label: 'Tebal', value: '8 mm' }, { label: 'Motif', value: x.cat }],
    })),
  },
  {
    slug: 'wpc', navLabel: 'Wall Panel', title: 'Wall Panel WPC Mozart',
    note: 'Panel dinding motif kayu & marmer untuk ruang tamu dan dinding TV.', moreUrl: '', moreLabel: '',
    products: wpc.map((x) => P({
      slug: slugify('wall panel ' + x.code), name: x.code, subtitle: 'Mozart Wall Panel · ' + x.color, image: x.img,
      specs: [{ label: 'Merek', value: 'Mozart' }, { label: 'Warna', value: x.color }],
    })),
  },
  {
    slug: 'hpl', navLabel: 'HPL TACO', title: 'HPL TACO',
    note: 'Lapisan HPL untuk kitchen set, lemari & meja.', moreUrl: '', moreLabel: '',
    products: hpl.map((x) => P({
      slug: slugify('hpl taco ' + x.name), name: x.name, subtitle: 'HPL TACO · motif kayu', variant: 'Motif kayu', image: x.img,
      specs: [{ label: 'Merek', value: 'TACO' }, { label: 'Motif', value: 'Kayu' }],
    })),
  },
  {
    slug: 'vinyl', navLabel: 'Vinyl TACO', title: 'Vinyl Lantai TACO SPC',
    note: 'Lantai motif kayu & batu, rapi tanpa semen.', moreUrl: '', moreLabel: '',
    products: vinyl.map((x) => P({
      slug: slugify('vinyl taco ' + x.name + ' ' + x.code), name: x.name, subtitle: x.code + ' · ' + x.tex, variant: x.cat,
      badge: x.isNew ? 'BARU' : '', image: x.img,
      specs: [{ label: 'Kode', value: x.code }, { label: 'Merek', value: 'TACO' }, { label: 'Jenis', value: 'SPC' }, { label: 'Motif', value: x.cat }, { label: 'Tekstur', value: x.tex }],
    })),
  },
  {
    slug: 'ornamen', navLabel: 'Ornamen Lampu', title: 'Ornamen Fitting Lampu',
    note: 'Diameter 30 cm — bentuk persegi, bintang & segi delapan.', moreUrl: '', moreLabel: '',
    products: ornamen.map((x) => P({
      slug: slugify('ornamen lampu type ' + x.type), name: 'Type ' + x.type,
      subtitle: 'Ornamen lampu · ' + x.shape.toLowerCase() + ' · ' + x.color, variant: x.shape, image: x.img, imageContain: true,
      specs: [{ label: 'Type', value: x.type }, { label: 'Bentuk', value: x.shape }, { label: 'Warna', value: x.color }, { label: 'Diameter', value: '30 cm' }],
    })),
  },
  {
    slug: 'hardware', navLabel: 'Hardware TACO', title: 'Hardware Furniture TACO',
    note: 'Rel laci soft closing, push open & undermount untuk kitchen set.', moreUrl: '', moreLabel: '',
    products: hardware.map((x) => P({
      slug: slugify('hardware taco ' + x.code), name: 'TACO ' + x.code, subtitle: x.desc, variant: x.cat,
      tag: x.tag, badge: x.tag === 'Baru' ? 'BARU' : '', image: x.img, imageContain: true,
      specs: [{ label: 'Merek', value: 'TACO' }, { label: 'Kode', value: x.code }, { label: 'Jenis', value: x.cat }, { label: 'Keterangan', value: x.desc }],
    })),
  },
  {
    slug: 'atap', navLabel: 'Atap & Baja Ringan', title: 'Atap & Baja Ringan',
    note: 'Spandek potong sesuai ukuran, rangka baja ringan & aksesoris.', moreUrl: '', moreLabel: '',
    products: atap.map((x) => P({
      slug: slugify(x.name), name: x.name, subtitle: x.spec, tag: x.tag, image: x.img,
    })),
  },
];
