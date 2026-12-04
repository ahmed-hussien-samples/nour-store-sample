import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './index.css';
import './i18n';
import i18n from './i18n';
import App from './App';
import { Toaster } from '@/components/ui/sonner';

function Root() {
  const { i18n: i } = useTranslation();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const lang = params.get('lang') || localStorage.getItem('lang') || 'en';
    const theme = params.get('theme') || localStorage.getItem('theme') || 'light';
    if (i.language !== lang) i.changeLanguage(lang);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, []);
  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
  }, [i18n.language]);
  return (<><App /><Toaster richColors position="bottom-center" /></>);
}
createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><Root /></HashRouter></StrictMode>);
