import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { adminCategories, adminProduct, adminVariants } from '@/lib/admin-data';
import ProductForm from '@/components/admin/ProductForm';
import Icon from '@/components/admin/Icon';
import { ConfirmButton } from '@/components/admin/ui';
import { deleteProduct } from '../../../actions';

export const metadata = { title: 'Ubah produk' };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const [product, categories, variants] = await Promise.all([adminProduct(Number(id) || 0), adminCategories(), adminVariants()]);
  if (!product) notFound();
  return (
    <>
      <Link href={`/admin/produk?kategori=${product.categoryId}`} className="adm-back"><Icon name="back" size={16} />Kembali ke produk</Link>
      <div className="adm-ph">
        <div><h1>{product.name}</h1><p>Perubahan langsung tampil di website setelah disimpan.</p></div>
        <div className="adm-ph-actions">
          <ConfirmButton action={deleteProduct} fields={{ id: product.id }} label="Hapus produk" className="adm-btn adm-btn-danger" title="Hapus produk?"
            message={<>Produk <b>{product.name}</b> akan dihapus permanen dari website. Kalau hanya ingin menyembunyikan sementara, matikan saja “Tampilkan di website”.</>} />
        </div>
      </div>
      <ProductForm product={product} categories={categories} variants={variants} />
    </>
  );
}
