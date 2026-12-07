/** Alamat utama situs (kanonis). Data bisnis lainnya dikelola dari dashboard (lib/content.ts). */
export const SITE_URL = 'https://indoprimasulawesi.com';

/** Ubah path relatif (/img/..., /media/...) menjadi URL absolut. */
export const abs = (u: string) => (!u ? '' : /^https?:\/\//.test(u) ? u : `${SITE_URL}${u.startsWith('/') ? '' : '/'}${u}`);
