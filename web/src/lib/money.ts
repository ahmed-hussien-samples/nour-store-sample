import i18n from '@/i18n';
export function money(v: number) {
  const loc = i18n.language === 'ar' ? 'ar-EG' : 'en-EG';
  return new Intl.NumberFormat(loc, { style: 'currency', currency: 'EGP', maximumFractionDigits: v % 1 ? 2 : 0 }).format(v);
}
