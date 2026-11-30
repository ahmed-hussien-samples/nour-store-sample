import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, Package, Receipt, TicketPercent, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminLayout() {
  const { t } = useTranslation();
  const nav = useNavigate();
  if (!localStorage.getItem('admin_token')) return <Navigate to="/admin" replace />;
  const link = ({ isActive }: any) => `flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium ${isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}`;
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid md:grid-cols-[200px_1fr] gap-8 items-start">
      <aside className="md:sticky md:top-24 flex md:flex-col gap-1 overflow-x-auto">
        <NavLink to="/admin/dashboard" className={link}><LayoutDashboard className="h-4 w-4" />{t('admin.dashboard')}</NavLink>
        <NavLink to="/admin/products" className={link}><Package className="h-4 w-4" />{t('admin.products')}</NavLink>
        <NavLink to="/admin/orders" className={link}><Receipt className="h-4 w-4" />{t('admin.orders')}</NavLink>
        <NavLink to="/admin/coupons" className={link}><TicketPercent className="h-4 w-4" />{t('admin.coupons')}</NavLink>
        <Button variant="ghost" className="justify-start gap-2 text-destructive" onClick={() => { localStorage.removeItem('admin_token'); nav('/admin'); }}>
          <LogOut className="h-4 w-4" />{t('admin.logout')}
        </Button>
      </aside>
      <div className="min-w-0"><Outlet /></div>
    </div>
  );
}
