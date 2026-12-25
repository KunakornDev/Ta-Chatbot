/* หน้าแชท: วาดข้อความ คิวข้อความ ประวัติ ตั้งค่า ส่วนที่คิดคำตอบอยู่ใน ai/agent.js */
{
const $ = id => document.getElementById(id), R = TA_REPLIES, CFG = window.CHAT_CONFIG, wait = ms => new Promise(r => setTimeout(r, ms)), calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, btn = (c, x, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
const log = $('log'), sea = $('sea'), t = $('t'), send = $('s'), SVG = (d, extra = '') => '<svg viewBox="0 0 24 24"><path d="' + d + '"/>' + extra + '</svg>', AV = '<svg viewBox="0 0 36 36"><circle cx="18" cy="14" r="6.5"/><path d="M5 36c0-8 6-12.5 13-12.5S31 28 31 36z"/></svg>';
let mem = Memory.load(), chat = null, bot = null, ready = false, gen = 0, busy = false, ctl = null, dots = null, lastW = '', lastDay = '', onSite = false; const queue = [];

/* ---------- วาดข้อความ ---------- */
const isEmo = s => /^(\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200d|\ufe0f){1,8}$/u.test(s) && !/\d/.test(s);
function toast(x) { const o = $('toast'); o.textContent = x; o.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { o.hidden = true; }, 2600); }
const down = () => { sea.scrollTop = sea.scrollHeight; }, near = () => sea.scrollHeight - sea.scrollTop - sea.clientHeight < 160;
const hm = ts => { const d = new Date(ts); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
const dayOf = ts => { const d = new Date(ts), a = new Date(), k = Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return k === 0 ? 'วันนี้' : k === 1 ? 'เมื่อวาน' : d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }); };
const safe = x => x && /^https?:\/\//.test(x.u), link = x => { const a = el('a', '', x.t); a.href = x.u; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
function shell(w) { const r = el('div', 'm ' + w + (w !== lastW ? ' first' : '')); if (w === 'bot') { const a = el('div', 'av'); a.innerHTML = AV; a.setAttribute('aria-hidden', 'true'); r.append(a); } return r; }
function body(r, b) { if (r.classList.contains('bot')) { const c = el('div', 'c'); c.append(el('div', 'who', CFG.label), b); r.append(c); } else r.append(b); }
function draw(m) {
  if (m.at && dayOf(m.at) !== lastDay) { lastDay = dayOf(m.at); log.append(el('div', 'day', lastDay)); lastW = ''; }
  const r = shell(m.w), b = el('div', 'b' + (isEmo(m.t) ? ' em' : '')); if (m.w === 'bot') Markdown.render(b, m.t); else b.textContent = m.t;
  const src = (Array.isArray(m.src) ? m.src : []).filter(safe); if (src.length) { const p = el('div', 'from', 'เอามาจาก '); src.forEach((x, i) => { if (i) p.append(i === src.length - 1 ? ' กับ ' : ', '); p.append(link(x)); }); p.append(' นะ'); b.append(p); }
  if (m.own) b.append(el('div', 'from', 'อันนี้ AI แต่งจากความรู้ของมันเอง ไม่มีที่มา เช็กอีกทีด้วย')); if (safe(m.go)) { const p = el('div', 'from'); p.append(link(m.go)); b.append(p); }
  if (m.retry) { const p = el('div', 'from'); p.append(btn('', 'ลองใหม่', () => { if (!busy) ask(m.retry); })); b.append(p); }
  body(r, b); if (m.at) r.append(el('time', '', hm(m.at))); log.append(r); lastW = m.w;
}
function add(m) { const stick = m.w === 'me' || near(); m.at = Date.now(); const was = chat.title; Memory.add(m); draw(m); if (stick) down(); if (chat.title !== was) listChats(); }
function typing(on, note) { const stick = near(); if (dots && on) { const e = dots.querySelector('em'); if (e.textContent !== (note || '')) e.textContent = note || ''; return; } if (dots) { dots.remove(); dots = null; } if (!on) return; dots = shell('bot'); const b = el('div', 'b ty'), s = el('span'); s.append(el('i'), el('i'), el('i')); b.append(s, el('em', '', note || '')); body(dots, b); dots.setAttribute('aria-hidden', 'true'); log.append(dots); if (stick) down(); }
const pace = x => calm() ? 60 : 260 + Math.min(1100, [...x].length * 32) * (.7 + Math.random() * .5);
async function speak(list, my, extra) { for (let i = 0; i < list.length; i++) { typing(true); await wait(pace(list[i])); if (my !== gen) return false; typing(false); add({ w: 'bot', t: list[i], ...(i === list.length - 1 ? extra : {}) }); } return true; }

