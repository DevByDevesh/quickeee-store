import { useStore } from '../state/StoreContext.jsx';

export default function Header() {
  const { count, setScreen, wishlist } = useStore();
  const onSearch = e => {
    setScreen('listing');
    window.dispatchEvent(new CustomEvent('void-search', { detail: e.target.value }));
  };
  const focusSearch = () => {
    setScreen('listing');
    setTimeout(() => document.querySelector('.toolbar .search input')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  };
  return <header className="header header-v4">
    <button className="logo" onClick={() => setScreen('listing')} aria-label="VOID MART home">
      VOID<span>MART</span><i>✦</i>
    </button>
    <label className="head-search">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2"/><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>
      <input aria-label="Search products" placeholder="Search sneakers, hoodies, tech…" onChange={onSearch} onFocus={focusSearch} />
    </label>
    <div className="head-actions">
      <span className="wish-count" aria-label={`${wishlist.length} wishlist items`}>
        <span aria-hidden="true">{wishlist.length ? '♥' : '♡'}</span> {wishlist.length}
      </span>
      <button className="bag-btn magnetic" data-magnetic="0.25" onClick={() => setScreen('bag')} aria-label={`Open bag, ${count} items`}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 8h15l-1.5 9h-12L6 8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M6 8 5 3H2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="9" cy="20" r="1.6" fill="currentColor"/><circle cx="18" cy="20" r="1.6" fill="currentColor"/></svg>
        BAG <b key={count} className="bag-count">{count}</b>
      </button>
    </div>
  </header>;
}
