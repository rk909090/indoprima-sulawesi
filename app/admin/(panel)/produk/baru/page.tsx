import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { adminCategories, adminVariants } from '@/lib/admin-data';
import ProductForm from '@/components/admin/ProductForm';
import Icon from '@/components/admin/Icon';

export const metadata = { title: 'Tambah produk' };

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ kategori?: string }> }) {
  await requireUser();
  const { kategori } = await searchParams;
  const [categories, variants] = await Promise.all([adminCategories(), adminVariants()]);
  return (
    <>
      <Link href="/admin/produk" className="adm-back"><Icon name="back" size={16} />Kembali ke produk</Link>
      <div className="adm-ph"><div><h1>Tambah produk</h1><p>Isi nama, kategori dan foto. Kolom lain boleh menyusul.</p></div></div>
      {categories.length === 0 ? (
        <div className="adm-callout">Buat kategori dulu di menu <Link href="/admin/kategori"><b>Kategori</b></Link>.</div>
      ) : (
        <ProductForm categories={categories} variants={variants} defaultCategoryId={Number(kategori) || undefined} />
      )}
    </>
  );
}
