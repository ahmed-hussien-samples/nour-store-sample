// Browser-only demo backend. Replaces the Express/SQLite server: all data lives in localStorage.
import seed from '../data/seed.json';

const BASE = import.meta.env.BASE_URL; // ends with '/'
const asset = (p: string | null | undefined) => (p && p.startsWith('/') ? BASE + p.slice(1) : p || '');
const KEY = `${(seed as any).orderPrefix}-demo-db-v1`;
const now = () => new Date().toISOString();

type DB = { categories: any[]; products: any[]; coupons: any[]; orders: any[]; admin: { email: string; password: string } };

function build(): DB {
  const s: any = seed;
  const products = s.products.map((p: any, i: number) => ({
    ...p, compare_at: p.compare_at ?? null, rating: p.rating ?? 4.5, reviews: p.reviews ?? 0,
    featured: p.featured ? 1 : 0, tags: (p.tags || []).join(','), image: asset(p.image),
    created_at: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
  }));
  const orders = (s.orders || []).map((o: any, i: number) => ({
    id: `seed-${i + 1}`, number: `${s.orderPrefix}-2026-${1001 + i}`, customer_name: o.customer_name, email: o.email,
    phone: o.phone || '', address: o.address, city: o.city, notes: '', subtotal: o.subtotal, discount: o.discount || 0,
    shipping: o.shipping, total: o.total, coupon_code: o.coupon_code || null, status: o.status, payment_method: 'test_card',
    payment_status: 'paid', card_last4: '4242', created_at: new Date(Date.now() - (i + 1) * 37 * 3600000).toISOString(),
    items: o.items.map((it: any) => { const p = s.products.find((x: any) => x.id === it.product_id); return { order_id: `seed-${i + 1}`, product_id: it.product_id, name_en: p.name_en, name_ar: p.name_ar, price: p.price, qty: it.qty }; }),
  }));
  return {
    categories: s.categories.map((c: any) => ({ ...c, image: c.image ? asset(c.image) : null })),
    products, orders,
    coupons: s.coupons.map((c: any) => ({ code: c.code, type: c.type, value: c.value, min_subtotal: c.min_subtotal ?? 0, active: 1, expires_at: c.expires_at ?? null })),
    admin: s.admin,
  };
}
function load(): DB {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch {}
  const d = build(); localStorage.setItem(KEY, JSON.stringify(d)); return d;
}
const save = (d: DB) => localStorage.setItem(KEY, JSON.stringify(d));
class HttpError extends Error { constructor(public status: number, public data: any) { super(data?.error || `HTTP ${status}`); } }
const fail = (status: number, data: any) => { throw new HttpError(status, data); };
const r2 = (n: number) => Math.round(n * 100) / 100;
const uid = () => Math.random().toString(36).slice(2, 10);
const discountFor = (c: any, subtotal: number) => (c.type === 'percent' ? r2((subtotal * c.value) / 100) : Math.min(c.value, subtotal));
const couponOk = (c: any, subtotal: number) => c && c.active && subtotal >= c.min_subtotal && (!c.expires_at || new Date(c.expires_at) >= new Date());

