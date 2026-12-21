import { debugRoute } from './debug.mjs';
import { confirmationMessage } from './booking/confirm.mjs';

export function handle(req) {
  const dbg = debugRoute(req);
  if (dbg) return dbg;
  if (req.url.startsWith('/booking/')) {
    const id = req.url.split('/')[2];
    return { status: 200, body: confirmationMessage({ id, date: new Date(2026, 11, 24) }) };
  }
  return { status: 404, body: 'not found' };
}
