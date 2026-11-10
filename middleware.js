export const config = { runtime: 'edge' };

const COOKIE = 'mc_access';
const MAX_AGE = 60 * 60 * 24 * 30;

async function token(secret) {
  const data = new TextEncoder().encode('mc-site|' + secret);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function readCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}

function unlockAndGo(url, value) {
  const dest = new URL(url);
  dest.searchParams.delete('key');
  if (dest.pathname === '/__unlock') dest.pathname = '/';
  return new Response(null, {
    status: 303,
    headers: {
      Location: dest.pathname + dest.search + dest.hash,
      'Set-Cookie': `${COOKIE}=${value}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
      'Cache-Control': 'no-store',
    },
  });
}

function lockScreen(wrong) {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Modern Climate</title>
<style>
  :root{color-scheme:dark}
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0d0d;color:#f2f2f2;
       font-family:Helvetica,"Helvetica Neue",Arial,sans-serif;padding:24px}
  form{width:100%;max-width:340px;display:grid;gap:14px}
  h1{font-size:15px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;margin:0 0 6px}
  p{margin:0;font-size:14px;color:#9a9a9a;line-height:1.5}
  input{width:100%;padding:13px 14px;font:inherit;font-size:16px;color:#f2f2f2;background:#1a1a1a;
        border:1px solid #333;border-radius:6px}
  input:focus{outline:2px solid #f2f2f2;outline-offset:2px}
  button{padding:13px 14px;font:inherit;font-size:15px;font-weight:700;color:#0d0d0d;background:#f2f2f2;
         border:0;border-radius:6px;cursor:pointer}
  .err{color:#ff8a7a}
</style></head>
<body><form method="post" action="/__unlock">
  <h1>Modern Climate</h1>
  <p>This preview is private. Enter the password to continue.</p>
  ${wrong ? '<p class="err">That password didn\'t match. Try again.</p>' : ''}
  <label for="pw" style="position:absolute;left:-9999px">Password</label>
  <input id="pw" name="pw" type="password" autocomplete="current-password" autofocus required>
  <button type="submit">Enter</button>
</form></body></html>`;
  return new Response(html, {
    status: 401,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
}

export default async function middleware(request) {
  const password = process.env.SITE_PASSWORD;
  const linkKey = process.env.SITE_LINK_KEY;

  if (!password) {
    return new Response('Site is locked. Set SITE_PASSWORD in Vercel and redeploy.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' },
    });
  }

  const good = await token(password + '|' + (linkKey || ''));
  const url = new URL(request.url);

  if (readCookie(request, COOKIE) === good) return;

  const key = url.searchParams.get('key');
  if (linkKey && key && key === linkKey) return unlockAndGo(url, good);

  if (url.pathname === '/__unlock' && request.method === 'POST') {
    const form = await request.formData().catch(() => null);
    const pw = form ? String(form.get('pw') || '') : '';
    if (pw === password) return unlockAndGo(url, good);
    return lockScreen(true);
  }

  return lockScreen(false);
}
