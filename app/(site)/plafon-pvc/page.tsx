import type { Metadata } from 'next';
import Link from 'next/link';
import Calculator from '@/components/plafon/Calculator';
import MotifCatalog from '@/components/plafon/MotifCatalog';
import JsonLd from '@/components/JsonLd';
import { getCatalog, getContent } from '@/lib/data';
import { ICONS } from '@/lib/content';
import { BUSINESS_ID, WEBSITE_ID } from '@/lib/schema';
import { SITE_URL, abs } from '@/lib/site';
import { hargaText, waUrl } from '@/lib/wa';

const PAGE_URL = `${SITE_URL}/plafon-pvc`;

export async function generateMetadata(): Promise<Metadata> {
  const { plafon: p, business: b } = await getContent();
  return {
    title: p.seoTitle,
    description: p.seoDescription,
    alternates: { canonical: '/plafon-pvc' },
    openGraph: { type: 'website', locale: 'id_ID', url: '/plafon-pvc', siteName: b.name, title: p.seoTitle, description: p.seoDescription, images: [{ url: p.heroImage, alt: p.heroTitle }] },
    twitter: { card: 'summary_large_image', title: p.seoTitle, description: p.seoDescription, images: [p.heroImage] },
  };
}

export default async function PlafonPage() {
  const [c, catalog] = await Promise.all([getContent(), getCatalog()]);
  const { plafon: p, business: b } = c;
  const plafonCat = catalog.find((x) => x.slug === 'plafon');
  const ornamenCat = catalog.find((x) => x.slug === 'ornamen');
  const catTitle = plafonCat?.title || 'Plafon PVC Mozart';
  // FAQ untuk schema hanya memuat pertanyaan yang jawabannya sudah final (bukan placeholder "[…]").
  const faqAnswered = p.faqs.filter((f) => f.q && f.a && !f.a.startsWith('['));

  const pageSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': `${PAGE_URL}#webpage`, url: PAGE_URL, name: p.seoTitle, description: p.seoDescription, inLanguage: 'id-ID',
        isPartOf: { '@id': WEBSITE_ID }, about: { '@id': BUSINESS_ID }, primaryImageOfPage: abs(p.heroImage), breadcrumb: { '@id': `${PAGE_URL}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList', '@id': `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Plafon PVC', item: PAGE_URL },
        ],
      },
      ...(faqAnswered.length
        ? [{ '@type': 'FAQPage', '@id': `${PAGE_URL}#faq`, mainEntity: faqAnswered.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }]
        : []),
    ],
  };

  return (
<>
<JsonLd data={pageSchema} />
<div style={{ containerType: "inline-size", fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif", color: "#1B2430", background: "#FFFFFF", minHeight: "100%" }}>

{/* Nav */}
<header style={{ background: "#FFFFFF", borderBottom: "1px solid #E3E8EF" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "16px 24px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
<Link href="/" style={{ display: "flex", alignItems: "center", gap: "12px", textDecoration: "none" }}>
<div style={{ width: "44px", height: "44px", borderRadius: "10px", background: "#13294B", color: "#F5A623", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "18px" }}>{b.logoInitials}</div>
<div style={{ display: "flex", flexDirection: "column" }}>
<span style={{ fontWeight: "800", fontSize: "18px", color: "#13294B" }}>{b.logoText}</span>
<span style={{ fontSize: "13px", color: "#4A5566" }}>{p.headerSubtitle}</span>
</div>
</Link>
<a href={waUrl(b.waNumber, p.headerCtaWaText)} data-cta="header" data-category={catTitle} style={{ background: "#0E7A3F", color: "#FFFFFF", textDecoration: "none", fontWeight: "700", fontSize: "15px", padding: "12px 20px", borderRadius: "10px" }}>{p.headerCtaLabel}</a>
</div>
</header>

{/* Header kategori */}
<section style={{ position: "relative", background: "#0B1A33", color: "#FFFFFF", overflow: "hidden" }}>
{p.heroImage && <img src={p.heroImage} alt="" aria-hidden="true" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 60%" }} />}
<div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg, rgba(11,26,51,0.94) 0%, rgba(11,26,51,0.85) 45%, rgba(11,26,51,0.4) 100%)" }}></div>
<div style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "64px 24px 72px", display: "flex", flexDirection: "column", gap: "14px" }}>
<nav aria-label="Breadcrumb" style={{ fontSize: "14px", color: "#DCE4EF" }}><Link href="/" style={{ color: "#DCE4EF" }}>Beranda</Link> / <Link href="/produk" style={{ color: "#DCE4EF" }}>Produk</Link> / Plafon PVC</nav>
<h1 style={{ margin: "0", fontSize: "clamp(32px, 3.8cqi, 48px)", lineHeight: "1.15", fontWeight: "800" }}>{p.heroTitle}</h1>
<p style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#DCE4EF", maxWidth: "720px" }}>{p.heroText}</p>
</div>
</section>

{/* USP Plafon PVC */}
{p.usps.length > 0 && (
<section aria-labelledby="usp-plafon" style={{ background: "#13294B", color: "#FFFFFF" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "56px 24px", display: "flex", flexDirection: "column", gap: "24px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
<span style={{ color: "#F5A623", fontWeight: "700", fontSize: "14px", letterSpacing: "0.08em" }}>{p.uspEyebrow}</span>
<h2 id="usp-plafon" style={{ margin: "0", fontSize: "clamp(26px, 2.8cqi, 36px)", lineHeight: "1.2" }}>{p.uspTitle}</h2>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "16px" }}>
{p.usps.map((u, i) => (
<div key={i} style={{ background: "#FFFFFF", borderRadius: "16px", padding: "22px", display: "flex", gap: "16px", alignItems: "flex-start" }}>
<div style={{ width: "56px", height: "56px", flex: "0 0 56px", borderRadius: "999px", background: "#13294B", color: "#F5A623", display: "flex", alignItems: "center", justifyContent: "center" }}><svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={(ICONS[u.icon] || ICONS.bintang).path} /></svg></div>
<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}><span style={{ fontWeight: "800", fontSize: "18px", color: "#13294B" }}>{u.title}</span><span style={{ fontSize: "15px", lineHeight: "1.5", color: "#4A5566" }}>{u.text}</span></div>
</div>
))}
</div>
</div>
</section>
)}

{/* Kalkulator */}
<section style={{ background: "#F4F7FB" }}>
<Calculator waNumber={b.waNumber} eyebrow={p.calcEyebrow} title={p.calcTitle} note={p.calcNote} cta={p.calcCta} ctaNote={p.calcCtaNote} />
</section>

{/* Katalog Mozart */}
<section style={{ background: "#FFFFFF" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "56px 24px", display: "flex", flexDirection: "column", gap: "24px" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "center", background: "#F4F7FB", borderRadius: "18px", padding: "20px" }}>
{p.ekatalogImage && <img src={p.ekatalogImage} alt={'Sampul e-brosur ' + catTitle} style={{ width: "120px", height: "170px", objectFit: "cover", borderRadius: "10px", flex: "0 0 120px", boxShadow: "0 6px 18px rgba(11,26,51,0.18)" }} />}
<div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: "8px" }}>
<span style={{ color: "#9A6200", fontWeight: "700", fontSize: "14px", letterSpacing: "0.06em" }}>{p.ekatalogEyebrow}</span>
<h2 style={{ margin: "0", fontSize: "clamp(26px, 2.8cqi, 34px)", color: "#13294B" }}>{p.ekatalogTitle}</h2>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.55", color: "#4A5566" }}>{p.ekatalogText}</p>
<a href={waUrl(b.waNumber, p.ekatalogWaText)} data-cta="ekatalog" data-category={catTitle} style={{ alignSelf: "flex-start", background: "#0E7A3F", color: "#FFFFFF", textDecoration: "none", fontWeight: "700", fontSize: "16px", padding: "12px 20px", borderRadius: "10px" }}>{p.ekatalogCta}</a>
</div>
</div>
{plafonCat && <MotifCatalog products={plafonCat.products} variantOrder={p.variantOrder} categoryTitle={catTitle} waNumber={b.waNumber} />}
</div>
</section>

