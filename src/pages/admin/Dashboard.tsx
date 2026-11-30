import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';
import { money } from '@/lib/money';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const [s, setS] = useState<any>(null);
  useEffect(() => { api.adminStats().then(setS).catch(() => {}); }, []);
  if (!s) return <p className="text-muted-foreground">{t('common.loading')}</p>;
  const cards = [
    { label: t('admin.revenue'), value: money(s.revenue) },
    { label: t('admin.total_orders'), value: s.orders },
    { label: t('admin.total_products'), value: s.products },
    { label: t('admin.low_stock'), value: s.low_stock },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('admin.dashboard')}</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c => <Card key={c.label} className="p-4"><p className="text-sm text-muted-foreground">{c.label}</p><p className="text-2xl font-bold mt-1">{c.value}</p></Card>)}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-4">
          <h3 className="font-semibold mb-3">{t('admin.recent')}</h3>
          <div className="space-y-2 text-sm">
            {s.recent.map((o: any) => (
              <div key={o.number} className="flex justify-between items-center gap-2">
                <span dir="ltr">{o.number}</span><span className="flex-1 truncate text-muted-foreground">{o.customer_name}</span>
                <Badge variant="secondary">{t('status.' + o.status)}</Badge><span className="font-medium">{money(o.total)}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-4">
          <h3 className="font-semibold mb-3">{t('admin.top')}</h3>
          <div className="space-y-2 text-sm">
            {s.top.map((p: any, i: number) => (
              <div key={i} className="flex justify-between"><span>{p[`name_${lang}`]}</span><span className="text-muted-foreground">× {p.qty}</span></div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
