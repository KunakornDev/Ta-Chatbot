// โหลดสคริปต์ของหน้าเว็บมาทดสอบใน Node: ไฟล์ข้อมูลอ่านจากดิสก์ ที่เหลือคุมด้วย net()
import { readFileSync, existsSync } from 'node:fs'; import vm from 'node:vm';
const ROOT = new URL('../', import.meta.url), at = p => new URL(p, ROOT);
export function page({ cards = null, net = () => { throw new Error('offline'); } } = {}) {
  const calls = [], store = new Map(), g = { console, URL, TextDecoder, TextEncoder, AbortController, AbortSignal, Intl, setTimeout, clearTimeout, atob, performance, structuredClone };
  g.localStorage = { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  g.fetch = async (u, o = {}) => { u = String(u); if (!/^https?:/.test(u)) { const p = at(u.split('?')[0]); if (!existsSync(p)) return { ok: false, status: 404, headers: new Headers() }; const s = readFileSync(p, 'utf8'); return { ok: true, status: 200, headers: new Headers(), json: async () => JSON.parse(s), text: async () => s }; } calls.push({ u, body: o.body && JSON.parse(o.body), headers: o.headers }); return net(u, o); };
  g.TA_CARDS = cards || {}; // คำตอบที่เตรียมไว้เปลี่ยนทุกคืน ชุดทดสอบจึงไม่ผูกกับของจริง
  g.window = g; g.globalThis = g; vm.createContext(g); for (const f of ['config.js', 'engine.js', 'replies.js', 'guide.js', 'mysite.js', 'research.js', 'brain.js', 'ai/tools.js', 'ai/verify.js', 'ai/providers.js', 'ai/memory.js', 'ai/agent.js']) vm.runInContext(readFileSync(at(f), 'utf8'), g, { filename: f });
  g.TaBot.load(JSON.parse(readFileSync(at('model.json'), 'utf8'))); g.Memory.load(); return Object.assign(g, { calls, store });
}
export const says = (text, x = {}) => async () => new Response(JSON.stringify({ model: 'test', choices: [{ message: { content: text }, finish_reason: 'stop', ...x }] }), { status: 200 });
export async function room(g, set = { brain: 'auto' }) { // ห้องแชทจำลอง ใช้ลำดับเดียวกับ chat.js
  await Promise.all([g.Research.ready(), g.Site.load(), g.Brain.warm()]); g.Memory.data.set = set; g.Memory.start(); let onSite = false; const bot = g.TaBot.create(g.TA_REPLIES, { site: (s, n) => g.Site.hit(s, n && onSite), known: s => g.Research.known(s), rnd: () => .4 });
  return async q => { const cmd = g.Memory.command(q); g.Memory.add({ w: 'me', t: q }); if (cmd) { g.Memory.add({ w: 'bot', t: cmd.say }); return { text: cmd.say, kind: 'memory' }; } const L = g.Memory.chat().msgs, prev = [...L].reverse().find(m => m.w === 'bot'), r = bot.reply(q); if (r.silent) return { text: '', kind: 'silent' };
    const a = await g.Agent.reply(q, { r, msgs: L.slice(0, -1), memory: g.Memory.data, prev: prev && prev.k, providers: bot.state.care ? [] : g.AI.list(set, g.CHAT_CONFIG), log: x => { (g.rejected = g.rejected || []).push(x); }, bubbles: () => { const c = r.chat && g.Brain.chat(q); return c ? [c] : r.bubbles; } });
    if (a.site) { onSite = true; g.Brain.reset(); g.Research.forget(); } else if (a.kind === 'know') onSite = false; const text = a.list ? a.list.join('\n') : a.text; bot.fromWeb('x', a.ask, a.site); g.Memory.add({ w: 'bot', t: text, k: a.kind }); return { ...a, text, intent: r.intent }; };
}