{/* Ornamen Lampu */}
{ornamenCat && ornamenCat.products.length > 0 && (
<section id="ornamen" style={{ background: "#FFFFFF" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "8px 24px 56px", display: "flex", flexDirection: "column", gap: "20px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
<span style={{ color: "#9A6200", fontWeight: "700", fontSize: "14px", letterSpacing: "0.06em" }}>{p.ornamenEyebrow}</span>
<h2 style={{ margin: "0", fontSize: "clamp(26px, 2.6cqi, 34px)", color: "#13294B" }}>{p.ornamenTitle}</h2>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.55", color: "#4A5566" }}>{p.ornamenText}</p>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: "14px" }}>
{ornamenCat.products.map((o) => (
<div key={o.id} style={{ background: "#FFFFFF", border: "1px solid #E3E8EF", borderRadius: "16px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
<Link href={'/produk/' + o.slug} aria-label={'Detail ' + o.name} style={{ aspectRatio: "1 / 1", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", padding: "14px", boxSizing: "border-box" }}><img src={o.image || '/icon.svg'} alt={`${ornamenCat.title} ${o.name}${o.subtitle ? ' — ' + o.subtitle : ''}`} loading="lazy" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", display: "block" }} /></Link>
<div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: "2px", borderTop: "1px solid #EEF2F7" }}><Link href={'/produk/' + o.slug} style={{ fontWeight: "800", fontSize: "16px", color: "#13294B", textDecoration: "none" }}>{o.name}</Link><span style={{ fontSize: "14px", color: "#4A5566" }}>{o.subtitle}</span></div>
<a href={waUrl(b.waNumber, hargaText(ornamenCat.title.toLowerCase() + ' ' + o.name.toLowerCase()))} data-cta="ornamen" data-product={o.name} data-category={ornamenCat.title} style={{ margin: "0 14px 14px", textAlign: "center", border: "2px solid #0E7A3F", color: "#0E7A3F", textDecoration: "none", fontWeight: "700", fontSize: "14px", padding: "9px", borderRadius: "10px" }}>Tanya Harga</a>
</div>
))}
</div>
</div>
</section>
)}

{/* FAQ (SEO) */}
{p.faqs.length > 0 && (
<section style={{ background: "#F4F7FB" }}>
<div style={{ maxWidth: "900px", margin: "0 auto", padding: "56px 24px", display: "flex", flexDirection: "column", gap: "16px" }}>
<h2 style={{ margin: "0 0 8px", fontSize: "clamp(26px, 2.8cqi, 36px)", color: "#13294B" }}>{p.faqTitle}</h2>
{p.faqs.map((f, i) => (
<details key={i} style={{ background: "#FFFFFF", borderRadius: "12px", padding: "18px 20px" }}><summary style={{ fontWeight: "700", fontSize: "17px", color: "#13294B", cursor: "pointer" }}>{f.q}</summary><p style={{ margin: "12px 0 0", fontSize: "16px", lineHeight: "1.6", color: "#4A5566", whiteSpace: "pre-line" }}>{f.a}</p></details>
))}
</div>
</section>
)}

<footer style={{ background: "#0B1A33", color: "#DCE4EF" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "32px 24px", display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "space-between", fontSize: "15px" }}>
<span style={{ fontWeight: "700", color: "#FFFFFF" }}>{p.footerText}</span>
<Link href="/" style={{ color: "#DCE4EF" }}>← Kembali ke Beranda</Link>
</div>
</footer>
</div>
</>
  );
}
