import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, PackageCheck, Sprout, Truck } from 'lucide-react';
import { api } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const [featured, setFeatured] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([api.products({ featured: '1', limit: '8' }), api.categories()])
      .then(([p, c]) => { setFeatured(p); setCats(c); })
      .finally(() => setLoading(false));
  }, []);
  const why = [
    { icon: Sprout, t: t('home.why1t'), d: t('home.why1d') },
    { icon: PackageCheck, t: t('home.why2t'), d: t('home.why2d') },
    { icon: Truck, t: t('home.why3t'), d: t('home.why3d') },
  ];
  return (
    <div>
      <section className="bg-secondary">
        <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight">{t('hero.title')}</h1>
            <p className="text-muted-foreground text-lg max-w-md">{t('hero.sub')}</p>
            <div className="flex flex-wrap gap-3">
              <Button render={<Link to="/shop" />} size="lg" className="shrink-0">{t('hero.cta')}<ArrowRight className="h-4 w-4 ms-1 rtl:-scale-x-100" /></Button>
              <Button render={<Link to="/shop?category=serums" />} size="lg" variant="outline" className="shrink-0">{t('hero.secondary')}</Button>
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden border shadow-sm aspect-[4/3] bg-muted">
            <img src={`${import.meta.env.BASE_URL}images/products/vitamin-c-serum.jpg`} alt="Skincare" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-4 py-14">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="text-2xl font-bold">{t('home.categories')}</h2>
          <Link to="/shop" className="text-sm text-primary font-medium hover:underline">{t('home.view_all')}</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {cats.map(c => (
            <Link key={c.slug} to={'/shop?category=' + c.slug} className="rounded-xl border bg-card p-4 text-center hover:border-primary hover:text-primary transition-colors">
              <div className="font-semibold">{c[`name_${lang}`]}</div>
              <div className="text-xs text-muted-foreground mt-1">{t('catalog.results', { count: c.count })}</div>
            </Link>
          ))}
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-4 pb-14">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="text-2xl font-bold">{t('home.featured')}</h2>
          <Link to="/shop" className="text-sm text-primary font-medium hover:underline">{t('home.view_all')}</Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-xl" />)}</div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{featured.map(p => <ProductCard key={p.id} p={p} />)}</div>
        )}
      </section>
      <section className="bg-secondary">
        <div className="max-w-6xl mx-auto px-4 py-14 grid sm:grid-cols-3 gap-8">
          {why.map((w, i) => (
            <div key={i} className="flex gap-4">
              <div className="h-11 w-11 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0"><w.icon className="h-5 w-5" /></div>
              <div><h3 className="font-semibold">{w.t}</h3><p className="text-sm text-muted-foreground mt-1">{w.d}</p></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
