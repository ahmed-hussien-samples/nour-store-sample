import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Star, ShoppingCart } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { money } from '@/lib/money';
import { useCart } from '@/store/cart';
import { toast } from 'sonner';

export function ProductCard({ p }: { p: any }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const add = useCart(s => s.add);
  return (
    <Card className="overflow-hidden group flex flex-col">
      <Link to={'/product/' + p.slug} className="block relative aspect-square overflow-hidden bg-muted m-3 mb-0 rounded-[9999px_9999px_0.75rem_0.75rem]">
        <img src={p.image} alt={p[`name_${lang}`]} loading="lazy" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        {p.compare_at && <Badge dir="ltr" className="absolute top-4 start-4 bg-destructive text-destructive-foreground">-{Math.round((1 - p.price / p.compare_at) * 100)}%</Badge>}
        {p.stock <= 0 && <span className="absolute inset-0 bg-background/60 flex items-center justify-center font-semibold">{t('product.out_of_stock')}</span>}
      </Link>
      <div className="p-4 flex flex-col gap-1.5 flex-1 text-center items-center">
        <Link to={'/product/' + p.slug} className="font-heading text-xl font-semibold leading-snug hover:text-primary line-clamp-2">{p[`name_${lang}`]}</Link>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-primary text-primary" /> {p.rating} · {t('product.reviews', { count: p.reviews })}
        </div>
        <div className="mt-auto pt-2 flex items-center justify-center gap-3">
          <div>
            <span className="font-bold">{money(p.price)}</span>
            {p.compare_at && <span className="text-xs text-muted-foreground line-through ms-2">{money(p.compare_at)}</span>}
          </div>
          <Button size="icon" variant="secondary" disabled={p.stock <= 0} aria-label={t('product.add_to_cart')}
            onClick={() => { add(p); toast.success(t('product.added')); }}>
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
