import { StoreProvider, useStore } from './state/StoreContext.jsx';
import Header from './components/Header.jsx';
import Listing from './components/Listing.jsx';
import Bag from './components/Bag.jsx';
import Coupons from './components/Coupons.jsx';
import Checkout from './components/Checkout.jsx';
import Success from './components/Success.jsx';
function Screens(){
  const {screen,toast}=useStore();
  return <><Header/>
    {screen==='listing'&&<Listing/>}{screen==='bag'&&<Bag/>}{screen==='coupons'&&<Coupons/>}
    {screen==='checkout'&&<Checkout/>}{screen==='success'&&<Success/>}
    {toast&&<div className="toast" role="status">{toast}</div>}
    <footer>Made with ❤️ by Dipanshu Zalke</footer></>;
}
export default function App(){return <StoreProvider><Screens/></StoreProvider>;}
