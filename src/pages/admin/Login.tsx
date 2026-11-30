import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';
import { store } from '@/config/store';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

export default function AdminLogin() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [email, setEmail] = useState(store.adminEmail);
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  if (localStorage.getItem('admin_token')) return <Navigate to="/admin/dashboard" replace />;
  const submit = async (e: any) => {
    e.preventDefault(); setErr('');
    try { const r = await api.adminLogin(email.trim(), password); localStorage.setItem('admin_token', r.token); nav('/admin/dashboard'); }
    catch { setErr(t('admin.bad')); }
  };
  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <Card className="p-6 space-y-5">
        <div className="text-center space-y-2">
          <div className="flex justify-center text-primary"><Logo size={40} /></div>
          <h1 className="text-xl font-bold">{t('admin.login')}</h1>
          <p className="text-xs text-muted-foreground">{t('admin.login_desc')}</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5"><Label>{t('checkout.email')}</Label><Input type="email" required dir="ltr" value={email} onChange={e => setEmail(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>{t('admin.password')}</Label><Input type="password" required dir="ltr" value={password} onChange={e => setPassword(e.target.value)} /></div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <Button type="submit" className="w-full">{t('admin.sign_in')}</Button>
        </form>
        <p className="text-xs text-muted-foreground text-center bg-muted rounded p-2" dir="ltr">{t('admin.demo_creds')}</p>
      </Card>
    </div>
  );
}
