import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FlaskConical, ShieldCheck } from 'lucide-react';
import { useCart, cartSubtotal } from '@/store/cart';
import { api } from '@/lib/api';
import { money } from '@/lib/money';
import { store } from '@/config/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Checkout() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const { items, coupon, clear } = useCart();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', phone: '', address: '', city: '', notes: '', card: '', expiry: '', cvc: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const subtotal = cartSubtotal(items);
  const discount = coupon?.discount || 0;
  const shipping = items.length === 0 ? 0 : (subtotal - discount >= store.shipping.freeOver ? 0 : store.shipping.cost);
  const total = Math.max(0, subtotal - discount + shipping);
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  if (items.length === 0) return <div className="max-w-2xl mx-auto px-4 py-24 text-center"><p className="text-muted-foreground mb-4">{t('cart.empty')}</p><Button render={<Link to="/shop" />}>{t('cart.empty_cta')}</Button></div>;

  const submit = async (e: any) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      const r = await api.createOrder({
        customer: { name: f.name, email: f.email, phone: f.phone, address: f.address, city: f.city, notes: f.notes },
        items: items.map(i => ({ product_id: i.id, qty: i.qty })),
        coupon: coupon?.code,
        payment: { method: 'test_card', card_number: f.card, expiry: f.expiry, cvc: f.cvc },
      });
      clear();
      nav('/confirm/' + r.id, { state: { number: r.number, name: f.name } });
    } catch (e: any) {
      if (e.status === 402) setErr(t('checkout.declined'));
      else setErr(e.data?.hint || t('common.error'));
    } finally { setBusy(false); }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">{t('checkout.title')}</h1>
      <form onSubmit={submit} className="grid lg:grid-cols-[1fr_340px] gap-8 items-start">
        <div className="space-y-8">
          <Card className="p-5 space-y-4">
            <h2 className="font-semibold">{t('checkout.contact')}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label>{t('checkout.name')} *</Label><Input required value={f.name} onChange={up('name')} /></div>
              <div className="space-y-1.5"><Label>{t('checkout.email')} *</Label><Input required type="email" value={f.email} onChange={up('email')} /></div>
              <div className="space-y-1.5"><Label>{t('checkout.phone')}</Label><Input value={f.phone} onChange={up('phone')} /></div>
              <div className="space-y-1.5"><Label>{t('checkout.city')} *</Label><Input required value={f.city} onChange={up('city')} /></div>
              <div className="space-y-1.5 sm:col-span-2"><Label>{t('checkout.address')} *</Label><Input required value={f.address} onChange={up('address')} /></div>
              <div className="space-y-1.5 sm:col-span-2"><Label>{t('checkout.notes')}</Label><Textarea rows={2} value={f.notes} onChange={up('notes')} /></div>
            </div>
          </Card>
          <Card className="p-5 space-y-4 border-primary/40">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold flex items-center gap-2"><ShieldCheck className="h-5 w-5" />{t('checkout.payment')}</h2>
              <Badge variant="secondary" className="gap-1"><FlaskConical className="h-3.5 w-3.5" />{t('checkout.test_mode')}</Badge>
            </div>
            <p className="text-xs text-muted-foreground bg-muted rounded-md p-3">{t('checkout.test_hint')}</p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2"><Label>{t('checkout.card_number')} *</Label><Input required inputMode="numeric" placeholder="4242 4242 4242 4242" value={f.card} onChange={up('card')} /></div>
              <div className="space-y-1.5"><Label>{t('checkout.expiry')} *</Label><Input required placeholder="12/28" value={f.expiry} onChange={up('expiry')} /></div>
              <div className="space-y-1.5"><Label>{t('checkout.cvc')} *</Label><Input required inputMode="numeric" placeholder="123" maxLength={4} value={f.cvc} onChange={up('cvc')} /></div>
            </div>
            {err && <p className="text-sm text-destructive">{err}</p>}
          </Card>
        </div>
        <Card className="p-5 space-y-4 sticky top-24">
          <h2 className="font-semibold">{t('checkout.summary')}</h2>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {items.map(i => (
              <div key={i.id} className="flex gap-3 items-center text-sm">
                <img src={i.image} className="h-10 w-10 rounded object-cover border" alt="" />
                <span className="flex-1 line-clamp-1">{i[`name_${lang}`]} × {i.qty}</span>
                <span className="font-medium">{money(i.price * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">{t('cart.subtotal')}</span><span>{money(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-primary"><span>{t('cart.discount')} ({coupon?.code})</span><span>-{money(discount)}</span></div>}
            <div className="flex justify-between"><span className="text-muted-foreground">{t('cart.shipping')}</span><span>{shipping === 0 ? t('cart.free') : money(shipping)}</span></div>
            <div className="flex justify-between font-bold text-lg border-t pt-3"><span>{t('cart.total')}</span><span>{money(total)}</span></div>
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={busy}>{busy ? t('checkout.placing') : t('checkout.place_order')}</Button>
        </Card>
      </form>
    </div>
  );
}
