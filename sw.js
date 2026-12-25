/* เปิดให้โมเดลในเครื่องใช้ CPU ได้หลายคอร์: GitHub Pages ตั้ง header เองไม่ได้ จึงเติมให้ตรงนี้ ใช้เฉพาะคนที่เลือก "คิดในเครื่องนี้" */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { const r = e.request; if (new URL(r.url).origin !== location.origin || (r.cache === 'only-if-cached' && r.mode !== 'same-origin')) return; e.respondWith(fetch(r).then(x => { if (!x.status) return x; const h = new Headers(x.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp'); return new Response(x.body, { status: x.status, statusText: x.statusText, headers: h }); })); });
