import { useStore } from '../state/StoreContext.jsx';
import { inr } from '../utils/money.js';
export default function Success(){
  const {order,setScreen,clearBag}=useStore();
  if(!order) return <main className="empty page"><h1>No order yet</h1><button className="primary" onClick={()=>setScreen('listing')}>Start shopping</button></main>;
  const eta=new Date(order.when);eta.setDate(eta.getDate()+3);
  const receipt=()=>{const text=`VOID MART Receipt\nOrder ${order.id}\nAmount ${inr(order.amount)}\nPaid via ${order.method}\n${order.when.toLocaleString('en-IN')}\n`+order.items.map(i=>`${i.name} (${i.variant}) x${i.qty} — ${inr(i.price*i.qty)}`).join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=`receipt-${order.id}.txt`;a.click();};
  return <main className="page success"><div className="confetti" aria-hidden="true">{Array.from({length:26}).map((_,i)=><i key={i} style={{"--x":(i*37%100)+"%","--d":(i%9)*0.12+"s","--r":(i*47%360)+"deg"}}/>)}</div><div className="burst" aria-hidden="true">✦ ✧ ✦</div><div className="check" aria-hidden="true">✓</div>
  <p className="section-eyebrow center-eyebrow">05 — Confirmed</p><h1>Order <em>placed!</em></h1><p className="sub">Your gear is being packed for launch 🚀</p>
  <section className="panel receipt"><div><span>Order ID</span><b>{order.id}</b></div><div><span>Amount paid</span><b>{inr(order.amount)}</b></div>
  <div><span>Payment method</span><b>{order.method}</b></div><div><span>Date &amp; time</span><b>{order.when.toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}</b></div>
  <div><span>Delivery slot</span><b>{order.slot}</b></div><div><span>Estimated delivery</span><b>{eta.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</b></div></section>
  <section className="panel"><h2>Items</h2>{order.items.map(i=><div key={i.key} className="receipt-item"><img src={i.image} alt=""/><span>{i.name}<small>{i.variant} · Qty {i.qty}</small></span><b>{inr(i.price*i.qty)}</b></div>)}</section>
  <div className="success-actions"><button className="ghost" onClick={receipt}>⬇ Download receipt</button>
  <button className="primary big" onClick={()=>{clearBag();setScreen('listing');}}>Continue Shopping →</button></div></main>;
}
