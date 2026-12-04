import {Hono} from 'hono';
import {cors} from 'hono/cors';
import {neon} from '@neondatabase/serverless';
import seed from './seed.json';
import type {Env} from './types';

const S: any = seed;
const P = String(S.orderPrefix).toLowerCase() + '_';
const T = (n: string) => P + n;
const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
class HttpError extends Error { constructor(public code: number, public data: any) { super(data?.error || 'error'); } }
const fail = (c: number, d: any): never => { throw new HttpError(c, d); };
const r2 = (n: number) => Math.round(n * 100) / 100;
const uid = () => Math.random().toString(36).slice(2, 10);
const enc = new TextEncoder();
async function hmac(key: string, msg: string) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(msg)))].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const discountFor = (c: any, subtotal: number) => (c.type === 'percent' ? r2((subtotal * c.value) / 100) : Math.min(c.value, subtotal));

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS ${T('workspaces')} (id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(), last_seen timestamptz NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS ${T('categories')} (ws uuid NOT NULL REFERENCES ${T('workspaces')}(id) ON DELETE CASCADE, id text NOT NULL, name_en text, name_ar text, slug text, image text, PRIMARY KEY (ws,id))`,
  `CREATE TABLE IF NOT EXISTS ${T('products')} (ws uuid NOT NULL REFERENCES ${T('workspaces')}(id) ON DELETE CASCADE, id text NOT NULL, slug text, name_en text, name_ar text, desc_en text, desc_ar text, price float8, compare_at float8, category_slug text, image text, rating float8, reviews int, stock int, featured int, tags text, created_at text, PRIMARY KEY (ws,id))`,
  `CREATE TABLE IF NOT EXISTS ${T('coupons')} (ws uuid NOT NULL REFERENCES ${T('workspaces')}(id) ON DELETE CASCADE, code text NOT NULL, type text, value float8, min_subtotal float8, active int, expires_at text, PRIMARY KEY (ws,code))`,
  `CREATE TABLE IF NOT EXISTS ${T('orders')} (ws uuid NOT NULL REFERENCES ${T('workspaces')}(id) ON DELETE CASCADE, id text NOT NULL, number text, customer_name text, email text, phone text, address text, city text, notes text, subtotal float8, discount float8, shipping float8, total float8, coupon_code text, status text, payment_method text, payment_status text, card_last4 text, created_at text, PRIMARY KEY (ws,id))`,
  `CREATE TABLE IF NOT EXISTS ${T('order_items')} (ws uuid NOT NULL REFERENCES ${T('workspaces')}(id) ON DELETE CASCADE, order_id text NOT NULL, pos int NOT NULL, product_id text, name_en text, name_ar text, price float8, qty int, PRIMARY KEY (ws,order_id,pos))`,
];
const ins = (sql: any, t: string, rows: any[]) => sql.query(`INSERT INTO ${T(t)} SELECT * FROM jsonb_populate_recordset(null::${T(t)}, $1::jsonb)`, [JSON.stringify(rows)]);

async function ensureWorkspace(sql: any, ws: string) {
  const hit = await sql.query(`UPDATE ${T('workspaces')} SET last_seen=now() WHERE id=$1 RETURNING id`, [ws]);
  if (hit.length) return;
  const products = S.products.map((p: any, i: number) => ({ws, ...p, compare_at: p.compare_at ?? null, rating: p.rating ?? 4.5, reviews: p.reviews ?? 0, featured: p.featured ? 1 : 0, tags: (p.tags || []).join(','), created_at: new Date(Date.now() - (i + 1) * 86400000).toISOString()}));
  const orders: any[] = [], items: any[] = [];
  (S.orders || []).forEach((o: any, i: number) => {
    const id = `seed-${i + 1}`;
    orders.push({ws, id, number: `${S.orderPrefix}-2026-${1001 + i}`, customer_name: o.customer_name, email: o.email, phone: o.phone || '', address: o.address, city: o.city, notes: '', subtotal: o.subtotal, discount: o.discount || 0, shipping: o.shipping, total: o.total, coupon_code: o.coupon_code || null, status: o.status, payment_method: 'test_card', payment_status: 'paid', card_last4: '4242', created_at: new Date(Date.now() - (i + 1) * 37 * 3600000).toISOString()});
    o.items.forEach((it: any, j: number) => { const p = S.products.find((x: any) => x.id === it.product_id); items.push({ws, order_id: id, pos: j, product_id: it.product_id, name_en: p.name_en, name_ar: p.name_ar, price: p.price, qty: it.qty}); });
  });
  try {
    await sql.transaction([
      sql.query(`INSERT INTO ${T('workspaces')} (id) VALUES ($1)`, [ws]),
      ins(sql, 'categories', S.categories.map((c: any) => ({ws, image: null, ...c}))), ins(sql, 'products', products),
      ins(sql, 'coupons', S.coupons.map((c: any) => ({ws, code: c.code, type: c.type, value: c.value, min_subtotal: c.min_subtotal ?? 0, active: 1, expires_at: c.expires_at ?? null}))),
      ins(sql, 'orders', orders), ...(items.length ? [ins(sql, 'order_items', items)] : []),
    ]);
  } catch (e) { if (!(await sql.query(`SELECT id FROM ${T('workspaces')} WHERE id=$1`, [ws])).length) throw e; }
}
const withItems = async (Q: any, ws: string, orders: any[]) => {
  if (!orders.length) return orders;
  const it = await Q(`SELECT * FROM ${T('order_items')} WHERE ws=$1 ORDER BY order_id, pos`, ws);
  return orders.map((o) => ({...o, items: it.filter((x: any) => x.order_id === o.id).map(({ws: _w, pos: _p, ...r}: any) => r)}));
};
const pOut = (p: any) => { const {ws: _w, ...r} = p; return r; };

export function createApp() {
  const app = new Hono<{Bindings: Env}>();
  app.use('*', async (c, next) => {
    const allowed = (c.env.ALLOWED_ORIGINS ?? '*').split(',').map((s) => s.trim());
    return cors({origin: (o) => (allowed.includes('*') || allowed.includes(o) ? o : ''), allowHeaders: ['Content-Type', 'X-Workspace', 'Authorization'], allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], maxAge: 86400})(c, next);
  });
  app.get('/api/health', async (c) => { const r = await (neon(c.env.DATABASE_URL) as any)`SELECT 1 AS ok`; return c.json({ok: r[0].ok === 1, service: S.orderPrefix + ' store api'}); });
  app.post('/api/migrate', async (c) => {
    if (!c.env.ADMIN_KEY || c.req.header('X-Admin') !== c.env.ADMIN_KEY) return c.json({error: 'forbidden'}, 403);
    const sql = neon(c.env.DATABASE_URL) as any; for (const q of SCHEMA) await sql.query(q);
    return c.json({ok: true});
  });
  app.all('/api/*', async (c) => {
    try {
      const ws = c.req.header('X-Workspace') ?? '';
      if (!uuidRe.test(ws)) fail(400, {error: 'missing-workspace'});
      const sql = neon(c.env.DATABASE_URL) as any;
      await ensureWorkspace(sql, ws);
      const Q = (t: string, ...p: any[]) => sql.query(t, p) as Promise<any[]>;
      const secret = c.env.SESSION_SECRET ?? c.env.ADMIN_KEY ?? 'dev';
      const method = c.req.method; const path = c.req.path.slice(4); const q = new URL(c.req.url).searchParams;
      let body: any = {}; if (method !== 'GET' && method !== 'DELETE') body = await c.req.json().catch(() => ({}));
      const json = (d: any, code = 200) => c.json(d, code as any);
      let m: RegExpMatchArray | null;

      if (method === 'POST' && path === '/admin/login') {
        const {email, password} = body;
        if (String(email || '').toLowerCase() !== S.admin.email || !same(String(password || ''), S.admin.password)) fail(401, {error: 'invalid_credentials'});
        const b = btoa(JSON.stringify({ws, exp: Date.now() + 12 * 3600e3}));
        return json({token: b + '.' + (await hmac(secret, b)), email: S.admin.email});
      }
      if (path.startsWith('/admin/')) {
        const [b, sig] = (c.req.header('Authorization') ?? '').replace('Bearer ', '').split('.');
        if (!b || !sig || !same(await hmac(secret, b), sig)) fail(401, {error: 'unauthorized'});
        let d: any; try { d = JSON.parse(atob(b)); } catch { fail(401, {error: 'unauthorized'}); }
        if (d.exp < Date.now() || d.ws !== ws) fail(401, {error: 'unauthorized'});
      }

      if (method === 'GET' && path === '/categories')
        return json((await Q(`SELECT c.id,c.name_en,c.name_ar,c.slug,c.image,(SELECT COUNT(*)::int FROM ${T('products')} p WHERE p.ws=c.ws AND p.category_slug=c.slug) AS count FROM ${T('categories')} c WHERE c.ws=$1 ORDER BY c.name_en`, ws)));
      if (method === 'GET' && path === '/products') {
        const w: string[] = ['ws=$1']; const a: any[] = [ws]; const add = (s: string, v: any) => { a.push(v); w.push(s.replace('?', '$' + a.length)); };
        const s = (q.get('q') || '').toLowerCase();
        if (s) add(`(lower(name_en||' '||name_ar||' '||desc_en||' '||desc_ar||' '||tags) LIKE ?)`, '%' + s + '%');
        if (q.get('category')) add('category_slug=?', q.get('category'));
        if (q.get('min')) add('price>=?', Number(q.get('min')));
        if (q.get('max')) add('price<=?', Number(q.get('max')));
        if (q.get('in_stock') === '1') w.push('stock>0');
        if (q.get('featured') === '1') w.push('featured=1');
        const order = ({'price-asc': 'price ASC', 'price-desc': 'price DESC', rating: 'rating DESC', name: 'name_en ASC', newest: 'created_at DESC'} as any)[q.get('sort') || ''] || 'featured DESC, rating DESC';
        const lim = q.get('limit') ? ` LIMIT ${Math.min(Math.max(Number(q.get('limit')) | 0, 1), 200)}` : '';
        return json((await sql.query(`SELECT * FROM ${T('products')} WHERE ${w.join(' AND ')} ORDER BY ${order}, id${lim}`, a)).map(pOut));
      }
      if (method === 'GET' && (m = path.match(/^\/products\/([^/]+)$/))) {
        const p = (await Q(`SELECT * FROM ${T('products')} WHERE ws=$1 AND slug=$2`, ws, m[1]))[0]; if (!p) fail(404, {error: 'not_found'});
        return json({...pOut(p), related: (await Q(`SELECT * FROM ${T('products')} WHERE ws=$1 AND category_slug=$2 AND slug<>$3 ORDER BY id LIMIT 4`, ws, p.category_slug, p.slug)).map(pOut)});
      }
      if (method === 'POST' && path === '/coupons/validate') {
        const c0 = (await Q(`SELECT * FROM ${T('coupons')} WHERE ws=$1 AND code=$2 AND active=1`, ws, String(body.code || '').trim().toUpperCase()))[0];
        if (!c0) return json({valid: false, reason: 'invalid'});
        if (c0.expires_at && new Date(c0.expires_at) < new Date()) return json({valid: false, reason: 'expired'});
        if (body.subtotal < c0.min_subtotal) return json({valid: false, reason: 'min_subtotal', min_subtotal: c0.min_subtotal});
        return json({valid: true, code: c0.code, type: c0.type, value: c0.value, discount: discountFor(c0, body.subtotal)});
      }
      if (method === 'POST' && path === '/orders') {
        const {customer, items, coupon, payment} = body;
        if (!customer?.name || !customer?.email || !customer?.address || !customer?.city) fail(400, {error: 'missing_customer_fields'});
        if (!Array.isArray(items) || !items.length || items.length > 50) fail(400, {error: 'empty_cart'});
        const card = String(payment?.card_number || '').replace(/\s/g, '');
        if (!/^4\d{15}$/.test(card)) fail(400, {error: 'test_card_required', hint: 'Use test card 4242 4242 4242 4242'});
        const prods = await Q(`SELECT * FROM ${T('products')} WHERE ws=$1`, ws);
        let subtotal = 0; const lines: any[] = [];
        for (const it of items) {
          const p = prods.find((x) => x.id === it.product_id); const qty = Math.floor(Number(it.qty));
          if (!p || !(qty > 0)) fail(400, {error: 'bad_product'});
          if (p.stock < qty) fail(400, {error: 'stock', product: p.slug});
          subtotal += p.price * qty; lines.push({product_id: p.id, name_en: p.name_en, name_ar: p.name_ar, price: p.price, qty});
        }
        subtotal = r2(subtotal);
        const cp = coupon ? (await Q(`SELECT * FROM ${T('coupons')} WHERE ws=$1 AND code=$2`, ws, String(coupon).toUpperCase()))[0] : null;
        const discount = cp && cp.active && subtotal >= cp.min_subtotal && (!cp.expires_at || new Date(cp.expires_at) >= new Date()) ? discountFor(cp, subtotal) : 0;
        const shipping = subtotal - discount >= (S.shipping?.freeOver ?? Infinity) ? 0 : S.shipping?.cost ?? 0;
        const total = r2(subtotal - discount + shipping);
        const declined = card === '4000000000000002';
        const id = uid() + uid();
        const cnt = (await Q(`SELECT COUNT(*)::int AS n FROM ${T('orders')} WHERE ws=$1`, ws))[0].n;
        if (cnt >= 300) fail(400, {error: 'sample_limit'});
        const number = `${S.orderPrefix}-2026-${1001 + cnt}`;
        const qs = [
          sql.query(`INSERT INTO ${T('orders')} (ws,id,number,customer_name,email,phone,address,city,notes,subtotal,discount,shipping,total,coupon_code,status,payment_method,payment_status,card_last4,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'test_card',$16,$17,$18)`,
            [ws, id, number, String(customer.name).slice(0, 120), String(customer.email).slice(0, 160), String(customer.phone || '').slice(0, 40), String(customer.address).slice(0, 300), String(customer.city).slice(0, 80), String(customer.notes || '').slice(0, 500), subtotal, discount, shipping, total, coupon ? String(coupon).toUpperCase() : null, declined ? 'payment_failed' : 'confirmed', declined ? 'failed' : 'paid', card.slice(-4), new Date().toISOString()]),
          ins(sql, 'order_items', lines.map((l, j) => ({ws, order_id: id, pos: j, ...l}))),
          ...(declined ? [] : lines.map((l) => sql.query(`UPDATE ${T('products')} SET stock=stock-$3 WHERE ws=$1 AND id=$2`, [ws, l.product_id, l.qty]))),
        ];
        await sql.transaction(qs);
        const out = {id, number, payment_status: declined ? 'failed' : 'paid', lines, subtotal, discount, shipping, total};
        return json(out, declined ? 402 : 200);
      }
      if (method === 'GET' && (m = path.match(/^\/orders\/([^/]+)$/))) {
        const o = (await Q(`SELECT * FROM ${T('orders')} WHERE ws=$1 AND (id=$2 OR number=$2)`, ws, m[1]))[0];
        const email = q.get('email');
        if (!o || (email && o.email.toLowerCase() !== email.toLowerCase())) fail(404, {error: 'not_found'});
        return json((await withItems(Q, ws, [o])).map(pOut)[0]);
      }
      if (method === 'GET' && path === '/admin/stats') {
        const orders = await Q(`SELECT * FROM ${T('orders')} WHERE ws=$1 ORDER BY created_at DESC`, ws);
        const top = await Q(`SELECT name_en, name_ar, SUM(qty)::int AS qty FROM ${T('order_items')} WHERE ws=$1 GROUP BY product_id, name_en, name_ar ORDER BY qty DESC LIMIT 5`, ws);
        const pc = (await Q(`SELECT COUNT(*)::int AS n, COUNT(*) FILTER (WHERE stock<=5)::int AS low FROM ${T('products')} WHERE ws=$1`, ws))[0];
        const cc = (await Q(`SELECT COUNT(*)::int AS n FROM ${T('coupons')} WHERE ws=$1 AND active=1`, ws))[0].n;
        return json({orders: orders.length, revenue: r2(orders.filter((o) => o.payment_status === 'paid').reduce((a, o) => a + o.total, 0)), products: pc.n, low_stock: pc.low, coupons: cc,
          recent: orders.slice(0, 8).map((o) => ({number: o.number, customer_name: o.customer_name, total: o.total, status: o.status, created_at: o.created_at})), top});
      }
      if (method === 'GET' && path === '/admin/orders') return json((await withItems(Q, ws, await Q(`SELECT * FROM ${T('orders')} WHERE ws=$1 ORDER BY created_at DESC`, ws))).map(pOut));
      if (method === 'PATCH' && (m = path.match(/^\/admin\/orders\/([^/]+)$/))) {
        if (!['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'payment_failed'].includes(body?.status)) fail(400, {error: 'bad_status'});
        await Q(`UPDATE ${T('orders')} SET status=$3 WHERE ws=$1 AND id=$2`, ws, m[1], body.status); return json({ok: true});
      }
      if (method === 'POST' && path === '/admin/products') {
        const p = body;
        if (!p.name_en || !p.name_ar || !p.price || !p.category_slug) fail(400, {error: 'missing_fields'});
        if ((await Q(`SELECT COUNT(*)::int AS n FROM ${T('products')} WHERE ws=$1`, ws))[0].n >= 200) fail(400, {error: 'sample_limit'});
        const id = 'p-' + uid();
        const slug = String(p.slug || p.name_en).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + id.slice(2, 6);
        await Q(`INSERT INTO ${T('products')} (ws,id,slug,name_en,name_ar,desc_en,desc_ar,price,compare_at,category_slug,image,rating,reviews,stock,featured,tags,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
          ws, id, slug, String(p.name_en).slice(0, 200), String(p.name_ar).slice(0, 200), String(p.desc_en || '').slice(0, 2000), String(p.desc_ar || '').slice(0, 2000), Number(p.price), p.compare_at ? Number(p.compare_at) : null, p.category_slug, p.image || '/images/placeholder.svg', Number(p.rating ?? 4.5), Number(p.reviews ?? 0), Number(p.stock ?? 0), p.featured ? 1 : 0, String(p.tags || ''), new Date().toISOString());
        return json({id, slug});
      }
      if (method === 'PATCH' && (m = path.match(/^\/admin\/products\/([^/]+)$/))) {
        const cur = (await Q(`SELECT * FROM ${T('products')} WHERE ws=$1 AND id=$2`, ws, m[1]))[0]; if (!cur) fail(404, {error: 'not_found'});
        const f = ['name_en', 'name_ar', 'desc_en', 'desc_ar', 'price', 'compare_at', 'category_slug', 'image', 'rating', 'reviews', 'stock', 'tags'].filter((k) => k in body);
        const vals = f.map((k) => (['price', 'compare_at', 'rating', 'reviews', 'stock'].includes(k) ? (body[k] === null || body[k] === '' ? null : Number(body[k])) : String(body[k] ?? '').slice(0, 2000)));
        const sets = [...f.map((k, i) => `${k}=$${i + 3}`), `featured=$${f.length + 3}`];
        await Q(`UPDATE ${T('products')} SET ${sets.join(',')} WHERE ws=$1 AND id=$2`, ws, m[1], ...vals, body.featured ? 1 : 0);
        return json({ok: true});
      }
      if (method === 'DELETE' && (m = path.match(/^\/admin\/products\/([^/]+)$/))) { await Q(`DELETE FROM ${T('products')} WHERE ws=$1 AND id=$2`, ws, m[1]); return json({ok: true}); }
      if (method === 'GET' && path === '/admin/coupons') return json((await Q(`SELECT code,type,value,min_subtotal,active,expires_at FROM ${T('coupons')} WHERE ws=$1 ORDER BY code`, ws)));
      if (method === 'POST' && path === '/admin/coupons') {
        if (!body.code || !body.type || !body.value) fail(400, {error: 'missing_fields'});
        await Q(`INSERT INTO ${T('coupons')} (ws,code,type,value,min_subtotal,active,expires_at) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (ws,code) DO NOTHING`, ws, String(body.code).toUpperCase().slice(0, 40), body.type === 'fixed' ? 'fixed' : 'percent', Number(body.value), Number(body.min_subtotal ?? 0), body.active === false ? 0 : 1, body.expires_at || null);
        return json({ok: true});
      }
      if (method === 'PATCH' && (m = path.match(/^\/admin\/coupons\/([^/]+)$/))) {
        const code = decodeURIComponent(m[1]);
        if (!(await Q(`SELECT 1 FROM ${T('coupons')} WHERE ws=$1 AND code=$2`, ws, code)).length) fail(404, {error: 'not_found'});
        const f = ['type', 'value', 'min_subtotal', 'expires_at'].filter((k) => k in body);
        const vals = f.map((k) => (k === 'type' ? (body[k] === 'fixed' ? 'fixed' : 'percent') : k === 'expires_at' ? body[k] || null : Number(body[k])));
        await Q(`UPDATE ${T('coupons')} SET ${[...f.map((k, i) => `${k}=$${i + 3}`), `active=$${f.length + 3}`].join(',')} WHERE ws=$1 AND code=$2`, ws, code, ...vals, body.active ? 1 : 0);
        return json({ok: true});
      }
      if (method === 'DELETE' && (m = path.match(/^\/admin\/coupons\/([^/]+)$/))) { await Q(`DELETE FROM ${T('coupons')} WHERE ws=$1 AND code=$2`, ws, decodeURIComponent(m[1])); return json({ok: true}); }
      fail(404, {error: 'not_found'});
    } catch (err: any) {
      if (err instanceof HttpError) return c.json(err.data, err.code as any);
      console.error(err); return c.json({error: 'server_error'}, 500);
    }
  });
  return app;
}
