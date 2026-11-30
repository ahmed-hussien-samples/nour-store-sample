import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SlidersHorizontal } from 'lucide-react';
import { api } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function Catalog() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'featured';
  const inStock = params.get('in_stock') === '1';
  const min = params.get('min') || '';
  const max = params.get('max') || '';
  const set = (k: string, v: string) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }); };

  useEffect(() => { api.categories().then(setCats); }, []);
  useEffect(() => {
    setLoading(true);
    const p: Record<string, string> = {};
    if (q) p.q = q;
    if (category) p.category = category;
    if (sort !== 'featured') p.sort = sort;
    if (inStock) p.in_stock = '1';
    if (min) p.min = min;
    if (max) p.max = max;
    api.products(p).then(setProducts).finally(() => setLoading(false));
  }, [q, category, sort, inStock, min, max]);

  const filters = (
    <div className="space-y-6">
      <div>
        <h4 className="font-semibold mb-3">{t('catalog.category')}</h4>
        <div className="space-y-1.5">
          <button onClick={() => set('category', '')} className={`block w-full text-start text-sm px-2 py-1.5 rounded-md ${!category ? 'bg-primary text-primary-foreground font-medium' : 'hover:bg-accent'}`}>{t('catalog.all_categories')}</button>
          {cats.map(c => (
            <button key={c.slug} onClick={() => set('category', c.slug)} className={`block w-full text-start text-sm px-2 py-1.5 rounded-md ${category === c.slug ? 'bg-primary text-primary-foreground font-medium' : 'hover:bg-accent'}`}>{c[`name_${lang}`]} <span className="opacity-60">({c.count})</span></button>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-semibold mb-3">{t('catalog.price')}</h4>
        <div className="flex items-center gap-2">
          <Input inputMode="numeric" placeholder="0" value={min} onChange={e => set('min', e.target.value)} className="h-9" />
          <span className="text-muted-foreground">–</span>
          <Input inputMode="numeric" placeholder="500" value={max} onChange={e => set('max', e.target.value)} className="h-9" />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <Checkbox checked={inStock} onCheckedChange={(v) => set('in_stock', v ? '1' : '')} /> {t('catalog.in_stock')}
      </label>
      <Button variant="outline" size="sm" onClick={() => setParams({})}>{t('catalog.clear')}</Button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t('catalog.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('catalog.results', { count: products.length })}</p>
        </div>
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger render={<Button variant="outline" size="sm" className="lg:hidden" />}><SlidersHorizontal className="h-4 w-4 me-1" />{t('catalog.filters')}</SheetTrigger>
            <SheetContent side={i18n.language === 'ar' ? 'right' : 'left'} className="w-72 overflow-y-auto p-5">{filters}</SheetContent>
          </Sheet>
          <Select value={sort} onValueChange={v => set('sort', v)}>
            <SelectTrigger className="w-40 h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">{t('catalog.sort_featured')}</SelectItem>
              <SelectItem value="newest">{t('catalog.sort_new')}</SelectItem>
              <SelectItem value="price-asc">{t('catalog.sort_price_asc')}</SelectItem>
              <SelectItem value="price-desc">{t('catalog.sort_price_desc')}</SelectItem>
              <SelectItem value="rating">{t('catalog.sort_rating')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid lg:grid-cols-[220px_1fr] gap-8">
        <aside className="hidden lg:block">{filters}</aside>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-xl" />)}</div>
        ) : products.length === 0 ? (
          <p className="text-muted-foreground py-16 text-center">{t('catalog.empty')}</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{products.map(p => <ProductCard key={p.id} p={p} />)}</div>
        )}
      </div>
    </div>
  );
}