/* ---------- คิดคำตอบ ---------- */
const MORE = /^(แล้ว)?(ต่อ|เล่าต่อ|ต่อเลย|อีก|มีอีกไหม|มีอีกมั้ย|ละเอียดกว่านี้|ขอละเอียด.*|เพิ่มเติม|ขยายความ|แล้วไงต่อ|ยังไงต่อ|ไงต่อ)(ครับ|คับ|ค่ะ|คะ|หน่อย|นะ|อะ|ดิ|สิ)*$/;
const brains = () => AI.list(mem.set, CFG), PRIV = () => { const b = mem.set.brain; return ['ต้าไม่เห็น แชทเก็บในเครื่อง{n}เอง', b === 'local' ? 'โมเดลก็รันในเครื่องนี้ มีแค่คำค้นที่ส่งไป Wikipedia กับ Google News' : b === 'off' ? 'มีแค่คำค้นที่ส่งไป Wikipedia กับ Google News' : b === 'own' ? 'แต่คำถามกับแชทล่าสุดส่งไปให้โมเดลที่ตั้งไว้ในเมนู' : 'แต่คำถามที่ต้องคิด จะส่งไปกับแชทล่าสุดให้โมเดลฟรีของ Pollinations กับ LLM7 ช่วยแต่ง อย่าพิมพ์เรื่องลับ หรือเลือกให้คิดในเครื่องได้ในเมนู']; };
async function think(q, my) {
  const cmd = Memory.command(q); if (cmd) { if (cmd.clear) bot.state.name = ''; drawFacts(); return speak([cmd.say], my, {}); }
  const L = Memory.chat().msgs, prev = [...L].reverse().find(m => m.w === 'bot'), r = bot.reply(q); if (r.intent === 'chat_privacy') r.bubbles = PRIV().map(x => x.replace(/\{n\}/g, bot.state.name || 'คุณ')); mem.name = bot.state.name || mem.name; Memory.save(); if (r.silent) return;
  typing(true); ctl = new AbortController(); send.classList.add('stop'); buttons(); const pre = r.pre ? speak([r.pre], my, {}) : null; if (pre && !await pre) return;
  const a = await Agent.reply(q, { r, msgs: L.slice(0, -1), memory: mem, prev: prev && prev.k, providers: bot.state.care ? [] : brains(), signal: ctl.signal, status: s => { if (my === gen) typing(true, s); }, more: onSite && MORE.test(q.trim()) ? () => Site.more().catch(() => null) : null,
    bubbles: () => { const c = r.chat && Brain.chat(q); return c ? [c] : r.bubbles; }, log: x => { console.debug('ตรวจไม่ผ่าน', x); if (/[?&]debug/.test(location.search)) add({ w: 'bot', t: 'ตรวจไม่ผ่าน: ' + x.why + '\n' + x.text, k: 'debug', sys: 1 }); } }).catch(e => { console.error(e); return { text: R.webFail.other.join('\n'), error: true, retry: true }; });
  ctl = null; if (my !== gen) return; typing(false); if (a.stopped) return add({ w: 'bot', t: 'Ok หยุดละ' }); if (a.list) return speak(a.list, my, {});
  if (a.site) { onSite = true; Brain.reset(); Research.forget(); } else if (a.kind === 'know') onSite = false;
  const text = a.kind === 'know' && !a.by ? bot.fromWeb(a.text, a.ask, a.site) : a.text; if (a.by || a.kind !== 'know') bot.fromWeb('x', false, a.site);
  const seen = new Set(), src = (a.src || []).filter(safe).map(s => ({ u: String(s.u), t: String(s.t || 'ที่มา').slice(0, 60) })).filter(s => !seen.has(s.t) && seen.add(s.t)).slice(0, 3);
  add({ w: 'bot', t: text || R.webFail.other[0], ...(a.kind ? { k: a.kind } : {}), ...(src.length && !a.miss ? { src } : {}), ...(a.own ? { own: 1 } : {}), ...(a.go ? { go: a.go } : {}), ...(a.retry ? { retry: q } : {}) });
}
async function pump() {
  if (busy || !ready) return; busy = true; const my = gen; while (queue.length && my === gen) { await think(queue.shift(), my).catch(e => { console.error(e); typing(false); if (my === gen) add({ w: 'bot', t: 'มีบางอย่างพังอะ ลองใหม่อีกที', error: 1 }); }); } if (my === gen) { busy = false; send.classList.remove('stop'); buttons(); if (queue.length) pump(); }
}
function ask(x) { x = String(x).replace(/\u0000/g, '').trim().slice(0, 8000); if (!x) return; if (/^(ล้างแชท|แชทใหม่|clear chat|new chat)$/i.test(x)) return fresh(); add({ w: 'me', t: x }); if (ctl && /^(ไม่ต้อง|พอ|หยุด|ช่างมัน|ยกเลิก|stop|cancel)/i.test(x)) return ctl.abort(); queue.push(x); pump(); }
const buttons = () => { const stop = send.classList.contains('stop') && !!ctl && !t.value.trim(); send.classList.toggle('stop', busy && !!ctl && !t.value.trim()); send.disabled = !t.value.trim() && !(busy && ctl); send.setAttribute('aria-label', busy && ctl && !t.value.trim() ? 'หยุด' : 'ส่ง'); };
function grow() { t.style.height = 'auto'; t.style.height = Math.min(168, t.scrollHeight) + 'px'; buttons(); }
$('f').onsubmit = e => { e.preventDefault(); if (!t.value.trim()) { if (ctl) ctl.abort(); return; } const x = t.value; t.value = ''; grow(); ask(x); t.focus(); };
t.oninput = grow; t.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover)').matches) { e.preventDefault(); $('f').requestSubmit(); } };

