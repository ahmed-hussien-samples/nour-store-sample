import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Credits() {
  const { t } = useTranslation();
  const [credits, setCredits] = useState<any[]>([]);
  useEffect(() => { fetch(import.meta.env.BASE_URL + 'credits.json').then(r => r.json()).then(setCredits).catch(() => {}); }, []);
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{t('credits.title')}</h1>
        <p className="text-muted-foreground text-sm max-w-2xl">{t('credits.desc')}</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {credits.map((c) => (
          <Card key={c.file} className="p-4 flex gap-4 items-center">
            <img src={import.meta.env.BASE_URL + c.file} alt={c.title} className="h-16 w-16 rounded-lg object-cover border shrink-0" />
            <div className="min-w-0 space-y-1">
              <p className="font-medium text-sm line-clamp-1">{c.title}</p>
              <p className="text-xs text-muted-foreground">{t('credits.creator')}: {c.creator}</p>
              <div className="flex items-center gap-2 text-xs">
                <Badge variant="secondary">{c.license}</Badge>
                {c.source_url && <a href={c.source_url} target="_blank" rel="noreferrer" className="text-primary hover:underline">{t('credits.source')}</a>}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
