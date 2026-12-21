import { requireAuth, login } from './auth/middleware.mjs';

const protectedPaths = ['/orders', '/account'];

export function handle(req, session) {
  const path = req.url.split('?')[0];
  if (req.method === 'POST' && path === '/login') {
    login(session, req.body.user);
    // BUG: reads a key the middleware never writes, so it always falls back to '/'.
    const target = session.redirectTo || '/';
    return { status: 302, location: target };
  }
  if (protectedPaths.includes(path)) {
    const r = requireAuth(req, session);
    if (!r.ok) return { status: 302, location: r.redirect };
  }
  return { status: 200, body: `page ${path}` };
}