/* ---------- ห้องแชท ---------- */
function show(c) {
  gen++; queue.length = 0; if (ctl) ctl.abort(); ctl = null; typing(false); busy = false; send.classList.remove('stop'); chat = c; onSite = false; lastW = lastDay = ''; log.textContent = ''; Site.reset(); Brain.reset(); Research.reset();
  bot = TaBot.create(R, { site: (s, n) => Site.hit(s, n && onSite), known: s => Research.known(s), name: mem.name || '', mem: {} }); bot.state.asked = !!mem.asked; c.msgs.forEach(draw); down(); listChats(); side(false); buttons();
}
const fresh = () => { const c = Memory.chat(); show(c && !c.msgs.length ? c : Memory.start()); };
function listChats() {
  const B = $('chats'); B.textContent = ''; const L = mem.chats.filter(c => c.msgs.length).sort((a, b) => b.at - a.at); if (!L.length) B.append(el('p', 'soft', 'ยังไม่มีแชท'));
  for (const c of L) { const r = el('div', 'ch' + (c.id === mem.cur ? ' on' : '')), o = btn('', null, () => show(Memory.open(c.id))); o.append(el('span', '', c.title || 'แชทใหม่'), el('small', '', dayOf(c.at) + ' ' + hm(c.at))); if (c.id === mem.cur) o.setAttribute('aria-current', 'true');
    const x = btn('ic', null, () => { if (!x.dataset.c) { x.dataset.c = 1; x.className = 'ic sure'; x.textContent = 'ลบเลย'; setTimeout(() => { if (x.isConnected) listChats(); }, 3000); return; } const here = c.id === mem.cur; Memory.remove(c.id); here ? show(Memory.start()) : listChats(); }); x.innerHTML = SVG('M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12'); x.setAttribute('aria-label', 'ลบแชท ' + (c.title || '')); r.append(o, x); B.append(r); }
}
function side(on) { $('side').classList.toggle('open', on); $('shade').hidden = !on; if (on) $('sclose').focus(); }
$('hmenu').onclick = () => { listChats(); side(true); }; $('sclose').onclick = $('shade').onclick = () => side(false); $('hnew').onclick = $('snew').onclick = () => { fresh(); t.focus(); }; addEventListener('keydown', e => { if (e.key === 'Escape') side(false); });

