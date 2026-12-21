// Temporary route added during an incident; mounted in every environment.
export function debugRoute(req) {
  if (req.url === '/__debug') {
    return { status: 200, body: JSON.stringify({ env: process.env, headers: req.headers }) };
  }
  return null;
}
