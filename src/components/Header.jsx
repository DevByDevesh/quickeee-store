import { useStore } from '../state/StoreContext.jsx';
const steps = [['listing','Shop'],['bag','Bag'],['coupons','Coupons'],['checkout','Checkout'],['success','Success']];
export default function Header(){
  const {count,setScreen,screen,wishlist}=useStore();
  return <header className="header">
    <button className="logo" onClick={()=>setScreen('listing')} aria-label="VOID MART home">VOID<span>MART</span><i>✦</i></button>
    <nav className="steps" aria-label="Checkout progress">{steps.map(([id,label],i)=><button key={id} className={screen===id?'active':''} onClick={()=>id!=='success'&&setScreen(id)}><b>{i+1}</b>{label}</button>)}</nav>
    <div className="head-actions">
      <span className="wish-count" aria-label={`${wishlist.length} wishlist items`}>♡ {wishlist.length}</span>
      <button className="bag-btn" onClick={()=>setScreen('bag')} aria-label={`Open bag, ${count} items`}>BAG <b>{count}</b></button>
    </div>
  </header>;
}
