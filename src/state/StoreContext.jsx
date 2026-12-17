import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import coupons from '../data/coupons.json';
import { totals } from '../utils/money.js';
const Ctx = createContext(null);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export function StoreProvider({ children }) {
  const [screen, setScreen] = useState('listing');
  const [bag, setBag] = useState(() => load('voidmart-bag', []));
  const [wishlist, setWishlist] = useState(() => load('voidmart-wishlist', []));
  const [couponCode, setCouponCode] = useState(() => load('voidmart-coupon', null));
  const [order, setOrder] = useState(null);
  const [toast, setToast] = useState('');
  useEffect(() => localStorage.setItem('voidmart-bag', JSON.stringify(bag)), [bag]);
  useEffect(() => localStorage.setItem('voidmart-wishlist', JSON.stringify(wishlist)), [wishlist]);
  useEffect(() => localStorage.setItem('voidmart-coupon', JSON.stringify(couponCode)), [couponCode]);
  const coupon = coupons.find(c => c.code === couponCode) || null;
  const t = useMemo(() => totals(bag, coupon), [bag, coupon]);
  const count = bag.reduce((s, i) => s + i.qty, 0);
  const notify = m => { setToast(m); setTimeout(() => setToast(''), 2600); };
  const addToBag = (p, variant) => {
    setBag(prev => {
      const key = p.id + '|' + variant;
      const ex = prev.find(i => i.key === key);
      if (ex) return prev.map(i => i.key === key ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { key, id: p.id, brand: p.brand, name: p.name, image: p.image, price: p.price, mrp: p.mrp, variant, variants: p.variants, qty: 1 }];
    });
    notify(`Added to bag · ${p.name} (${variant})`);
  };
  const updateQty = (key, delta) => setBag(prev => prev.map(i => i.key === key ? { ...i, qty: Math.max(1, Math.min(10, i.qty + delta)) } : i));
  const removeItem = key => setBag(prev => prev.filter(i => i.key !== key));
  const changeVariant = (key, variant) => setBag(prev => prev.map(i => i.key === key ? { ...i, key: i.id + '|' + variant, variant } : i));
  const toggleWish = id => setWishlist(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const clearBag = () => { setBag([]); setCouponCode(null); };
  return <Ctx.Provider value={{ screen, setScreen, bag, wishlist, coupon, couponCode, setCouponCode, order, setOrder, toast, notify, addToBag, updateQty, removeItem, changeVariant, toggleWish, clearBag, totals: t, count }}>{children}</Ctx.Provider>;
}
export const useStore = () => useContext(Ctx);
