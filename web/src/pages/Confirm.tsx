import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api';
import { money } from '@/lib/money';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Confirm() {
  const { id } = useParams();
  const { state } = useLocation() as any;
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const [o, setO] = useState<any>(null);
  useEffect(() => { api.order(id!).then(setO).catch(() => {}); }, [id]);
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
      <CheckCircle2 className="h-16 w-16 mx-auto text-primary" />
      <h1 className="text-3xl font-bold">{t('confirm.title')}</h1>
      <p className="text-muted-foreground">{t('confirm.thanks', { name: state?.name || '' })}</p>
      {o && (
        <Card className="p-5 text-start space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold">{t('confirm.number')}: <span dir="ltr">{o.number}</span></span>
            <Badge>{t('status.' + o.status)}</Badge>
          </div>
          <div className="text-sm space-y-1.5 border-t pt-3">
            {o.items.map((i: any) => <div key={i.id} className="flex justify-between"><span>{i[`name_${lang}`]} × {i.qty}</span><span>{money(i.price * i.qty)}</span></div>)}
            <div className="flex justify-between font-bold border-t pt-2"><span>{t('cart.total')}</span><span>{money(o.total)}</span></div>
          </div>
        </Card>
      )}
      <div className="flex justify-center gap-3">
        <Button render={<Link to="/track" />} variant="outline">{t('confirm.track_cta')}</Button>
        <Button render={<Link to="/shop" />}>{t('confirm.continue')}</Button>
      </div>
    </div>
  );
}
