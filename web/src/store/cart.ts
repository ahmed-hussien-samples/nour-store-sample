import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CartItem = { id: string; slug: string; name_en: string; name_ar: string; price: number; image: string; qty: number; stock: number };
type CartState = {
  items: CartItem[];
  coupon: { code: string; discount: number } | null;
  add: (p: Omit<CartItem, 'qty'>, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  setCoupon: (c: CartState['coupon']) => void;
  clear: () => void;
};
export const useCart = create<CartState>()(persist((set) => ({
  items: [], coupon: null,
  add: (p, qty = 1) => set((s) => {
    const ex = s.items.find(i => i.id === p.id);
    if (ex) return { items: s.items.map(i => i.id === p.id ? { ...i, qty: Math.min(i.qty + qty, i.stock) } : i) };
    return { items: [...s.items, { ...p, qty: Math.min(qty, p.stock) }] };
  }),
  remove: (id) => set((s) => ({ items: s.items.filter(i => i.id !== id) })),
  setQty: (id, qty) => set((s) => ({ items: qty <= 0 ? s.items.filter(i => i.id !== id) : s.items.map(i => i.id === id ? { ...i, qty: Math.min(qty, i.stock) } : i) })),
  setCoupon: (coupon) => set({ coupon }),
  clear: () => set({ items: [], coupon: null }),
}), { name: 'nour-cart' }));
export const cartCount = (items: CartItem[]) => items.reduce((a, i) => a + i.qty, 0);
export const cartSubtotal = (items: CartItem[]) => Math.round(items.reduce((a, i) => a + i.price * i.qty, 0) * 100) / 100;
