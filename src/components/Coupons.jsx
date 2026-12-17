import { useState } from 'react';
import coupons from '../data/coupons.json';
import { useStore } from '../state/StoreContext.jsx';
import { inr, couponDiscount } from '../utils/money.js';
export default function Coupons(){
  const {totals:t,setCouponCode,couponCode,setScreen,notify}=useStore();
  const [code,setCode]=useState('');const [error,setError]=useState('');const [open,setOpen]=useState(null);
  const subtotal=t.subtotal;
  const enriched=coupons.map(c=>({...c,saving:couponDiscount(c,subtotal),available:subtotal>=c.minOrder}));
  const best=enriched.filter(c=>c.available).sort((a,b)=>b.saving-a.saving)[0];
  const apply=c=>{setCouponCode(c.code);notify(`Coupon ${c.code} applied 🎉`);setScreen('bag');};
  const manual=()=>{const c=coupons.find(x=>x.code===code.trim().toUpperCase());
    if(!c) return setError('This code does not exist. Check the spelling and try again.');
    if(subtotal<c.minOrder) return setError(`Add ${inr(c.minOrder-subtotal)} more to unlock ${c.code}.`);
    setError('');apply(c);};
  const Card=({c})=> <article data-tilt="7" className={`coupon reveal ${!c.available?'disabled':''} ${best&&c.code===best.code?'best':''}`}>
    {best&&c.code===best.code&&<span className="best-badge">★ BEST OFFER</span>}
    <div className="coupon-code">{c.code}</div><h3>{c.title}</h3><p>{c.description}</p>
    <p className="coupon-meta">Min. order {inr(c.minOrder)} · Expires {c.expiry}</p>
    {!c.available&&<p className="unlock">Add {inr(c.minOrder-subtotal)} more to unlock</p>}
    {c.available&&<p className="green">You save {inr(c.saving)}</p>}
    <div className="coupon-actions">
      <button className="primary" disabled={!c.available} onClick={()=>apply(c)}>{couponCode===c.code?'Applied ✓':'Apply'}</button>
      <button className="ghost" onClick={()=>{navigator.clipboard?.writeText(c.code);notify(`Copied ${c.code}`);}}>Copy code</button>
      <button className="link" aria-expanded={open===c.code} onClick={()=>setOpen(open===c.code?null:c.code)}>{open===c.code?'Hide terms':'Terms'}</button>
    </div>{open===c.code&&<p className="terms">{c.terms}</p>}</article>;
  return <main className="page"><p className="section-eyebrow">03 — Save more</p><h1 className="page-title">Coupons &amp; <em>offers</em></h1><p className="sub">Bag subtotal {inr(subtotal)} · One coupon at a time</p>
    <div className="manual"><label htmlFor="coupon-input">Have a code?</label><div><input id="coupon-input" placeholder="Enter coupon code" value={code} onChange={e=>setCode(e.target.value)} onKeyDown={e=>e.key==='Enter'&&manual()}/><button className="primary" onClick={manual}>Apply</button></div>
    {error&&<p className="error" role="alert">{error}</p>}</div>
    <h2 className="group-title">Available for you</h2><section className="coupon-grid">{enriched.filter(c=>c.available).map(c=><Card key={c.code} c={c}/>)}</section>
    {enriched.some(c=>!c.available)&&<><h2 className="group-title">Almost there</h2><section className="coupon-grid">{enriched.filter(c=>!c.available).map(c=><Card key={c.code} c={c}/>)}</section></>}
    <button className="ghost" onClick={()=>setScreen('bag')}>← Back to bag</button></main>;
}
