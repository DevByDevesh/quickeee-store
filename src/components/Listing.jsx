import { useEffect, useMemo, useState } from 'react';
import products from '../data/products.json';
import { useStore } from '../state/StoreContext.jsx';
import { inr, discountPct } from '../utils/money.js';
const cats = ['All', ...new Set(products.map(p => p.category))];
export default function Listing() {
  const { addToBag, wishlist, toggleWish } = useStore();
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('featured');
  const [sheet, setSheet] = useState(null);
  useEffect(() => { const id = setTimeout(() => setLoading(false), 700); return () => clearTimeout(id); }, []);
  const list = useMemo(() => {
    let out = products.filter(p => (cat === 'All' || p.category === cat) && (p.name + p.brand + p.category).toLowerCase().includes(query.toLowerCase()));
    if (sort === 'low') out = [...out].sort((a, b) => a.price - b.price);
    if (sort === 'high') out = [...out].sort((a, b) => b.price - a.price);
    if (sort === 'discount') out = [...out].sort((a, b) => discountPct(b) - discountPct(a));
    return out;
  }, [query, cat, sort]);
  return <main>
    <section className="hero">
      <div><p className="eyebrow">✦ NEW DROP · UP TO 48% OFF</p><h1>Gear from<br/>another <em>orbit.</em></h1><p className="hero-sub">Sneakers, streetwear &amp; tech — curated drops, honest prices, free delivery above ₹999.</p>
      <div className="hero-stats"><span><b>14</b> products</span><span><b>4.7★</b> avg rating</span><span><b>₹999+</b> free delivery</span></div></div>
      <img src="/images/hero.jpg" alt="VOID MART store collection"/>
    </section>
    <section className="toolbar" aria-label="Search and filters">
      <label className="search">⌕<input aria-label="Search products" placeholder="Search sneakers, hoodies, tech…" value={query} onChange={e => setQuery(e.target.value)}/></label>
      <div className="chips">{cats.map(c => <button key={c} className={cat === c ? 'chip active' : 'chip'} onClick={() => setCat(c)}>{c}</button>)}</div>
      <label className="sort">Sort <select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="discount">Discount</option></select></label>
    </section>
    <p className="count-line" aria-live="polite">{loading ? 'Loading drops…' : `${list.length} product${list.length !== 1 ? 's' : ''}`}</p>
    {loading ? <div className="grid">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" aria-hidden="true"><div/><span/><span/></div>)}</div>
    : list.length === 0 ? <div className="empty"><h2>Nothing in this orbit 🛸</h2><p>No products match “{query}”. Try another search or category.</p><button className="primary" onClick={() => { setQuery(''); setCat('All'); }}>Clear filters</button></div>
    : <section className="grid">{list.map(p => <article key={p.id} className="card">
        <div className="card-img"><img src={p.image} alt={p.name} loading="lazy"/><span className="tag">{p.tag}</span>
        <button className={wishlist.includes(p.id) ? 'heart on' : 'heart'} aria-label={`${wishlist.includes(p.id) ? 'Remove' : 'Add'} ${p.name} ${wishlist.includes(p.id) ? 'from' : 'to'} wishlist`} aria-pressed={wishlist.includes(p.id)} onClick={() => toggleWish(p.id)}>{wishlist.includes(p.id) ? '♥' : '♡'}</button></div>
        <div className="card-body"><p className="brand">{p.brand} · {p.category} · ★ {p.rating}</p><h3>{p.name}</h3>
        <p className="price"><b>{inr(p.price)}</b> <s>{inr(p.mrp)}</s> <span className="off">{discountPct(p)}% off</span></p>
        <button className="primary" onClick={() => setSheet(p)}>Add to Bag</button></div>
      </article>)}</section>}
    {sheet && <div className="overlay" role="dialog" aria-modal="true" aria-label={`Choose variant for ${sheet.name}`} onClick={() => setSheet(null)}>
      <div className="sheet" onClick={e => e.stopPropagation()}><button className="close" aria-label="Close" onClick={() => setSheet(null)}>×</button>
      <img src={sheet.image} alt={sheet.name}/><div><p className="brand">{sheet.brand}</p><h3>{sheet.name}</h3><p className="price"><b>{inr(sheet.price)}</b> <s>{inr(sheet.mrp)}</s> <span className="off">{discountPct(sheet)}% off</span></p>
      <p className="variant-label">Select variant</p><div className="variants">{sheet.variants.map(v => <button key={v} onClick={() => { addToBag(sheet, v); setSheet(null); }}>{v}</button>)}</div></div></div></div>}
  </main>;
}
