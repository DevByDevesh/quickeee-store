import { useEffect } from 'react';
import { initFx } from './fx/fx.js';
import { StoreProvider, useStore } from './state/StoreContext.jsx';
import Header from './components/Header.jsx';
import Listing from './components/Listing.jsx';
import Bag from './components/Bag.jsx';
import Coupons from './components/Coupons.jsx';
import Checkout from './components/Checkout.jsx';
import Success from './components/Success.jsx';

const MARQUEE = ['FREE DELIVERY ABOVE ₹999', 'NEW DROP LIVE', 'UP TO 48% OFF', 'EASY 7-DAY RETURNS', 'COD AVAILABLE', 'UPI · CARDS · NET BANKING'];

function Screens() {
  const { screen, toast } = useStore();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [screen]);
  useEffect(() => initFx(), []);
  return <>
    <div className="aurora" aria-hidden="true"><i className="a1"/><i className="a2"/><i className="a3"/></div>
    <div className="cursor-glow" aria-hidden="true" />
    <div className="scroll-progress" aria-hidden="true" />
    <div className="announce" aria-hidden="true">
      <div className="announce-track">
        {[0, 1].map(n => <span key={n}>{MARQUEE.map(t => <i key={t}>{t}<b>✦</b></i>)}</span>)}
      </div>
    </div>
    <Header />
    <div key={screen} className="screen-enter">
      {screen === 'listing' && <Listing />}
      {screen === 'bag' && <Bag />}
      {screen === 'coupons' && <Coupons />}
      {screen === 'checkout' && <Checkout />}
      {screen === 'success' && <Success />}
    </div>
    {toast && <div className="toast" role="status"><span className="toast-dot" />{toast}</div>}
    <footer>Made with ❤️ by Dipanshu Zalke</footer>
  </>;
}

export default function App() {
  return <StoreProvider><Screens /></StoreProvider>;
}
