import { useMemo, useState } from 'react';
import { useStore } from '../state/StoreContext.jsx';
import { inr } from '../utils/money.js';
import PriceBox from './PriceBox.jsx';
const banks=['HDFC Bank','SBI','ICICI Bank','Axis Bank','Kotak Mahindra','Punjab National Bank','Bank of Baroda','Yes Bank'];
function cardBrand(n){const d=n.replace(/\D/g,'');if(/^4/.test(d))return'Visa';if(/^(5[1-5]|2[2-7])/.test(d))return'Mastercard';if(/^(60|65|81|82|508)/.test(d))return'RuPay';return d?'Card':'';}
export default function Checkout(){
  const {totals:t,bag,setScreen,setOrder}=useStore();
  const [address,setAddress]=useState({name:'Devesh Kumar',line:'1240, LIG Colony, Mahada',city:'Nagpur',pin:'440023',phone:'7219110539'});
  const [editing,setEditing]=useState(false);const [slot,setSlot]=useState('Tomorrow · 10 AM – 1 PM');
  const [method,setMethod]=useState(()=>localStorage.getItem('voidmart-method')||'upi');
  const [upiApp,setUpiApp]=useState('Google Pay');const [upiId,setUpiId]=useState('');
  const [card,setCard]=useState({num:'',exp:'',cvv:'',name:''});const [bank,setBank]=useState('');
  const [processing,setProcessing]=useState(false);const [failed,setFailed]=useState(false);
  const upiValid=/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim());
  const cardDigits=card.num.replace(/\D/g,'');
  const expValid=/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.exp);
  const cardValid=cardDigits.length>=15&&cardDigits.length<=16&&expValid&&/^\d{3}$/.test(card.cvv)&&card.name.trim().length>=3;
  const valid=useMemo(()=> method==='upi'?upiValid:method==='card'?cardValid:method==='netbanking'?!!bank:method==='cod'?t.payable<5000:false,[method,upiValid,cardValid,bank,t.payable]);
  if(!bag.length) return <main className="empty page"><h1>Nothing to checkout</h1><button className="primary" onClick={()=>setScreen('listing')}>Shop now</button></main>;
  const pay=()=>{ if(!valid||processing)return; setProcessing(true);setFailed(false);localStorage.setItem('voidmart-method',method);
    setTimeout(()=>{ setProcessing(false);
      if(method==='upi'&&upiId.trim().toLowerCase()==='fail@upi'){setFailed(true);return;}
      const label=method==='upi'?`UPI · ${upiApp} (${upiId})`:method==='card'?`${cardBrand(card.num)} card •••• ${cardDigits.slice(-4)}`:method==='netbanking'?`Net Banking · ${bank}`:'Cash on Delivery';
      setOrder({id:'VM'+Date.now().toString().slice(-8),amount:t.payable,method:label,when:new Date(),items:[...bag],slot,address});
      setScreen('success');
    },1600); };
  const fmtCard=v=>v.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim();
  const fmtExp=v=>{const d=v.replace(/\D/g,'').slice(0,4);return d.length>2?d.slice(0,2)+'/'+d.slice(2):d;};
  return <main className="page"><p className="section-eyebrow">04 — Almost yours</p><h1 className="page-title">Checkout</h1><p className="sub">Calm, secure &amp; mocked — no real money moves.</p>
  <div className="two-col"><section>
    <div className="panel reveal"><div className="panel-head"><h2>📍 Delivery address</h2><button className="link" onClick={()=>setEditing(!editing)}>{editing?'Save':'Change / Add new'}</button></div>
    {!editing?<p><b>{address.name}</b><br/>{address.line}, {address.city} – {address.pin}<br/>📞 {address.phone}</p>
    :<div className="form-grid">{[['name','Full name'],['line','Address line'],['city','City'],['pin','PIN code'],['phone','Phone']].map(([k,label])=><label key={k}>{label}<input value={address[k]} onChange={e=>setAddress({...address,[k]:e.target.value})}/></label>)}</div>}
    <label className="slot">Delivery slot <select value={slot} onChange={e=>setSlot(e.target.value)}><option>Today · 4 PM – 7 PM</option><option>Tomorrow · 10 AM – 1 PM</option><option>Tomorrow · 4 PM – 7 PM</option></select></label></div>

    <div className="panel reveal"><h2>💳 Payment method</h2>
    {[['upi','UPI','Instant · Google Pay, PhonePe, Paytm'],['card','Card','Visa, Mastercard, RuPay'],['netbanking','Net Banking','All major banks'],['cod','Cash on Delivery',t.payable<5000?'Pay when it arrives':'Only for orders under ₹5,000']].map(([id,label,sub])=>
      <label key={id} className={`method ${method===id?'selected':''} ${id==='cod'&&t.payable>=5000?'disabled':''}`}>
        <input type="radio" name="pay" checked={method===id} disabled={id==='cod'&&t.payable>=5000} onChange={()=>setMethod(id)}/><span><b>{label}</b><small>{sub}</small></span></label>)}
    {method==='upi'&&<div className="pay-body"><div className="chips">{['Google Pay','PhonePe','Paytm'].map(a=><button key={a} className={upiApp===a?'chip active':'chip'} onClick={()=>setUpiApp(a)}>{a}</button>)}</div>
      <label>UPI ID<input placeholder="yourname@okhdfc" value={upiId} onChange={e=>setUpiId(e.target.value)} aria-invalid={upiId&&!upiValid}/></label>
      {upiId&&!upiValid&&<p className="error" role="alert">Enter a valid UPI ID like name@bank</p>}
      <p className="hint">Try <code>fail@upi</code> to see the failure + retry path.</p></div>}
    {method==='card'&&<div className="pay-body form-grid">
      <label className="wide">Card number {cardBrand(card.num)&&<span className="brand-chip">{cardBrand(card.num)}</span>}<input inputMode="numeric" placeholder="1234 5678 9012 3456" value={card.num} onChange={e=>setCard({...card,num:fmtCard(e.target.value)})}/></label>
      <label>Expiry MM/YY<input placeholder="12/28" value={card.exp} onChange={e=>setCard({...card,exp:fmtExp(e.target.value)})}/></label>
      <label>CVV<input inputMode="numeric" type="password" placeholder="•••" maxLength="3" value={card.cvv} onChange={e=>setCard({...card,cvv:e.target.value.replace(/\D/g,'')})}/></label>
      <label className="wide">Name on card<input placeholder="DEVESH KUMAR" value={card.name} onChange={e=>setCard({...card,name:e.target.value})}/></label>
      <p className="hint wide">Saved card: Visa •••• 4242 (mocked). Never enter a real card here.</p></div>}
    {method==='netbanking'&&<div className="pay-body"><div className="chips">{banks.slice(0,4).map(b=><button key={b} className={bank===b?'chip active':'chip'} onClick={()=>setBank(b)}>{b}</button>)}</div>
      <label>All banks<select value={bank} onChange={e=>setBank(e.target.value)}><option value="">Select your bank</option>{banks.map(b=><option key={b}>{b}</option>)}</select></label></div>}
    {method==='cod'&&<p className="pay-body">Keep {inr(t.payable)} ready. UPI &amp; cash accepted at delivery.</p>}
    {failed&&<div className="fail" role="alert"><b>Payment failed.</b> Your bank declined this UPI request. No money was deducted. <button className="primary" onClick={pay}>Retry payment</button></div>}
    </div>
  </section>
  <div className="sticky"><PriceBox/>
    <button data-magnetic="0.15" className="primary big pay-btn magnetic" disabled={!valid||processing} onClick={pay}>{processing?'Processing payment…':`Pay ${inr(t.payable)}`}</button>
    {!valid&&<p className="hint center">Complete the payment details to enable Pay.</p>}
  </div></div></main>;
}
