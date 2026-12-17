export const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
export const discountPct = p => Math.round((1 - p.price / p.mrp) * 100);
export function couponDiscount(coupon, subtotal) {
  if (!coupon || subtotal < coupon.minOrder) return 0;
  if (coupon.type === 'flat') return Math.min(coupon.value, subtotal);
  return Math.min(Math.floor(subtotal * coupon.value / 100), coupon.maxDiscount || Infinity);
}
export function totals(bag, coupon) {
  const mrpTotal = bag.reduce((s, i) => s + i.mrp * i.qty, 0);
  const subtotal = bag.reduce((s, i) => s + i.price * i.qty, 0);
  const cDisc = couponDiscount(coupon, subtotal);
  const delivery = bag.length === 0 || subtotal - cDisc >= 999 ? 0 : 49;
  return { mrpTotal, subtotal, productDiscount: mrpTotal - subtotal, couponDiscount: cDisc, delivery, payable: subtotal - cDisc + delivery, savings: (mrpTotal - subtotal) + cDisc };
}
