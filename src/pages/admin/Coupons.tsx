import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';

export default function Coupons() {
  const { t } = useTranslation();
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState({ code: '', type: 'percent', value: '', min_subtotal: 0 });
  const load = () => api.adminCoupons().then(setRows);
  useEffect(() => { load(); }, []);
  const add = async (e: any) => {
    e.preventDefault();
    try { await api.adminCreateCoupon(form); setForm({ code: '', type: 'percent', value: '', min_subtotal: 0 }); load(); toast.success(t('admin.save')); }
    catch { toast.error(t('common.error')); }
  };
  const toggle = async (c: any) => { await api.adminUpdateCoupon(c.code, { active: !c.active }); load(); };
  const del = async (code: string) => { if (confirm(t('admin.confirm_delete'))) { await api.adminDeleteCoupon(code); load(); } };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('admin.coupons')}</h1>
      <Card className="p-4">
        <form onSubmit={add} className="grid sm:grid-cols-5 gap-3 items-end">
          <div className="space-y-1.5"><Label>{t('admin.code')}</Label><Input required dir="ltr" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} /></div>
          <div className="space-y-1.5"><Label>{t('admin.type')}</Label>
            <Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="percent">{t('admin.percent')}</SelectItem><SelectItem value="fixed">{t('admin.fixed')}</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5"><Label>{t('admin.value')}</Label><Input required inputMode="decimal" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} /></div>
          <div className="space-y-1.5"><Label>{t('admin.min_subtotal')}</Label><Input inputMode="numeric" value={form.min_subtotal} onChange={e => setForm({ ...form, min_subtotal: e.target.value as any })} /></div>
          <Button type="submit"><Plus className="h-4 w-4 me-1" />{t('admin.add_coupon')}</Button>
        </form>
      </Card>
      <Card className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead>{t('admin.code')}</TableHead><TableHead>{t('admin.type')}</TableHead><TableHead>{t('admin.value')}</TableHead>
            <TableHead>{t('admin.min_subtotal')}</TableHead><TableHead>{t('admin.expires')}</TableHead><TableHead>{t('admin.active')}</TableHead><TableHead></TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.map(c => (
              <TableRow key={c.code}>
                <TableCell className="font-semibold" dir="ltr">{c.code}</TableCell>
                <TableCell><Badge variant="secondary">{t('admin.' + c.type)}</Badge></TableCell>
                <TableCell>{c.type === 'percent' ? c.value + '%' : c.value}</TableCell>
                <TableCell>{c.min_subtotal}</TableCell>
                <TableCell className="text-muted-foreground">{c.expires_at || '—'}</TableCell>
                <TableCell><Switch checked={c.active === 1} onCheckedChange={() => toggle(c)} /></TableCell>
                <TableCell><Button variant="ghost" size="icon" onClick={() => del(c.code)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