function handle(method: string, url: string, body: any, token: string | null) {
  const [path, qs = ''] = url.split('?');
  const q = new URLSearchParams(qs);
  const d = load();
  const cfg: any = seed;
  const admin = () => { if (token !== 'demo-admin-token') fail(401, { error: 'unauthorized' }); };
  let m: RegExpMatchArray | null;

  if (method === 'GET' && path === '/categories')
    return d.categories.map(c => ({ ...c, count: d.products.filter(p => p.category_slug === c.slug).length })).sort((a, b) => a.name_en.localeCompare(b.name_en));
  if (method === 'GET' && path === '/products') {
    let list = d.products.slice();
    const s = (q.get('q') || '').toLowerCase();
    if (s) list = list.filter(p => [p.name_en, p.name_ar, p.desc_en, p.desc_ar, p.tags].some(x => String(x).toLowerCase().includes(s)));
    if (q.get('category')) list = list.filter(p => p.category_slug === q.get('category'));
    if (q.get('min')) list = list.filter(p => p.price >= Number(q.get('min')));
    if (q.get('max')) list = list.filter(p => p.price <= Number(q.get('max')));
    if (q.get('in_stock') === '1') list = list.filter(p => p.stock > 0);
    if (q.get('featured') === '1') list = list.filter(p => p.featured);
    const sort = q.get('sort');
    const cmp: any = {
      'price-asc': (a: any, b: any) => a.price - b.price, 'price-desc': (a: any, b: any) => b.price - a.price,
      rating: (a: any, b: any) => b.rating - a.rating, name: (a: any, b: any) => a.name_en.localeCompare(b.name_en),
      newest: (a: any, b: any) => b.created_at.localeCompare(a.created_at),
    }[sort || ''] || ((a: any, b: any) => b.featured - a.featured || b.rating - a.rating);
    list.sort(cmp);
    if (q.get('limit')) list = list.slice(0, Number(q.get('limit')));
    return list;
  }
  if (method === 'GET' && (m = path.match(/^\/products\/([^/]+)$/))) {
    const p = d.products.find(x => x.slug === m![1]); if (!p) fail(404, { error: 'not_found' });
    return { ...p, related: d.products.filter(x => x.category_slug === p.category_slug && x.slug !== p.slug).slice(0, 4) };
  }
  if (method === 'POST' && path === '/coupons/validate') {
    const { code, subtotal } = body || {};
    const c = d.coupons.find(x => x.code === String(code || '').trim().toUpperCase() && x.active);
    if (!c) return { valid: false, reason: 'invalid' };
    if (c.expires_at && new Date(c.expires_at) < new Date()) return { valid: false, reason: 'expired' };
    if (subtotal < c.min_subtotal) return { valid: false, reason: 'min_subtotal', min_subtotal: c.min_subtotal };
    return { valid: true, code: c.code, type: c.type, value: c.value, discount: discountFor(c, subtotal) };
  }
  if (method === 'POST' && path === '/orders') {
    const { customer, items, coupon, payment } = body || {};
    if (!customer?.name || !customer?.email || !customer?.address || !customer?.city) fail(400, { error: 'missing_customer_fields' });
    if (!Array.isArray(items) || !items.length) fail(400, { error: 'empty_cart' });
    const card = String(payment?.card_number || '').replace(/\s/g, '');
    if (!/^4\d{15}$/.test(card)) fail(400, { error: 'test_card_required', hint: 'Use test card 4242 4242 4242 4242' });
    let subtotal = 0; const lines: any[] = [];
    for (const it of items) {
      const p = d.products.find(x => x.id === it.product_id);
      if (!p) fail(400, { error: 'bad_product' });
      if (p.stock < it.qty) fail(400, { error: 'stock', product: p.slug });
      subtotal += p.price * it.qty;
      lines.push({ product_id: p.id, name_en: p.name_en, name_ar: p.name_ar, price: p.price, qty: it.qty });
    }
    subtotal = r2(subtotal);
    const c = coupon ? d.coupons.find(x => x.code === String(coupon).toUpperCase()) : null;
    const discount = couponOk(c, subtotal) ? discountFor(c, subtotal) : 0;
    const freeOver = cfg.shipping?.freeOver ?? Infinity;
    const shipping = subtotal - discount >= freeOver ? 0 : cfg.shipping?.cost ?? 0;
    const total = r2(subtotal - discount + shipping);
    const declined = card === '4000000000000002';
    const id = uid() + uid();
    const number = `${cfg.orderPrefix}-2026-${1001 + d.orders.length}`;
    d.orders.unshift({ id, number, customer_name: customer.name, email: customer.email, phone: customer.phone || '', address: customer.address, city: customer.city, notes: customer.notes || '', subtotal, discount, shipping, total, coupon_code: coupon ? String(coupon).toUpperCase() : null, status: declined ? 'payment_failed' : 'confirmed', payment_method: 'test_card', payment_status: declined ? 'failed' : 'paid', card_last4: card.slice(-4), created_at: now(), items: lines.map(l => ({ ...l, order_id: id })) });
    if (!declined) for (const l of lines) d.products.find(p => p.id === l.product_id)!.stock -= l.qty;
    save(d);
    const out = { id, number, payment_status: declined ? 'failed' : 'paid', lines, subtotal, discount, shipping, total };
    if (declined) fail(402, out);
    return out;
  }
  if (method === 'GET' && (m = path.match(/^\/orders\/([^/]+)$/))) {
    const o = d.orders.find(x => x.id === m![1] || x.number === m![1]);
    const email = q.get('email');
    if (!o || (email && o.email.toLowerCase() !== email.toLowerCase())) fail(404, { error: 'not_found' });
    return o;
  }
  if (method === 'POST' && path === '/admin/login') {
    const { email, password } = body || {};
    if (String(email || '').toLowerCase() !== d.admin.email || password !== d.admin.password) fail(401, { error: 'invalid_credentials' });
    return { token: 'demo-admin-token', email: d.admin.email };
  }
  if (path.startsWith('/admin/')) admin();
  if (method === 'GET' && path === '/admin/stats') {
    const counts: Record<string, any> = {};
    for (const o of d.orders) for (const it of o.items) { counts[it.product_id] ||= { name_en: it.name_en, name_ar: it.name_ar, qty: 0 }; counts[it.product_id].qty += it.qty; }
    return {
      orders: d.orders.length, revenue: r2(d.orders.filter(o => o.payment_status === 'paid').reduce((a, o) => a + o.total, 0)),
      products: d.products.length, low_stock: d.products.filter(p => p.stock <= 5).length, coupons: d.coupons.filter(c => c.active).length,
      recent: d.orders.slice().sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 8).map(o => ({ number: o.number, customer_name: o.customer_name, total: o.total, status: o.status, created_at: o.created_at })),
      top: Object.values(counts).sort((a: any, b: any) => b.qty - a.qty).slice(0, 5),
    };
  }
  if (method === 'GET' && path === '/admin/orders') return d.orders.slice().sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (method === 'PATCH' && (m = path.match(/^\/admin\/orders\/([^/]+)$/))) {
    if (!['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'payment_failed'].includes(body?.status)) fail(400, { error: 'bad_status' });
    const o = d.orders.find(x => x.id === m![1]); if (o) o.status = body.status; save(d); return { ok: true };
  }
  if (method === 'POST' && path === '/admin/products') {
    const p = body || {};
    if (!p.name_en || !p.name_ar || !p.price || !p.category_slug) fail(400, { error: 'missing_fields' });
    const id = 'p-' + uid();
    const slug = (p.slug || p.name_en).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + id.slice(2, 6);
    d.products.unshift({ id, slug, name_en: p.name_en, name_ar: p.name_ar, desc_en: p.desc_en || '', desc_ar: p.desc_ar || '', price: Number(p.price), compare_at: p.compare_at ? Number(p.compare_at) : null, category_slug: p.category_slug, image: p.image || asset('/images/placeholder.svg'), rating: Number(p.rating ?? 4.5), reviews: Number(p.reviews ?? 0), stock: Number(p.stock ?? 0), featured: p.featured ? 1 : 0, tags: p.tags || '', created_at: now() });
    save(d); return { id, slug };
  }
  if (method === 'PATCH' && (m = path.match(/^\/admin\/products\/([^/]+)$/))) {
    const cur = d.products.find(x => x.id === m![1]); if (!cur) fail(404, { error: 'not_found' });
    Object.assign(cur, body, { featured: body?.featured ? 1 : 0 }); save(d); return { ok: true };
  }
  if (method === 'DELETE' && (m = path.match(/^\/admin\/products\/([^/]+)$/))) { d.products = d.products.filter(x => x.id !== m![1]); save(d); return { ok: true }; }
  if (method === 'GET' && path === '/admin/coupons') return d.coupons.slice().sort((a, b) => a.code.localeCompare(b.code));
  if (method === 'POST' && path === '/admin/coupons') {
    const c = body || {};
    if (!c.code || !c.type || !c.value) fail(400, { error: 'missing_fields' });
    d.coupons.push({ code: String(c.code).toUpperCase(), type: c.type, value: Number(c.value), min_subtotal: Number(c.min_subtotal ?? 0), active: c.active === false ? 0 : 1, expires_at: c.expires_at || null });
    save(d); return { ok: true };
  }
  if (method === 'PATCH' && (m = path.match(/^\/admin\/coupons\/([^/]+)$/))) {
    const cur = d.coupons.find(x => x.code === decodeURIComponent(m![1])); if (!cur) fail(404, { error: 'not_found' });
    Object.assign(cur, body, { active: body?.active ? 1 : 0 }); save(d); return { ok: true };
  }
  if (method === 'DELETE' && (m = path.match(/^\/admin\/coupons\/([^/]+)$/))) { d.coupons = d.coupons.filter(x => x.code !== decodeURIComponent(m![1])); save(d); return { ok: true }; }
  return fail(404, { error: 'not_found' });
}

export async function mockRequest(path: string, opts: RequestInit = {}) {
  const token = localStorage.getItem('admin_token');
  const body = opts.body ? JSON.parse(String(opts.body)) : undefined;
  try {
    const data = handle((opts.method || 'GET').toUpperCase(), path, body, token);
    return JSON.parse(JSON.stringify(data));
  } catch (err: any) {
    if (err instanceof HttpError) { const e: any = new Error(err.data?.error || `HTTP ${err.status}`); e.data = err.data; e.status = err.status; throw e; }
    throw err;
  }
}
export const resetDemoData = () => { localStorage.removeItem(KEY); location.reload(); };
