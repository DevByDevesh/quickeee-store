import { useEffect, useMemo, useRef, useState } from 'react';
import products from '../data/products.json';
import { useStore } from '../state/StoreContext.jsx';
import { inr, discountPct } from '../utils/money.js';

const cats = ['All', ...new Set(products.map(p => p.category))];
const TRUST = [
  ['🚚', 'Free delivery', 'On orders above ₹999'],
  ['↩️', '7-day returns', 'No questions asked'],
  ['🔒', 'Secure payments', 'UPI · Cards · Net Banking'],
  ['⭐', '4.7 average rating', 'Loved by early shoppers'],
];

const Gen = ({ text, base = 0 }) => text.split('').map((c, i) => (
  <span key={i} className="gen-char" style={{ '--d': `${base + i * 45}ms` }}>{c === ' ' ? '\u00A0' : c}</span>));
export const Roll = ({ text }) => (
  <span className="roll" aria-hidden="true">{text.split('').map((c, i) => (
    <span key={i} className="roll-char" style={{ '--d': `${i * 22}ms` }}><i>{c === ' ' ? '\u00A0' : c}</i><i>{c === ' ' ? '\u00A0' : c}</i></span>))}</span>);

export default function Listing() {
  const { addToBag, wishlist, toggleWish } = useStore();
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('featured');
  const [sheet, setSheet] = useState(null);
  const gridRef = useRef(null);

  useEffect(() => { const id = setTimeout(() => setLoading(false), 700); return () => clearTimeout(id); }, []);
  useEffect(() => {
    const onSearch = e => setQuery(e.detail || '');
    window.addEventListener('void-search', onSearch);
    return () => window.removeEventListener('void-search', onSearch);
  }, []);
  useEffect(() => {
    const onKey = e => e.key === 'Escape' && setSheet(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const list = useMemo(() => {
    let out = products.filter(p => (cat === 'All' || p.category === cat) &&
      (p.name + p.brand + p.category).toLowerCase().includes(query.toLowerCase()));
    if (sort === 'low') out = [...out].sort((a, b) => a.price - b.price);
    if (sort === 'high') out = [...out].sort((a, b) => b.price - a.price);
    if (sort === 'discount') out = [...out].sort((a, b) => discountPct(b) - discountPct(a));
    return out;
  }, [query, cat, sort]);

  const heroProduct = products[0];

  const showcase = [products[0], products[2], products[4], products[13], products[1], products[11]];
  return <main className="listing-main">
    <section className="hero hero-v4" data-hero data-spot>
      <canvas className="particle-canvas" data-particles aria-hidden="true" />
      <div className="mesh-blob mb-1" aria-hidden="true" /><div className="mesh-blob mb-2" aria-hidden="true" /><div className="mesh-blob mb-3" aria-hidden="true" />
      <div className="hero-giant" aria-hidden="true"><span>VOID✦MART✦VOID✦MART✦</span></div>
      <div className="hero-giant hg-2" aria-hidden="true"><span>NEW DROP — SS'26 — NEW DROP —</span></div>
      <div className="hero-copy" data-depth="5">
        <p className="eyebrow"><span className="pulse-dot" /> NEW DROP · SS'26 · UP TO 48% OFF</p>
        <h1 aria-label="Gear from another orbit.">
          <span className="h-line hl-1"><Gen text="GEAR" /></span>
          <span className="h-line hl-2">FROM ANOTHER</span>
          <span className="h-line hl-3"><em>orbit.</em><b className="h-arrow" aria-hidden="true">↗</b></span>
        </h1>
        <p className="hero-sub">Sneakers, streetwear &amp; tech — a tightly curated drop with honest prices and free delivery above ₹999.</p>
        <div className="hero-ctas">
          <button className="hero-cta magnetic" data-magnetic onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            <span className="sr-only">Shop the drop</span><Roll text="SHOP THE DROP" /> <span aria-hidden="true">↓</span>
          </button>
          <span className="hero-note">14 pieces · No restock planned</span>
        </div>
        <div className="hero-stats">
          <span><b>14</b>curated products</span>
          <span><b>4.7★</b>average rating</span>
          <span><b>₹999+</b>free delivery</span>
        </div>
      </div>
      <div className="hero-stage" data-depth="-8">
        <div className="stage-rings" aria-hidden="true"><i className="ring-a"/><i className="ring-b"/><i className="ring-c"/></div>
        <div className="flip-scene" data-tilt="14">
          <button className="flip-card" onClick={() => setSheet(heroProduct)} aria-label={`Quick add ${heroProduct.name}, ${inr(heroProduct.price)}`}>
            <span className="flip-face flip-front">
              <img src={heroProduct.image} alt={heroProduct.name} />
              <span className="flip-label"><small>{heroProduct.brand} · {heroProduct.tag}</small><b>{heroProduct.name}</b><i>{inr(heroProduct.price)} <s>{inr(heroProduct.mrp)}</s></i></span>
              <span className="flip-plus" aria-hidden="true">+</span>
            </span>
            <span className="flip-face flip-back" aria-hidden="true">
              <img src={products[2].image} alt="" />
              <span className="flip-label"><small>PULSE · 44% OFF</small><b>Echo Wireless Headphones</b><i>{inr(products[2].price)} <s>{inr(products[2].mrp)}</s></i></span>
            </span>
          </button>
        </div>
        <span className="price-sticker" aria-hidden="true">48%<small>OFF</small></span>
        <span className="orbit-badge" aria-hidden="true">
          <svg viewBox="0 0 120 120"><defs><path id="circ2" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
            <text><textPath href="#circ2">VOID MART ✦ NEW DROP ✦ VOID MART ✦ NEW DROP ✦</textPath></text></svg><b>✦</b>
        </span>
        <button className="mini-float mf-1" data-depth="22" onClick={() => setSheet(products[4])} aria-label={`Quick add ${products[4].name}`}>
          <img src={products[4].image} alt="" /><span><b>{products[4].name}</b><small>{inr(products[4].price)}</small></span>
        </button>
        <button className="mini-float mf-2" data-depth="-20" onClick={() => setSheet(products[13])} aria-label={`Quick add ${products[13].name}`}>
          <img src={products[13].image} alt="" /><span><b>{products[13].name}</b><small>{inr(products[13].price)}</small></span>
        </button>
        <span className="stage-shadow" aria-hidden="true" />
      </div>
      <div className="hero-ticker" aria-hidden="true"><div className="hero-ticker-track">
        {[0,1].map(n => <span key={n}>{['SCROLL FOR THE DROP','FREE DELIVERY ₹999+','COD AVAILABLE','7-DAY RETURNS','NO RESTOCK'].map(t => <i key={t}>{t}<b>✦</b></i>)}</span>)}
      </div></div>
    </section>

    <section className="trust reveal" aria-label="Why shop with VOID MART">
      {TRUST.map(([icon, title, sub]) => (
        <div key={title} className="trust-item" data-tilt="6" data-spot>
          <span className="trust-icon" aria-hidden="true">{icon}</span>
          <span><b>{title}</b><small>{sub}</small></span>
        </div>
      ))}
    </section>

    <div className="big-marquee" aria-hidden="true"><div className="big-marquee-track">
      {[0,1].map(n => <span key={n}>{['VOID MART','NEW DROP','48% OFF','FREE DELIVERY','NO RESTOCK'].map(t => <i key={t}>{t}<b>✦</b></i>)}</span>)}
    </div></div>
    <section className="showcase reveal" aria-label="Featured showcase">
      <div className="showcase-head"><h2>Drag the <em>orbit</em> →</h2><p>Featured pieces · swipe / drag sideways</p></div>
      <div className="hscroll" data-hscroll>
        {showcase.map((p, i) => (
          <button key={p.id} className="show-card" style={{ '--i': i }} onClick={() => setSheet(p)} aria-label={`Quick add ${p.name}, ${inr(p.price)}`}>
            <img src={p.image} alt={p.name} loading="lazy" draggable="false" />
            <span className="show-num" aria-hidden="true">0{i + 1}</span>
            <span className="show-info"><small>{p.brand} · {p.tag}</small><b>{p.name}</b><i>{inr(p.price)} <s>{inr(p.mrp)}</s> · {discountPct(p)}% off</i></span>
          </button>))}
      </div>
    </section>

    <section className="plx-band" aria-hidden="true">
      <img src="/images/hero.jpg" alt="" data-plx="0.16" />
      <div className="plx-word" data-plx="-0.10"><span>VOID MART</span><span className="plx-outline">VOID MART</span></div>
      <p className="plx-cap">Curated gear · Honest prices · Ships across India</p>
    </section>

    <div className="section-head reveal" ref={gridRef}>
      <div>
        <p className="section-eyebrow">01 — The catalogue</p>
        <h2>The <em>Drop</em></h2>
      </div>
      <p className="count-line" aria-live="polite">
        {loading ? 'Loading drops…' : `${list.length} product${list.length !== 1 ? 's' : ''}${cat !== 'All' ? ` in ${cat}` : ''}`}
      </p>
    </div>

    <section className="toolbar reveal" aria-label="Search and filters">
      <label className="search">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2"/><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>
        <input aria-label="Search products" placeholder="Search sneakers, hoodies, tech…" value={query} onChange={e => setQuery(e.target.value)} />
        {query && <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}>×</button>}
      </label>
      <div className="chips" role="group" aria-label="Category filter">
        {cats.map(c => <button key={c} className={cat === c ? 'chip active' : 'chip'} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <label className="sort">Sort
        <select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="featured">Featured</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
          <option value="discount">Discount</option>
        </select>
      </label>
    </section>

    {loading
      ? <div className="grid">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" aria-hidden="true"><div /><span /><span /></div>)}</div>
      : list.length === 0
        ? <div className="empty"><div className="empty-icon">🛸</div><h2>Nothing in this orbit</h2><p>No products match “{query}”. Try another search or category.</p><button className="primary empty-btn" onClick={() => { setQuery(''); setCat('All'); }}>Clear filters</button></div>
        : <section className="grid">{list.map((p, i) => (
          <article key={p.id} className="card reveal" data-tilt="9" data-spot style={{ '--i': i }}>
            <div className="card-img">
              <img src={p.image} alt={p.name} loading="lazy" />
              <span className="tag">{p.tag}</span>
              <span className="rating-pill" aria-label={`Rated ${p.rating} out of 5`}>★ {p.rating}</span>
              <button className={wishlist.includes(p.id) ? 'heart on' : 'heart'}
                aria-label={`${wishlist.includes(p.id) ? 'Remove' : 'Add'} ${p.name} ${wishlist.includes(p.id) ? 'from' : 'to'} wishlist`}
                aria-pressed={wishlist.includes(p.id)} onClick={() => toggleWish(p.id)}>
                {wishlist.includes(p.id) ? '♥' : '♡'}
              </button>
              <button className="quick-add" onClick={() => setSheet(p)} aria-label={`Quick add ${p.name} to bag`}>
                Quick add <span aria-hidden="true">+</span>
              </button>
            </div>
            <div className="card-body">
              <p className="brand">{p.brand} <span>· {p.category}</span></p>
              <h3>{p.name}</h3>
              <p className="price"><b>{inr(p.price)}</b> <s>{inr(p.mrp)}</s> <span className="off">{discountPct(p)}% off</span></p>
              <button className="primary magnetic" data-magnetic="0.18" onClick={() => setSheet(p)}>Add to Bag</button>
            </div>
          </article>))}</section>}

    {sheet && <div className="overlay" role="dialog" aria-modal="true" aria-label={`Choose variant for ${sheet.name}`} onClick={() => setSheet(null)}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <button className="close" aria-label="Close" onClick={() => setSheet(null)}>×</button>
        <div className="sheet-media"><img src={sheet.image} alt={sheet.name} /><span className="tag">{sheet.tag}</span></div>
        <div className="sheet-body">
          <p className="brand">{sheet.brand} <span>· {sheet.category} · ★ {sheet.rating}</span></p>
          <h3>{sheet.name}</h3>
          <p className="price big-price"><b>{inr(sheet.price)}</b> <s>{inr(sheet.mrp)}</s> <span className="off">{discountPct(sheet)}% off</span></p>
          <p className="sheet-note">Free delivery above ₹999 · 7-day easy returns</p>
          <p className="variant-label" id="variant-label">Select variant</p>
          <div className="variants" role="group" aria-labelledby="variant-label">
            {sheet.variants.map(v => <button key={v} onClick={() => { addToBag(sheet, v); setSheet(null); }}>{v}</button>)}
          </div>
        </div>
      </div>
    </div>}
  </main>;
}
