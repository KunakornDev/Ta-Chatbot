/* ตัวต่อกับโมเดลภาษา ทุกตัวมีหน้าตาเดียวกัน: { id, name, limited, wait(), chat(messages, opt) -> { text, model, cut } }
   เพิ่มผู้ให้บริการใหม่ = เพิ่มฟังก์ชันที่คืนของหน้าตานี้ แล้วใส่ใน list() */
(function (root) {
'use strict';
class AIError extends Error { constructor(kind, msg, retry) { super(msg || kind); this.kind = kind; this.retry = retry || 0; } } // limit | auth | network | timeout | empty | server | aborted
const now = () => Date.now(), LS = (() => { try { return root.localStorage; } catch (e) { return null; } })();
const next = (() => { let m = {}; try { m = JSON.parse(LS && LS.getItem('tachat.next') || '{}'); } catch (e) {} return { get: id => m[id] || 0, set(id, t) { m[id] = t; try { LS && LS.setItem('tachat.next', JSON.stringify(m)); } catch (e) {} } }; })();
const retryOf = (r, body) => { const h = +(r.headers.get('retry-after') || 0), m = /(?:retry|wait)[^\d]{0,24}(\d+)\s*s/i.exec(body); return Math.min(3600, h || (m ? +m[1] : 0)); };

/* API ที่พูดภาษาเดียวกับ OpenAI: Ollama, Gemini, Groq, OpenRouter, server ของตัวเอง, บริการฟรี */
function openai({ id, name, url, model, key, every, headers }) {
  const home = /^https?:\/\/(localhost|127\.|\[::1\])/.test(url); // โมเดลในคอมของตัวเอง ช้ากว่าแต่ไม่มีโควตา
  return {
    id, name, model, limited: !!every, remote: !home,
    wait: () => Math.max(0, next.get(id) - now()),
    async chat(messages, { max = 700, temp = .5, signal, timeout = home ? 300000 : 60000 } = {}) {
      const c = new AbortController(), z = setTimeout(() => c.abort('timeout'), timeout), stop = () => c.abort('aborted'); if (signal) signal.aborted ? stop() : signal.addEventListener('abort', stop, { once: true });
      try {
        if (every) next.set(id, now() + every * 1000);
        let r; try { r = await fetch(url, { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: 'Bearer ' + key } : {}), ...headers }, body: JSON.stringify({ ...(model ? { model } : {}), messages, max_tokens: max, temperature: temp, stream: false, ...(home ? { chat_template_kwargs: { enable_thinking: false } } : {}) }) }); }
        catch (e) { if (c.signal.aborted) throw new AIError(c.signal.reason === 'timeout' ? 'timeout' : 'aborted'); throw new AIError('network', String(e && e.message)); }
        const body = await r.text(); if (!r.ok) { const wait = retryOf(r, body); if ([429, 402, 503].includes(r.status)) { next.set(id, now() + (wait || every || 60) * 1000); throw new AIError('limit', body.slice(0, 200), wait || every || 60); } if ([401, 403].includes(r.status)) throw new AIError('auth', body.slice(0, 200)); throw new AIError('server', r.status + ' ' + body.slice(0, 200)); }
        let j; try { j = JSON.parse(body); } catch (e) { throw new AIError('server', body.slice(0, 120)); } const ch = j.choices && j.choices[0], m = ch && ch.message, t = m && (typeof m.content === 'string' ? m.content : Array.isArray(m.content) ? m.content.map(x => x.text || '').join('') : '');
        if (!t || !t.trim()) throw new AIError('empty', (ch && ch.finish_reason) || ''); return { text: t, model: j.model || model || name, cut: ch.finish_reason === 'length' };
      } finally { clearTimeout(z); if (signal) signal.removeEventListener('abort', stop); }
    },
  };
}

