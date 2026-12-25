/* เซิร์ฟเวอร์เล็กๆ คั่นระหว่างหน้าเว็บกับโมเดล คีย์อยู่ที่นี่ ไม่หลุดไปในเบราว์เซอร์
   ค่าเริ่มต้นใช้ Workers AI ของ Cloudflare (ไม่ต้องมีคีย์) ถ้าตั้ง API_URL กับ API_KEY จะไปใช้โมเดลของเจ้านั้นแทน
   ไม่เก็บข้อความใดๆ */
const MAX_MESSAGES = 24, MAX_CHARS = 16000, MAX_TOKENS = 1200, PER_MINUTE = 12, hits = new Map();
export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '', allow = (env.ALLOWED_ORIGINS || 'https://kunakorndev.github.io').split(',').map(s => s.trim()), ok = allow.includes(origin), cors = { 'Access-Control-Allow-Origin': ok ? origin : allow[0], 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' };
    const send = (status, body, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors, ...extra } }), fail = (status, message, extra) => send(status, { error: { message } }, extra);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors }); if (req.method === 'GET' && new URL(req.url).pathname === '/') return new Response('ta-chatbot พร้อมใช้', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); if (!ok) return fail(403, 'origin not allowed'); if (req.method !== 'POST' || new URL(req.url).pathname !== '/v1/chat/completions') return fail(404, 'not found');
    const ip = req.headers.get('CF-Connecting-IP') || '-', now = Date.now(), L = (hits.get(ip) || []).filter(t => now - t < 60000); if (L.length >= PER_MINUTE) return fail(429, 'too many requests, retry in ' + Math.ceil((60000 - now + L[0]) / 1000) + 's', { 'Retry-After': '30' }); L.push(now); hits.set(ip, L); if (hits.size > 5000) hits.clear();
    let b; try { b = JSON.parse(await req.text()); } catch (e) { return fail(400, 'bad json'); }
    const M = Array.isArray(b.messages) ? b.messages.slice(-MAX_MESSAGES).filter(m => m && ['system', 'user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content.trim()).map(m => ({ role: m.role, content: m.content })) : []; if (!M.length || M[M.length - 1].role !== 'user') return fail(400, 'messages required'); if (M.reduce((n, m) => n + m.content.length, 0) > MAX_CHARS) return fail(413, 'too long');
    const max = Math.min(MAX_TOKENS, Math.max(16, +b.max_tokens || 500)), temperature = Math.min(1.2, Math.max(0, Number.isFinite(+b.temperature) ? +b.temperature : .5));
    try {
      if (env.API_URL) { const r = await fetch(env.API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.API_KEY }, body: JSON.stringify({ model: env.API_MODEL, messages: M, max_tokens: max, temperature }) }), t = await r.text(); if (!r.ok) return fail(r.status === 429 ? 429 : 502, 'model ' + r.status, r.headers.get('Retry-After') ? { 'Retry-After': r.headers.get('Retry-After') } : {}); const j = JSON.parse(t); return send(200, { model: j.model, choices: j.choices }); }
      const model = env.AI_MODEL || '@cf/google/gemma-4-26b-a4b-it', r = await env.AI.run(model, { messages: M, max_tokens: max, temperature, chat_template_kwargs: { enable_thinking: false } }), c = r.choices && r.choices[0], text = c ? c.message.content : r.response; if (!text) return fail(502, 'empty'); return send(200, { model, choices: [{ message: { role: 'assistant', content: text }, finish_reason: (c && c.finish_reason) || 'stop' }] });
    } catch (e) { const s = String(e && e.message); return /neurons|limit|quota|429/i.test(s) ? fail(429, 'daily quota reached', { 'Retry-After': '1800' }) : fail(502, 'model error'); }
  },
};
