export type Spec = { label: string; value: string };

export type Category = {
  id: number;
  slug: string;
  navLabel: string;
  title: string;
  note: string;
  moreUrl: string;
  moreLabel: string;
  sort: number;
  isActive: boolean;
};

export type Product = {
  id: number;
  categoryId: number;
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
  sort: number;
  isActive: boolean;
};

export type CatalogCategory = Category & { products: Product[] };

export type ProductWithCategory = Product & { category: Category };

export const LEAD_STATUSES = [
  { value: 'baru', label: 'Baru', tone: 'blue' },
  { value: 'dihubungi', label: 'Sudah Dihubungi', tone: 'amber' },
  { value: 'penawaran', label: 'Kirim Penawaran', tone: 'violet' },
  { value: 'deal', label: 'Deal / Terjual', tone: 'green' },
  { value: 'batal', label: 'Batal', tone: 'gray' },
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number]['value'];

export type Lead = {
  id: number;
  name: string;
  phone: string;
  location: string | null;
  message: string | null;
  product: string | null;
  category: string | null;
  cta: string | null;
  page_url: string | null;
  source: string;
  status: LeadStatus;
  notes: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  referrer: string | null;
  user_agent: string | null;
  created_at: Date;
  updated_at: Date;
};

/** Label manusiawi untuk lokasi tombol CTA (atribut data-cta). */
export const CTA_LABELS: Record<string, string> = {
  header: 'Tombol header',
  banner_kontraktor: 'Banner kontraktor',
  hero_slider: 'Slider utama',
  katalog: 'Katalog produk (beranda)',
  katalog_lengkap: 'Minta katalog lengkap',
  lokasi: 'Bagian lokasi toko',
  floating: 'Tombol WA melayang',
  ekatalog: 'Minta e-katalog plafon',
  ornamen: 'Ornamen lampu (hal. plafon)',
  katalog_motif: 'Katalog motif plafon',
  kalkulator: 'Kalkulator plafon',
  produk_detail: 'Halaman detail produk',
  produk_katalog: 'Minta katalog (detail produk)',
  produk_list: 'Halaman semua produk',
};

export const ctaLabel = (c: string | null | undefined) => (c ? CTA_LABELS[c] || c : '—');