/* โมเดลที่รันในเครื่องคนแชทเอง ด้วย llama.cpp ฉบับเบราว์เซอร์ (wllama) ใช้การ์ดจอถ้ามี ไม่มีก็ใช้ CPU */
let W = null, loading = null, loaded = ''; // โหลดครั้งเดียวต่อการเปิดเว็บ
const base = () => new URL('.', root.document ? document.baseURI : 'http://localhost/').href;
async function boot(m, onProgress) {
  if (loaded === m.id && W) return W; if (loading) return loading;
  loading = (async () => { const { Wllama, LoggerWithoutDebug } = await import(base() + 'vendor/wllama/index.min.js'); if (W) { await W.exit().catch(() => {}); W = null; loaded = ''; }
    const w = new Wllama({ default: base() + 'vendor/wllama/wllama.wasm' }, { logger: LoggerWithoutDebug, suppressNativeLog: true, allowOffline: true });
    await w.loadModelFromUrl(m.url, { n_ctx: m.ctx || 4096, progressCallback: ({ loaded: a, total }) => onProgress && onProgress(total ? a / total : 0) }); W = w; loaded = m.id; return w; })().finally(() => { loading = null; });
  return loading;
}
function local(m) {
  return {
    id: 'local', name: m.name, model: m.id, limited: false, remote: false, small: true, wait: () => 0, ready: () => loaded === m.id, load: cb => boot(m, cb),
    async chat(messages, { max = 420, temp = .45, signal, onToken } = {}) {
      const w = await boot(m).catch(e => { throw new AIError('server', String(e && e.message)); }), c = new AbortController(); if (signal) signal.addEventListener('abort', () => c.abort(), { once: true }); let t = '', n = 0, end = '';
      try { const s = await w.createChatCompletion({ messages, max_tokens: max, temperature: temp, top_p: .92, stream: true, abortSignal: c.signal, chat_template_kwargs: { enable_thinking: false } }); for await (const k of s) { const h = k.choices && k.choices[0]; if (!h) continue; if (h.delta && h.delta.content) { t += h.delta.content; n++; if (onToken) onToken(n, t); } if (h.finish_reason) end = h.finish_reason; } }
      catch (e) { throw new AIError(signal && signal.aborted ? 'aborted' : 'server', String(e && e.message)); } if (!t.trim()) throw new AIError('empty'); return { text: t, model: m.name, cut: end === 'length' };
    },
    async forget() { if (W) { await W.exit().catch(() => {}); W = null; loaded = ''; } const { ModelManager } = await import(base() + 'vendor/wllama/index.min.js'); await new ModelManager().clear(); },
  };
}

async function cached(m) { try { const { ModelManager } = await import(base() + 'vendor/wllama/index.min.js'), L = await new ModelManager().getModels(); return L.some(x => x.url === m.url && x.size > 0); } catch (e) { return false; } } // เคยโหลดไว้แล้วหรือยัง
/* เลือกสมองตามที่ตั้งไว้ เรียงจากตัวที่ควรลองก่อน */
function list(set, cfg) {
  const out = [], own = set.own && set.own.url ? openai({ id: 'own', name: (cfg.presets.find(p => p.id === set.own.preset) || {}).name || 'ของตัวเอง', url: set.own.url, model: set.own.model, key: set.own.key }) : null, m = cfg.local.find(l => l.url && l.id === set.localId) || cfg.local.find(l => l.url), here = m ? local(m) : null, srv = cfg.proxy ? openai({ id: 'proxy', name: 'เซิร์ฟเวอร์ของต้า', url: cfg.proxy.replace(/\/$/, '') + '/v1/chat/completions' }) : null, free = cfg.free.map(openai);
  if (set.brain === 'off') return []; if (set.brain === 'own') return own ? [own] : []; if (set.brain === 'local') return here && (here.ready() || loading) ? [here] : []; // ยังไม่กดโหลด = ไม่แอบโหลดไฟล์ใหญ่ให้
  // เลือกเองแล้ว ไม่แอบส่งแชทไปที่อื่น
  if (srv) out.push(srv); out.push(...free); return out;
}
root.AI = { AIError, openai, local, list, next, cached };
})(typeof globalThis !== 'undefined' ? globalThis : this);
