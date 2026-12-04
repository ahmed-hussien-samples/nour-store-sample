import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { money } from '@/lib/money';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';

const empty = { name_en: '', name_ar: '', desc_en: '', desc_ar: '', price: '', compare_at: '', category_slug: '', image: import.meta.env.BASE_URL + 'images/placeholder.svg', stock: 0, rating: 4.5, reviews: 0, featured: false };

export default function Products() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const [rows, setRows] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const load = () => { api.products().then(setRows); api.categories().then(setCats); };
  useEffect(load, []);
  const save = async () => {
    try {
      if (editing.id) await api.adminUpdateProduct(editing.id, editing);
      else await api.adminCreateProduct(editing);
      toast.success(t('admin.save')); setEditing(null); load();
    } catch { toast.error(t('common.error')); }
  };
  const del = async (id: string) => {
    if (!confirm(t('admin.confirm_delete'))) return;
    await api.adminDeleteProduct(id); load();
  };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('admin.products')}</h1>
        <Button onClick={() => setEditing({ ...empty })}><Plus className="h-4 w-4 me-1" />{t('admin.add_product')}</Button>
      </div>
      <Card className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead></TableHead><TableHead>{t('admin.name_en')}</TableHead><TableHead>{t('admin.category')}</TableHead>
            <TableHead>{t('admin.price')}</TableHead><TableHead>{t('admin.stock')}</TableHead><TableHead>{t('admin.featured')}</TableHead><TableHead>{t('admin.actions')}</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.map(p => (
              <TableRow key={p.id}>
                <TableCell><img src={p.image} className="h-10 w-10 rounded object-cover border" alt="" /></TableCell>
                <TableCell className="font-medium max-w-40 truncate">{p[`name_${lang}`]}</TableCell>
                <TableCell><Badge variant="secondary">{p.category_slug}</Badge></TableCell>
                <TableCell>{money(p.price)}</TableCell>
                <TableCell className={p.stock <= 5 ? 'text-destructive font-semibold' : ''}>{p.stock}</TableCell>
                <TableCell>{p.featured === 1 ? '✓' : '—'}</TableCell>
                <TableCell className="whitespace-nowrap">
                  <Button variant="ghost" size="icon" onClick={() => setEditing({ ...p, featured: p.featured === 1 })}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => del(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing?.id ? t('admin.edit') : t('admin.add_product')}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label>{t('admin.name_en')}</Label><Input dir="ltr" value={editing.name_en} onChange={e => setEditing({ ...editing, name_en: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>{t('admin.name_ar')}</Label><Input dir="rtl" value={editing.name_ar} onChange={e => setEditing({ ...editing, name_ar: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>{t('admin.desc_en')}</Label><Input dir="ltr" value={editing.desc_en} onChange={e => setEditing({ ...editing, desc_en: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>{t('admin.desc_ar')}</Label><Input dir="rtl" value={editing.desc_ar} onChange={e => setEditing({ ...editing, desc_ar: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>{t('admin.price')}</Label><Input inputMode="decimal" value={editing.price} onChange={e => setEditing({ ...editing, price: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>{t('admin.compare_at')}</Label><Input inputMode="decimal" value={editing.compare_at ?? ''} onChange={e => setEditing({ ...editing, compare_at: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>{t('admin.category')}</Label>
                <Select value={editing.category_slug} onValueChange={v => setEditing({ ...editing, category_slug: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{cats.map(c => <SelectItem key={c.slug} value={c.slug}>{c[`name_${lang}`]}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label>{t('admin.stock')}</Label><Input inputMode="numeric" value={editing.stock} onChange={e => setEditing({ ...editing, stock: e.target.value })} /></div>
              <div className="space-y-1.5 sm:col-span-2"><Label>{t('admin.image')}</Label><Input dir="ltr" value={editing.image} onChange={e => setEditing({ ...editing, image: e.target.value })} /></div>
              <label className="flex items-center gap-2 text-sm"><Switch checked={!!editing.featured} onCheckedChange={v => setEditing({ ...editing, featured: v })} />{t('admin.featured')}</label>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditing(null)}>{t('admin.cancel')}</Button>
                <Button onClick={save}>{t('admin.save')}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
