import { useTranslation } from 'react-i18next';
import { FlaskConical } from 'lucide-react';
export function DemoBanner() {
  const { t } = useTranslation();
    return (
    <div className="bg-foreground text-background text-xs sm:text-sm px-4 py-2 flex items-center justify-center gap-2 relative">
      <FlaskConical className="h-4 w-4 shrink-0" />
      <span className="text-center">{t('demo_banner')}</span>
    </div>
  );
}
