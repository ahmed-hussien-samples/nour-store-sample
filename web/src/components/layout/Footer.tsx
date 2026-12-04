import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/Logo';
import { store } from '@/config/store';
export function Footer() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  return (
    <footer className="border-t mt-16 bg-card">
      <div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 sm:grid-cols-3">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-primary"><Logo size={26} /><span className="font-bold text-foreground">{store.name[lang]}</span></div>
          <p className="text-sm text-muted-foreground max-w-xs">{store.tagline[lang]}</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">{t('footer.links')}</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link className="hover:text-primary" to="/shop">{t('nav.shop')}</Link></li>
            <li><Link className="hover:text-primary" to="/track">{t('nav.track')}</Link></li>
            <li><Link className="hover:text-primary" to="/credits">{t('nav.credits')}</Link></li>
            <li><Link className="hover:text-primary" to="/admin">{t('nav.admin')}</Link></li>
          </ul>
        </div>
        <p className="text-sm text-muted-foreground sm:text-end">{t('footer.demo')}<br />{t('footer.rights')}</p>
      </div>
    </footer>
  );
}