/* ---------- ตั้งค่า ---------- */
const S = $('set'); S.querySelector('[data-x]').onclick = () => S.close(); S.onclick = e => { if (e.target === S) S.close(); }; $('sset').onclick = () => { side(false); drawSet(); S.showModal(); };
const pickBrain = b => { mem.set.brain = b; Memory.save(); drawSet(); };
function field(p, name, val, type, on, ph) { const l = el('label', '', name), i = el('input'); i.type = type; i.value = val || ''; i.placeholder = ph || ''; i.autocomplete = 'off'; i.spellcheck = false; i.id = 'f' + Math.random().toString(36).slice(2, 8); l.htmlFor = i.id; i.onchange = () => { on(i.value.trim()); Memory.save(); }; p.append(l, i); return i; }
let boot = { p: -1 };
function drawSet() {
  const B = $('brains'); B.textContent = ''; const o = mem.set.own || {}, models = CFG.local.filter(m => m.url), cur = models.find(m => m.id === mem.set.localId) || models[0];
  const opt = (id, name, more) => { const d = el('div', 'opt'), i = el('input'), l = el('label', '', name), m = el('div', 'more'); i.type = 'radio'; i.name = 'brain'; i.id = 'b-' + id; i.checked = mem.set.brain === id; l.htmlFor = i.id; i.onchange = () => pickBrain(id); more(m, i.checked); d.append(i, l, m); B.append(d); };
  opt('auto', 'อัตโนมัติ', m => m.append(CFG.proxy ? 'ใช้โมเดลบนเซิร์ฟเวอร์ของต้า คำถามกับแชทล่าสุดจะถูกส่งไปที่นั่น' : 'ใช้คำตอบที่เตรียมไว้ก่อน เรื่องที่ต้องคิดส่งให้โมเดลฟรีออนไลน์ (' + CFG.free.map(f => f.name).join(', ') + ') ตอบได้ราวนาทีละข้อ'));
  if (cur) opt('local', 'คิดในเครื่องนี้', (m, on) => {
    m.append('โหลดโมเดลครั้งเดียว แล้วใช้ได้ไม่จำกัด แชทไม่ออกจากเครื่อง เหมาะกับคอม มือถือส่วนใหญ่แรมไม่พอ'); if (!on) return; const s = el('select'); s.setAttribute('aria-label', 'โมเดล'); models.forEach(x => { const p = el('option', '', x.name + ' โหลด ' + (x.mb / 1000).toFixed(1) + ' GB ' + (x.note || '')); p.value = x.id; p.selected = x === cur; s.append(p); }); s.onchange = () => { mem.set.localId = s.value; Memory.save(); boot = { p: -1 }; drawSet(); }; m.append(s);
    const L = AI.local(cur); if (boot.p >= 0 && boot.p < 1) { const g = el('progress'); g.max = 1; g.value = boot.p; g.setAttribute('aria-label', 'กำลังโหลดโมเดล'); m.append(el('p', '', 'กำลังโหลด ' + Math.floor(boot.p * 100) + '% อย่าเพิ่งปิดหน้านี้'), g); } else if (L.ready()) m.append(el('p', '', 'พร้อมใช้แล้ว')); else { if (boot.err) m.append(el('p', '', boot.err)); const w = el('div', 'row'); w.append(btn('pri', 'โหลดโมเดล', () => loadModel(cur)), btn('sec', 'ลบไฟล์โมเดล', async () => { await L.forget().catch(() => {}); toast('ลบแล้ว'); })); m.append(w); } });
  opt('own', 'ใช้โมเดลของตัวเอง', (m, on) => {
    m.append('ต่อกับ Ollama ในคอม หรือใช้คีย์ของ Gemini, Groq, OpenRouter คีย์อยู่ในเครื่องนี้เท่านั้น'); if (!on) return; const s = el('select'); s.setAttribute('aria-label', 'ผู้ให้บริการ'); CFG.presets.forEach(p => { const x = el('option', '', p.name); x.value = p.id; x.selected = p.id === o.preset; s.append(x); }); m.append(s);
    const use = id => { const p = CFG.presets.find(p => p.id === id); mem.set.own = { preset: id, url: p.url, model: p.model, key: '' }; Memory.save(); drawSet(); }; s.onchange = () => use(s.value); if (!o.preset) return use(CFG.presets[0].id); const p = CFG.presets.find(p => p.id === o.preset) || CFG.presets[0];
    if (p.id === 'custom' || p.id === 'ollama') field(m, 'ที่อยู่', o.url, 'url', v => { o.url = v; }, 'https://.../v1/chat/completions'); field(m, 'ชื่อโมเดล', o.model, 'text', v => { o.model = v; }); if (p.key) { field(m, 'คีย์', o.key, 'password', v => { o.key = v; }); if (p.get) { const a = el('p'); a.append(link({ t: 'ขอคีย์ฟรีที่ ' + p.name, u: p.get })); m.append(a); } }
    const w = el('div', 'row'), out = el('p'); w.append(btn('pri', 'ทดสอบ', async e => { e.target.disabled = true; out.textContent = 'กำลังลอง'; try { const [x] = brains(); if (!x) throw new AI.AIError('none'); const r = await x.chat([{ role: 'user', content: 'ตอบคำเดียวว่า พร้อม' }], { max: 60, timeout: 30000 }); out.textContent = 'ใช้ได้ ตอบมาว่า ' + r.text.trim().slice(0, 60); } catch (x) { out.textContent = { auth: 'คีย์ไม่ถูกต้อง', network: 'ต่อไม่ได้ ถ้าเป็น Ollama ต้องเปิดโปรแกรมและตั้ง OLLAMA_ORIGINS ให้เว็บนี้', limit: 'โควตาหมด รอสักพัก', timeout: 'ช้าเกินไป', none: 'ยังไม่ได้ใส่ที่อยู่' }[x.kind] || 'ใช้ไม่ได้ ' + String(x.message).slice(0, 120); } e.target.disabled = false; })); m.append(w, out); });
  opt('off', 'ไม่ใช้ AI', m => m.append('ตอบจากคำตอบที่เตรียมไว้ เว็บของต้า และที่ค้นมาเท่านั้น')); drawFacts();
}
async function threads() { // ใช้ CPU หลายคอร์ได้เมื่อหน้าเว็บแยกตัว ครั้งแรกต้องโหลดหน้าใหม่หนึ่งรอบ
  if (window.crossOriginIsolated || !('serviceWorker' in navigator) || sessionStorage.getItem('tachat.iso')) return; try { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; sessionStorage.setItem('tachat.iso', '1'); Memory.flush(); location.reload(); await new Promise(() => {}); } catch (e) { console.debug('ใช้คอร์เดียว', e); }
}
async function loadModel(m) { boot = { p: 0 }; drawSet(); let last = 0; try { await threads(); const q = navigator.storage && await navigator.storage.estimate().catch(() => null); if (q && q.quota - q.usage < m.mb * 1e6 && !(await AI.cached(m))) throw new Error('storage quota'); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); await AI.local(m).load(p => { boot.p = Math.min(p, .999); if (Date.now() - last > 400) { last = Date.now(); if (S.open) drawSet(); } }); boot = { p: 1 }; toast('โมเดลพร้อมใช้แล้ว'); } catch (e) { console.error(e); boot = { p: -1, err: /quota|space|storage/i.test(e.message) ? 'พื้นที่ในเครื่องไม่พอ' : /memory|alloc|OOM/i.test(e.message) ? 'แรมเครื่องนี้ไม่พอ ลองตัวที่เล็กกว่า' : 'โหลดไม่สำเร็จ ลองใหม่ได้ มันจะโหลดต่อจากเดิม' }; } if (S.open) drawSet(); }
function drawFacts() { const U = $('facts'); U.textContent = ''; const L = [...(mem.name ? [['ชื่อ ' + mem.name, () => { mem.name = ''; bot.state.name = ''; }]] : []), ...mem.facts.map(f => [f, () => { mem.facts = mem.facts.filter(x => x !== f); }])]; if (!L.length) U.append(el('li', 'none', 'ยังไม่มี')); for (const [x, f] of L) { const l = el('li'); l.append(el('span', '', x)); const b = btn('ic', null, () => { f(); Memory.save(); drawFacts(); }); b.innerHTML = SVG('M6 6l12 12M18 6L6 18'); b.setAttribute('aria-label', 'ลืม ' + x); l.append(b); U.append(l); } }
$('wipe').onclick = e => { const b = e.target; if (!b.dataset.c) { b.dataset.c = 1; b.textContent = 'แตะอีกครั้งเพื่อลบทั้งหมด'; setTimeout(() => { delete b.dataset.c; b.textContent = 'ลบแชทและความจำทั้งหมด'; }, 3000); return; } Memory.wipe(); mem = Memory.data; show(Memory.start()); S.close(); toast('ลบแล้ว'); };

/* ---------- เริ่ม ---------- */
async function start() {
  t.focus({ preventScroll: true }); show((mem.cur && Memory.chat()) || Memory.start()); Research.warm(); Brain.warm(); Site.load(); addEventListener('pagehide', Memory.flush);
  for (let i = 0; i < 3; i++) try { const r = await fetch('model.json?v=dev'); if (!r.ok) throw 0; TaBot.load(await r.json()); ready = true; break; } catch (e) { await wait(900 * (i + 1)); }
  if (!ready) return toast('โหลดบอทไม่ขึ้น ลองเปิดหน้านี้ใหม่'); if (mem.set.brain === 'local') { const m = CFG.local.find(l => l.url && l.id === mem.set.localId) || CFG.local.find(l => l.url); if (m && (await AI.cached(m) || sessionStorage.getItem('tachat.iso'))) loadModel(m); } pump();
}
start();
}
