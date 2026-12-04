import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShoppingCart, Search, Sun, Moon, Menu } from 'lucide-react';
import { useState } from 'react';
import { useCart, cartCount } from '@/store/cart';
import { Logo } from '@/components/Logo';
import { store } from '@/config/store';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export function Header() {
  const { t, i18n } = useTranslation();
  const items = useCart(s => s.items);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const toggleLang = () => { const l = i18n.language === 'ar' ? 'en' : 'ar'; i18n.changeLanguage(l); localStorage.setItem('lang', l); };
  const toggleTheme = () => { const d = !document.documentElement.classList.contains('dark'); document.documentElement.classList.toggle('dark', d); localStorage.setItem('theme', d ? 'dark' : 'light'); };
  const links = (
    <>
      <Link to="/" className="px-4 py-1.5 rounded-full hover:bg-background transition-colors">{t('nav.home')}</Link>
      <Link to="/shop" className="px-4 py-1.5 rounded-full hover:bg-background transition-colors">{t('nav.shop')}</Link>
      <Link to="/track" className="px-4 py-1.5 rounded-full hover:bg-background transition-colors">{t('nav.track')}</Link>
      <Link to="/admin" className="px-4 py-1.5 rounded-full hover:bg-background transition-colors">{t('nav.admin')}</Link>
    </>
  );
  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-3">
        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="menu" />}><Menu className="h-5 w-5" /></SheetTrigger>
          <SheetContent side={i18n.language === 'ar' ? 'right' : 'left'} className="w-64">
            <nav className="flex flex-col gap-4 mt-8 text-lg">{links}</nav>
          </SheetContent>
        </Sheet>
        <Link to="/" className="flex items-center gap-2 text-primary">
          <Logo size={30} />
          <span className="font-heading font-bold text-2xl text-foreground">{store.name[i18n.language === 'ar' ? 'ar' : 'en']}</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium ms-6 rounded-full bg-secondary p-1">{links}</nav>
        <form className="ms-auto hidden sm:block" onSubmit={(e) => { e.preventDefault(); nav('/shop?q=' + encodeURIComponent(q)); }}>
          <div className="relative">
            <Search className="h-4 w-4 absolute start-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('search_placeholder')}
              className="h-9 w-40 lg:w-56 rounded-md border bg-card ps-8 pe-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </form>
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={t('common.theme')}><Sun className="h-5 w-5 dark:hidden" /><Moon className="h-5 w-5 hidden dark:block" /></Button>
        <Button variant="outline" size="sm" onClick={toggleLang} className="font-semibold">{t('common.language')}</Button>
        <Link to="/cart" className="relative" aria-label="cart">
          <Button variant="ghost" size="icon"><ShoppingCart className="h-5 w-5" /></Button>
          {cartCount(items) > 0 && <span className="absolute -top-1 -end-1 bg-primary text-primary-foreground text-[10px] font-bold rounded-full h-5 min-w-5 px-1 flex items-center justify-center">{cartCount(items)}</span>}
        </Link>
      </div>
    </header>
  );
}
