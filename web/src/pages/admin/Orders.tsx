import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';
import { money } from '@/lib/money';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'payment_failed'];
export default function Orders() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const [orders, setOrders] = useState<any[]>([]);
  const load = () => api.adminOrders().then(setOrders);
  useEffect(() => { load(); }, []);
  const setStatus = async (id: string, status: string) => { await api.adminSetOrderStatus(id, status); load(); };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('admin.orders')}</h1>
      <Card className="p-2">
        <Accordion type="single" collapsible>
          {orders.map(o => (
            <AccordionItem key={o.id} value={o.id} className="px-3">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm w-full pe-2">
                  <span className="font-semibold" dir="ltr">{o.number}</span>
                  <span className="text-muted-foreground">{o.customer_name}</span>
                  <span className="font-medium">{money(o.total)}</span>
                  <Badge variant="secondary" className="ms-auto">{t('status.' + o.status)}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid sm:grid-cols-2 gap-4 text-sm pb-2">
                  <div className="space-y-1 text-muted-foreground">
                    <p>{o.email}{o.phone ? ' · ' + o.phone : ''}</p>
                    <p>{o.address}, {o.city}</p>
                    <p>{t('track.placed')}: {o.created_at}</p>
                    {o.coupon_code && <p>{t('cart.coupon')}: {o.coupon_code}</p>}
                    <p>{t('checkout.payment')}: {o.payment_method} ({o.payment_status}) ···· {o.card_last4}</p>
                  </div>
                  <div className="space-y-1">
                    {o.items.map((i: any) => <div key={i.id} className="flex justify-between"><span>{i[`name_${lang}`]} × {i.qty}</span><span>{money(i.price * i.qty)}</span></div>)}
                    <div className="flex justify-between text-muted-foreground border-t pt-1"><span>{t('cart.shipping')}</span><span>{o.shipping === 0 ? t('cart.free') : money(o.shipping)}</span></div>
                    <div className="flex justify-between font-bold"><span>{t('cart.total')}</span><span>{money(o.total)}</span></div>
                  </div>
                </div>
                <div className="flex items-center gap-2 pb-2">
                  <span className="text-sm text-muted-foreground">{t('admin.change_status')}:</span>
                  <Select value={o.status} onValueChange={v => setStatus(o.id, v)}>
                    <SelectTrigger className="w-44 h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>{statuses.map(s => <SelectItem key={s} value={s}>{t('status.' + s)}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Card>
    </div>
  );
}
