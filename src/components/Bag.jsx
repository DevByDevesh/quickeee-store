import { useState } from 'react';
import { useStore } from '../state/StoreContext.jsx';
import { inr } from '../utils/money.js';
import PriceBox from './PriceBox.jsx';
export default function Bag(){
  const {bag,updateQty,removeItem,changeVariant,setScreen,addToBag,toggleWish,wishlist,notify}=useStore();
  const [removed,setRemoved]=useState(null);
  if(!bag.length) return <main className="empty page"><div className="empty-icon">🛍️</div><h1>Your bag is floating empty</h1><p>Add some gear from the drop and it will show up here.</p><button className="primary big" onClick={()=>setScreen('listing')}>Start Shopping →</button></main>;
  const remove=i=>{setRemoved(i);removeItem(i.key);};
  return <main className="page"><p className="section-eyebrow">02 — Review</p><h1 className="page-title">Your <em>Bag</em> <span>({bag.reduce((s,i)=>s+i.qty,0)} items)</span></h1>
  {removed && <div className="undo" role="status">Removed {removed.name} <button onClick={()=>{addToBag({id:removed.id,brand:removed.brand,name:removed.name,image:removed.image,price:removed.price,mrp:removed.mrp,variants:removed.variants},removed.variant);setRemoved(null);}}>Undo</button></div>}
  <div className="two-col"><section className="bag-list">{bag.map(i=><article key={i.key} className="bag-item reveal" data-tilt="4">
    <img src={i.image} alt={i.name}/><div className="bag-info"><p className="brand">{i.brand}</p><h3>{i.name}</h3>
    <label>Variant <select aria-label={`Variant for ${i.name}`} value={i.variant} onChange={e=>changeVariant(i.key,e.target.value)}>{i.variants.map(v=><option key={v}>{v}</option>)}</select></label>
    <p className="price"><b>{inr(i.price*i.qty)}</b> <s>{inr(i.mrp*i.qty)}</s></p>
    <div className="bag-actions"><div className="stepper"><button aria-label="Decrease quantity" onClick={()=>updateQty(i.key,-1)}>−</button><b aria-live="polite">{i.qty}</b><button aria-label="Increase quantity" onClick={()=>updateQty(i.key,1)}>+</button></div>
    <button className="link" onClick={()=>remove(i)}>Remove</button>
    <button className="link" onClick={()=>{if(!wishlist.includes(i.id))toggleWish(i.id);notify('Moved to wishlist ♡');}}>Move to wishlist</button></div></div>
  </article>)}
  <button className="ghost" onClick={()=>setScreen('listing')}>← Continue shopping</button></section>
  <PriceBox cta="Proceed to Checkout →" onCta={()=>setScreen('checkout')}/></div></main>;
}
