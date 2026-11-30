import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Minus, Plus, ShoppingCart, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { useCart } from '@/store/cart';
import { money } from '@/lib/money';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

export default function ProductPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const [p, setP] = useState<any>(null);
  const [qty, setQty] = useState(1);
  const add = useCart(s => s.add);
  useEffect(() => { api.product(slug!).then(setP).catch(() => setP({ error: true })); }, [slug]);
  if (!p) return <div className="max-w-6xl mx-auto px-4 py-10"><Skeleton className="aspect-video rounded-xl" /></div>;
  if (p.error) return <p className="text-center py-20 text-muted-foreground">{t('common.error')}</p>;
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-10">
        <div className="rounded-2xl overflow-hidden border bg-muted aspect-[4/3]">
          <img src={p.image} alt={p[`name_${lang}`]} className="w-full h-full object-cover" />
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{p.category_slug}</Badge>
            {p.featured === 1 && <Badge>{t('catalog.sort_featured')}</Badge>}
          </div>
          <h1 className="text-3xl font-bold">{p[`name_${lang}`]}</h1>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Star className="h-4 w-4 fill-primary text-primary" /> {p.rating} · {t('product.reviews', { count: p.reviews })}
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold">{money(p.price)}</span>
            {p.compare_at && <span className="text-lg text-muted-foreground line-through">{money(p.compare_at)}</span>}
          </div>
          <p className="text-muted-foreground leading-relaxed">{p[`desc_${lang}`]}</p>
          <p className={`text-sm font-medium ${p.stock > 0 ? 'text-primary' : 'text-destructive'}`}>
            {p.stock > 5 ? t('product.in_stock') : p.stock > 0 ? t('product.low_stock', { count: p.stock }) : t('product.out_of_stock')}
          </p>
          <div className="flex items-center gap-3">
            <div className="flex items-center border rounded-md">
              <Button variant="ghost" size="icon" onClick={() => setQty(Math.max(1, qty - 1))}><Minus className="h-4 w-4" /></Button>
              <span className="w-10 text-center font-medium">{qty}</span>
              <Button variant="ghost" size="icon" onClick={() => setQty(Math.min(p.stock, qty + 1))}><Plus className="h-4 w-4" /></Button>
            </div>
            <Button size="lg" className="flex-1 sm:flex-none" disabled={p.stock <= 0}
              onClick={() => { add(p, qty); toast.success(t('product.added')); }}>
              <ShoppingCart className="h-4 w-4 me-2" />{t('product.add_to_cart')}
            </Button>
          </div>
        </div>
      </div>
      {p.related?.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-bold mb-6">{t('product.related')}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{p.related.map((r: any) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
