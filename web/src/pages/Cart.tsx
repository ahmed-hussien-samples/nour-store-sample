import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart, cartSubtotal } from '@/store/cart';
import { api } from '@/lib/api';
import { money } from '@/lib/money';
import { store } from '@/config/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function CartPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const { items, setQty, remove, coupon, setCoupon } = useCart();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const nav = useNavigate();
  const subtotal = cartSubtotal(items);
  const discount = coupon?.discount || 0;
  const shipping = items.length === 0 ? 0 : (subtotal - discount >= store.shipping.freeOver ? 0 : store.shipping.cost);
  const total = Math.max(0, subtotal - discount + shipping);

  const apply = async () => {
    if (!code.trim()) return;
    try {
      const r = await api.validateCoupon(code, subtotal);
      if (r.valid) { setCoupon({ code: r.code, discount: r.discount }); setMsg({ ok: true, text: t('cart.coupon_applied') }); }
      else setMsg({ ok: false, text: r.reason === 'min_subtotal' ? t('cart.coupon_min', { min: r.min_subtotal }) : t('cart.coupon_invalid') });
    } catch { setMsg({ ok: false, text: t('cart.coupon_invalid') }); }
  };

  if (items.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
      <h1 className="text-2xl font-bold">{t('cart.title')}</h1>
      <p className="text-muted-foreground">{t('cart.empty')}</p>
      <Button render={<Link to="/shop" />}>{t('cart.empty_cta')}</Button>
    </div>
  );
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">{t('cart.title')}</h1>
      <div className="grid lg:grid-cols-[1fr_340px] gap-8 items-start">
        <div className="space-y-3">
          {items.map(i => (
            <Card key={i.id} className="p-3 flex gap-3 items-center">
              <img src={i.image} alt="" className="h-20 w-20 rounded-lg object-cover border" />
              <div className="flex-1 min-w-0">
                <Link to={'/product/' + i.slug} className="font-medium line-clamp-1 hover:text-primary">{i[`name_${lang}`]}</Link>
                <div className="text-sm text-muted-foreground">{money(i.price)}</div>
              </div>
              <div className="flex items-center border rounded-md">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQty(i.id, i.qty - 1)}><Minus className="h-3.5 w-3.5" /></Button>
                <span className="w-8 text-center text-sm font-medium">{i.qty}</span>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQty(i.id, i.qty + 1)}><Plus className="h-3.5 w-3.5" /></Button>
              </div>
              <div className="w-20 text-end font-semibold hidden sm:block">{money(i.price * i.qty)}</div>
              <Button variant="ghost" size="icon" onClick={() => remove(i.id)} aria-label={t('cart.remove')}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </Card>
          ))}
        </div>
        <Card className="p-5 space-y-4 sticky top-24">
          <div className="flex gap-2">
            <Input placeholder={t('cart.coupon')} value={code} onChange={e => setCode(e.target.value.toUpperCase())} />
            <Button variant="outline" onClick={apply}>{t('cart.apply')}</Button>
          </div>
          {msg && <p className={`text-sm ${msg.ok ? 'text-primary' : 'text-destructive'}`}>{msg.text}</p>}
          {coupon && <p className="text-sm flex justify-between"><span>{coupon.code}</span><button className="text-destructive" onClick={() => setCoupon(null)}>{t('cart.remove')}</button></p>}
          <div className="border-t pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">{t('cart.subtotal')}</span><span>{money(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-primary"><span>{t('cart.discount')}</span><span>-{money(discount)}</span></div>}
            <div className="flex justify-between"><span className="text-muted-foreground">{t('cart.shipping')}</span><span>{shipping === 0 ? t('cart.free') : money(shipping)}</span></div>
            {shipping > 0 && <p className="text-xs text-muted-foreground">{t('cart.free_ship_hint')}</p>}
            <div className="flex justify-between font-bold text-lg border-t pt-3"><span>{t('cart.total')}</span><span>{money(total)}</span></div>
          </div>
          <Button className="w-full" size="lg" onClick={() => nav('/checkout')}>{t('cart.checkout')}</Button>
        </Card>
      </div>
    </div>
  );
}
