// Auth middleware: protects routes and remembers where the user wanted to go.
export function requireAuth(req, session) {
  if (session.user) return { ok: true };
  // BUG: returnTo is only stored for paths without a query string,
  // so deep links like /orders?id=7 lose their destination.
  if (!req.url.includes('?')) session.returnTo = req.url;
  return { ok: false, redirect: '/login' };
}

export function login(session, user) {
  session.user = user;
}
