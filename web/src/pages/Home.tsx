import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';

const img = (n: string) => `${import.meta.env.BASE_URL}images/products/${n}.jpg`;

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
  const steps = lang === 'ar'
    ? [['١', 'نظّف'], ['٢', 'عالج'], ['٣', 'رطّب']]
    : [['1', 'Cleanse'], ['2', 'Treat'], ['3', 'Moisturise']];
  return (
    <div>
      <section className="max-w-6xl mx-auto px-4 pt-14 pb-10 text-center">
        <p className="text-sm tracking-wide text-muted-foreground mb-4">{lang === 'ar' ? 'عناية بسيطة بالبشرة' : 'Simple skincare, short ingredient lists'}</p>
        <h1 className="text-5xl sm:text-7xl leading-[1.02] max-w-3xl mx-auto">{t('hero.title')}</h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto mt-5">{t('hero.sub')}</p>
        <div className="flex gap-3 justify-center mt-7">
          <Link to="/shop" className="rounded-full bg-primary text-primary-foreground px-7 py-3 font-medium">{t('hero.cta')}</Link>
          <Link to="/shop?category=serums" className="rounded-full border border-primary text-primary px-7 py-3 font-medium">{t('hero.secondary')}</Link>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:gap-6 max-w-4xl mx-auto mt-12 items-end">
          <img src={img('olive-soap')} alt="" className="arch w-full aspect-[3/4] object-cover" />
          <img src={img('argan-oil')} alt="" className="arch w-full aspect-[3/4.6] object-cover" />
          <img src={img('gel-cleanser')} alt="" className="arch w-full aspect-[3/4] object-cover" />
        </div>
      </section>
      <section className="bg-primary text-primary-foreground">
        <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-3 gap-4 text-center">
          {steps.map(([n, l]) => (
            <div key={n}><div className="font-heading text-4xl opacity-70">{n}</div><div className="font-heading text-2xl">{l}</div></div>
          ))}
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-4 py-14">
        <h2 className="text-4xl text-center mb-8">{t('home.featured')}</h2>
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-xl" />)}</div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{featured.map(p => <ProductCard key={p.id} p={p} />)}</div>
        )}
        <div className="flex flex-wrap justify-center gap-2 mt-10">
          {cats.map(c => <Link key={c.slug} to={'/shop?category=' + c.slug} className="rounded-full bg-secondary px-4 py-2 text-sm hover:bg-primary hover:text-primary-foreground transition-colors">{c[`name_${lang}`]} ({c.count})</Link>)}
        </div>
        <p className="text-center text-xs text-muted-foreground mt-8">{lang === 'ar' ? 'متجر تجريبي بمنتجات وهمية، ولا يبيع شيئًا فعليًا.' : 'Sample store with fictional products. Nothing is actually sold.'}</p>
      </section>
    </div>
  );
}
