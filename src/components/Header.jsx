import { useStore } from '../state/StoreContext.jsx';
import { Roll } from './Listing.jsx';

const steps = [['listing', 'Shop'], ['bag', 'Bag'], ['coupons', 'Coupons'], ['checkout', 'Checkout'], ['success', 'Success']];

export default function Header() {
  const { count, setScreen, screen, wishlist } = useStore();
  const activeIdx = steps.findIndex(([id]) => id === screen);
  return <header className="header">
    <button className="logo" onClick={() => setScreen('listing')} aria-label="VOID MART home">
      VOID<span>MART</span><i>✦</i>
    </button>
    <nav className="steps" aria-label="Checkout progress">
      {steps.map(([id, label], i) => (
        <button key={id} className={`${screen === id ? 'active' : ''} ${i < activeIdx ? 'done' : ''}`}
          aria-current={screen === id ? 'step' : undefined}
          onClick={() => id !== 'success' && setScreen(id)}>
          <b>{i < activeIdx ? '✓' : i + 1}</b><span className="sr-only">{label}</span><Roll text={label} />
        </button>
      ))}
    </nav>
    <div className="head-actions">
      <span className="wish-count" aria-label={`${wishlist.length} wishlist items`}>
        <span aria-hidden="true">{wishlist.length ? '♥' : '♡'}</span> {wishlist.length}
      </span>
      <button className="bag-btn magnetic" data-magnetic="0.25" onClick={() => setScreen('bag')} aria-label={`Open bag, ${count} items`}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 8h15l-1.5 9h-12L6 8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M6 8 5 3H2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="9" cy="20" r="1.6" fill="currentColor"/><circle cx="18" cy="20" r="1.6" fill="currentColor"/></svg>
        BAG <b key={count} className="bag-count">{count}</b>
      </button>
    </div>
    <div className="mobile-progress" aria-hidden="true">
      {steps.map(([id], i) => <span key={id} className={i <= activeIdx ? 'on' : ''} />)}
    </div>
  </header>;
}
