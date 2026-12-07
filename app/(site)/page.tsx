import Link from 'next/link';
import { CatalogProvider } from '@/components/home/CatalogContext';
import NavLinks from '@/components/home/NavLinks';
import HeroSlider from '@/components/home/HeroSlider';
import Catalog from '@/components/home/Catalog';
import SearchForm from '@/components/home/SearchForm';
import SiteFooter from '@/components/site/SiteFooter';
import { getCatalog, getContent } from '@/lib/data';
import { ICONS } from '@/lib/content';
import { waUrl } from '@/lib/wa';

export default async function Home() {
  const [c, catalog] = await Promise.all([getContent(), getCatalog()]);
  const { business: b, home: h } = c;
  const wa = (text: string) => waUrl(b.waNumber, text);
  const nav = catalog.map((x) => ({ slug: x.slug, navLabel: x.navLabel, title: x.title }));

  return (
    <CatalogProvider initial={catalog[0]?.slug || ''}>
<div style={{ containerType: "inline-size", fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif", color: "#1B2430", background: "#F4F7FB", minHeight: "100%", position: "relative" }}>

{/* Top bar */}
<div style={{ background: "#0B1A33", color: "#DCE4EF", fontSize: "14px" }}>
<div style={{ maxWidth: "1240px", margin: "0 auto", padding: "9px 24px", display: "flex", flexWrap: "wrap", gap: "6px 24px", justifyContent: "space-between" }}>
<span>{h.topbarLeft}</span>
<span>{h.topbarRight}</span>
</div>
</div>

{/* Header: logo, search, WA */}
<header style={{ background: "#FFFFFF" }}>
<div style={{ maxWidth: "1240px", margin: "0 auto", padding: "16px 24px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 28px" }}>
<Link href="/" style={{ display: "flex", alignItems: "center", gap: "12px", textDecoration: "none" }}>
<div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "#13294B", color: "#F5A623", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "19px" }}>{b.logoInitials}</div>
<div style={{ display: "flex", flexDirection: "column" }}>
<span style={{ fontWeight: "800", fontSize: "20px", color: "#13294B", letterSpacing: "0.02em" }}>{b.logoText}</span>
<span style={{ fontSize: "13px", color: "#4A5566" }}>{b.slogan}</span>
</div>
</Link>
<SearchForm placeholder={h.searchPlaceholder} />
<a href={wa(h.headerCtaWaText)} data-cta="header" style={{ background: "#0E7A3F", color: "#FFFFFF", textDecoration: "none", fontWeight: "700", fontSize: "15px", padding: "13px 20px", borderRadius: "10px", display: "inline-flex", alignItems: "center", gap: "8px" }}>
<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-5.4A8.4 8.4 0 1 1 21 11.5z" /></svg>
{h.headerCtaLabel}</a>
</div>
{/* Category nav */}
<nav aria-label="Kategori" style={{ background: "#13294B" }}>
<NavLinks cats={nav} />
</nav>
</header>

{/* Hero slider */}
<section aria-label="Promo utama" style={{ maxWidth: "1240px", margin: "0 auto", padding: "24px 24px 0" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
<HeroSlider slides={h.slides} waNumber={b.waNumber} />
{/* side banners */}
<div style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: "20px" }}>
<Link href={h.banner1Link || '/plafon-pvc'} style={{ flex: "1 1 200px", borderRadius: "20px", background: "#F5A623", color: "#0B1A33", textDecoration: "none", padding: "26px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px" }}>
<span style={{ fontWeight: "700", fontSize: "14px", letterSpacing: "0.06em" }}>{h.banner1Label}</span>
<span style={{ fontWeight: "800", fontSize: "24px", lineHeight: "1.2" }}>{h.banner1Title}</span>
<span style={{ fontWeight: "700", fontSize: "16px" }}>{h.banner1Cta}</span>
</Link>
<a href={wa(h.banner2WaText)} data-cta="banner_kontraktor" style={{ flex: "1 1 180px", borderRadius: "20px", background: "#FFFFFF", color: "#13294B", textDecoration: "none", padding: "26px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px", border: "1px solid #E3E8EF" }}>
<span style={{ fontWeight: "700", fontSize: "14px", letterSpacing: "0.06em", color: "#9A6200" }}>{h.banner2Label}</span>
<span style={{ fontWeight: "800", fontSize: "22px", lineHeight: "1.25" }}>{h.banner2Title}</span>
<span style={{ fontWeight: "700", fontSize: "16px", color: "#0E7A3F" }}>{h.banner2Cta}</span>
</a>
</div>
</div>
</section>

{/* Service strip */}
{h.services.length > 0 && (
<section style={{ maxWidth: "1240px", margin: "0 auto", padding: "20px 24px 0" }}>
<div style={{ background: "#FFFFFF", borderRadius: "16px", padding: "20px 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
{h.services.map((s, i) => (
<div key={i} style={{ display: "flex", gap: "14px", alignItems: "center" }}>
<div style={{ width: "44px", height: "44px", flex: "0 0 44px", borderRadius: "12px", background: "#E8EEF5", color: "#13294B", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "18px" }}>{i + 1}</div>
<div style={{ display: "flex", flexDirection: "column", gap: "2px" }}><span style={{ fontWeight: "700", fontSize: "16px", color: "#13294B" }}>{s.title}</span><span style={{ fontSize: "14px", color: "#4A5566" }}>{s.text}</span></div>
</div>
))}
</div>
</section>
)}

{/* Katalog Produk (satu bagian bertab) */}
<Catalog cats={catalog} waNumber={b.waNumber} eyebrow={h.catalogEyebrow} title={h.catalogTitle} allWaText={h.catalogAllWaText} />

{/* USP ringkas */}
{c.plafon.usps.length > 0 && (
<section aria-label="Keunggulan plafon PVC" style={{ maxWidth: "1240px", margin: "0 auto", padding: "40px 24px 0" }}>
<div style={{ background: "#13294B", color: "#FFFFFF", borderRadius: "18px", padding: "22px 24px", display: "flex", flexWrap: "wrap", gap: "14px 28px", alignItems: "center" }}>
<span style={{ fontWeight: "800", fontSize: "17px", color: "#F5A623", flex: "0 0 auto" }}>{h.uspLabel}</span>
{c.plafon.usps.map((u, i) => (
<span key={i} style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: "700", fontSize: "15px" }}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F5A623" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={(ICONS[u.icon] || ICONS.bintang).path} /></svg>{u.title}</span>
))}
</div>
</section>
)}

{/* Inspirasi */}
{h.gallery.length > 0 && (
<section style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 24px 0", display: "flex", flexDirection: "column", gap: "20px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
<h2 style={{ margin: "0", fontSize: "clamp(26px, 2.6cqi, 34px)", color: "#13294B" }}>{h.inspirationTitle}</h2>
<p style={{ margin: "0", fontSize: "17px", color: "#4A5566" }}>{h.inspirationText}</p>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
{h.gallery.map((g, i) => (
<img key={i} src={g.image} alt={g.alt} loading="lazy" style={{ width: "100%", height: "200px", objectFit: "cover", borderRadius: "16px", display: "block" }} />
))}
</div>
</section>
)}

{/* Store + location */}
<section id="lokasi" style={{ maxWidth: "1240px", margin: "0 auto", padding: "56px 24px 64px" }}>
<div style={{ background: "#FFFFFF", borderRadius: "20px", overflow: "hidden", display: "flex", flexWrap: "wrap" }}>
<img src={b.storeImage} alt={'Tampak depan toko ' + b.name} style={{ flex: "1 1 420px", minWidth: "0", height: "340px", objectFit: "cover", display: "block" }} />
<div style={{ flex: "1 1 360px", padding: "32px", display: "flex", flexDirection: "column", gap: "14px" }}>
<h2 style={{ margin: "0", fontSize: "clamp(24px, 2.4cqi, 32px)", color: "#13294B" }}>{h.storeTitle}</h2>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#4A5566" }}>{b.addressFull}</p>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#4A5566" }}>{b.hoursText}</p>
{b.phones.length > 0 && (
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#4A5566" }}>WhatsApp: {b.phones.map((p, i) => <span key={p}>{i > 0 && ' / '}<b>{p}</b></span>)}</p>
)}
<p style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#4A5566" }}>{h.storeText}</p>
<div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
<a href={b.mapsUrl} data-cta="lokasi" style={{ border: "2px solid #13294B", color: "#13294B", textDecoration: "none", fontWeight: "700", fontSize: "16px", padding: "12px 18px", borderRadius: "10px" }}>{h.directionsLabel}</a>
<a href={wa(h.chatWaText)} data-cta="lokasi" style={{ background: "#0E7A3F", color: "#FFFFFF", textDecoration: "none", fontWeight: "700", fontSize: "16px", padding: "12px 18px", borderRadius: "10px" }}>{h.chatLabel}</a>
</div>
</div>
</div>
</section>

<SiteFooter content={c} />
</div>
    </CatalogProvider>
  );
}
