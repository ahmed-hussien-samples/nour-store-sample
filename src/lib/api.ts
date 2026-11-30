import { mockRequest } from './mockServer';
// Demo mode: no network backend. Every call is answered in the browser (see mockServer.ts).
const req = (path: string, opts: RequestInit = {}) => mockRequest(path, opts);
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
