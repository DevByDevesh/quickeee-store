import { useStore } from '../state/StoreContext.jsx';
import { inr } from '../utils/money.js';
export default function PriceBox({cta,onCta,ctaDisabled}){
  const {totals:t,coupon,setCouponCode,setScreen,bag}=useStore();
  if(!bag.length) return null;
  return <aside className="pricebox" aria-label="Price breakdown">
    <h3>Price breakdown</h3><p className="pricebox-sub">Taxes included · No hidden charges</p>
    <div><span>Total MRP</span><b>{inr(t.mrpTotal)}</b></div>
    <div className="green"><span>Product discount</span><b>− {inr(t.productDiscount)}</b></div>
    {coupon && <div className="green"><span>Coupon · {coupon.code} <button className="link" onClick={()=>setCouponCode(null)}>Remove</button></span><b>− {inr(t.couponDiscount)}</b></div>}
    <div><span>Delivery fee</span><b>{t.delivery===0?'FREE':inr(t.delivery)}</b></div>
    {t.delivery>0 && <p className="free-note">Add {inr(999-(t.subtotal-t.couponDiscount))} more for FREE delivery</p>}
    {!coupon && <button className="coupon-link" onClick={()=>setScreen('coupons')}>🎟 View coupons &amp; save more →</button>}
    <hr/>
    <div className="payable"><span>Amount payable</span><b>{inr(t.payable)}</b></div>
    <p className="saving">You&apos;re saving {inr(t.savings)} on this order 🎉</p>
    {cta && <button className="primary big" disabled={ctaDisabled} onClick={onCta}>{cta}</button>}
    <p className="secure">🔒 Secure checkout · Easy 7-day returns</p>
  </aside>;
}
