import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';
import { money } from '@/lib/money';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Track() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const [num, setNum] = useState(''); const [email, setEmail] = useState('');
  const [o, setO] = useState<any>(null); const [err, setErr] = useState('');
  const lookup = async (e: any) => {
    e.preventDefault(); setErr(''); setO(null);
    try { setO(await api.order(num.trim(), email.trim())); }
    catch { setErr(t('track.not_found')); }
  };
  return (
    <div className="max-w-xl mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">{t('track.title')}</h1>
        <p className="text-muted-foreground text-sm">{t('track.desc')}</p>
      </div>
      <Card className="p-5">
        <form onSubmit={lookup} className="space-y-4">
          <div className="space-y-1.5"><Label>{t('track.order_number')}</Label><Input required dir="ltr" placeholder="NR-2026-1001" value={num} onChange={e => setNum(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>{t('checkout.email')}</Label><Input required type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
          <Button type="submit" className="w-full">{t('track.lookup')}</Button>
          {err && <p className="text-sm text-destructive">{err}</p>}
        </form>
      </Card>
      {o && (
        <Card className="p-5 space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold" dir="ltr">{o.number}</span>
            <Badge>{t('status.' + o.status)}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">{t('track.placed')}: {new Date(o.created_at + 'Z').toLocaleDateString(i18n.language === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'medium' })}</p>
          <div className="text-sm border-t pt-3 space-y-1.5">
            {o.items.map((i: any) => <div key={i.id} className="flex justify-between"><span>{i[`name_${lang}`]} × {i.qty}</span><span>{money(i.price * i.qty)}</span></div>)}
            <div className="flex justify-between font-bold border-t pt-2"><span>{t('cart.total')}</span><span>{money(o.total)}</span></div>
          </div>
        </Card>
      )}
    </div>
  );
}
