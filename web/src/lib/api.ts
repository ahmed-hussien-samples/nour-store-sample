const BASE = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:8787';
const ASSET = import.meta.env.BASE_URL as string;
function workspace() {
  let id = localStorage.getItem('shop_workspace');
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('shop_workspace', id); }
  return id;
}
const fixImages = (v: any): any => {
  if (Array.isArray(v)) return v.map(fixImages);
  if (v && typeof v === 'object') { const o: any = {}; for (const k of Object.keys(v)) o[k] = k === 'image' && typeof v[k] === 'string' && v[k].startsWith('/') ? ASSET + v[k].slice(1) : fixImages(v[k]); return o; }
  return v;
};
const req = async (path: string, opts: RequestInit = {}) => {
  const token = localStorage.getItem('admin_token');
  let r: Response;
  try {
    r = await fetch(BASE + '/api' + path, { ...opts, headers: { 'content-type': 'application/json', 'x-workspace': workspace(), ...(token ? { authorization: 'Bearer ' + token } : {}) } });
  } catch { const e: any = new Error('network'); e.status = 0; e.data = { error: 'network' }; throw e; }
  const data = await r.json().catch(() => null);
  if (!r.ok) {
    if (r.status === 401 && path.startsWith('/admin/') && path !== '/admin/login') { localStorage.removeItem('admin_token'); location.href = ASSET + '#/admin'; }
    const e: any = new Error(data?.error || `HTTP ${r.status}`); e.data = data; e.status = r.status; throw e;
  }
  return fixImages(data);
};
export const api = {
  products: (params: Record<string, string> = {}) => req('/products?' + new URLSearchParams(params)),
  product: (slug: string) => req('/products/' + slug),
  categories: () => req('/categories'),
  validateCoupon: (code: string, subtotal: number) => req('/coupons/validate', { method: 'POST', body: JSON.stringify({ code, subtotal }) }),
  createOrder: (payload: any) => req('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  order: (id: string, email?: string) => req('/orders/' + id + (email ? `?email=${encodeURIComponent(email)}` : '')),
  adminLogin: (email: string, password: string) => req('/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  adminStats: () => req('/admin/stats'),
  adminOrders: () => req('/admin/orders'),
  adminSetOrderStatus: (id: string, status: string) => req('/admin/orders/' + id, { method: 'PATCH', body: JSON.stringify({ status }) }),
  adminCreateProduct: (p: any) => req('/admin/products', { method: 'POST', body: JSON.stringify(p) }),
  adminUpdateProduct: (id: string, p: any) => req('/admin/products/' + id, { method: 'PATCH', body: JSON.stringify(p) }),
  adminDeleteProduct: (id: string) => req('/admin/products/' + id, { method: 'DELETE' }),
  adminCoupons: () => req('/admin/coupons'),
  adminCreateCoupon: (c: any) => req('/admin/coupons', { method: 'POST', body: JSON.stringify(c) }),
  adminUpdateCoupon: (code: string, c: any) => req('/admin/coupons/' + code, { method: 'PATCH', body: JSON.stringify(c) }),
  adminDeleteCoupon: (code: string) => req('/admin/coupons/' + code, { method: 'DELETE' }),
};
