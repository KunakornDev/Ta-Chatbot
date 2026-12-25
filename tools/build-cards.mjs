// เขียนคำตอบเตรียมไว้ล่วงหน้า ให้บอทตอบได้ลื่นโดยไม่ต้องเรียก AI ตอนแชท
//   node tools/build-cards.mjs write <ลำดับ> <จำนวนเครื่อง> <นาที>   อ่านหน้า Wikipedia แล้วให้โมเดลเปิดที่รันบนเครื่องของ GitHub เองสรุป -> out/cards-<ลำดับ>.json
//   node tools/build-cards.mjs merge <โฟลเดอร์>                     รวมผลเข้า data/cards
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { get } from './build-data.mjs';
const ROOT = new URL('../', import.meta.url), at = p => new URL(p, ROOT), PER = 50, TARGET = 5000, LLM = process.env.LLM || 'http://127.0.0.1:8080/v1/chat/completions';
const nk = s => String(s || '').toLowerCase().normalize('NFC').replace(/[\s\-_.,'’"“”()/:]+/g, ''), json = p => existsSync(at(p)) ? JSON.parse(readFileSync(at(p), 'utf8')) : null;
const rows = f => readFileSync(new URL(f, import.meta.url), 'utf8').split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#');

/* ---------- จะเขียนเรื่องไหนบ้าง ---------- */
// ไม่ให้โมเดลเขียนเรื่องพระราชวงศ์ การเมืองที่ยังเห็นต่าง บุคคลที่ยังมีชีวิต เรื่องเพศ อาวุธ ยาเสพติด การทำร้ายตัวเอง: บอทจะพาไปอ่านต้นทางแทน
export const ROYAL = /พระบาทสมเด็จ|สมเด็จ(พระ|เจ้าฟ้า|กรม)|พระองค์เจ้า|หม่อมเจ้า|ทูลกระหม่อม|เจ้าคุณพระ|เจ้าจอม|พระราช|ราชวงศ์จักรี|พระมหากษัตริย์|กษัตริย์ไทย|รัชกาลที่|พระบรม|มกุฎราช/;
const NOPE = /ฆ่าตัวตาย|ทำร้ายตัวเอง|ร่วมเพศ|ลามก|โป๊|ข่มขืน|วัตถุระเบิด|ระเบิดแสวงเครื่อง|เมทแอมเฟตามีน|โคเคน|เฮโรอีน|ก่อการร้าย|สังหารหมู่|พันธุฆาต|รัฐประหาร|เลือกตั้ง|พรรค|นายกรัฐมนตรี|ผู้ชุมนุม|การประท้วง|ความขัดแย้ง|กฎหมายอาญา มาตรา/;
const PERSON = /เกิด(?!จาก|ขึ้น|การ|เป็น|ความ|อาการ|ใน|กับ|ได้|แผล|โรค)(วันที่|เมื่อ|ที่|ปี)?|นามเดิม|ชื่อเล่น|ชื่อจริง|^.{0,120}(เป็น|คือ)(อดีต)?(นักแสดง|นักร้อง|นักการเมือง|นางแบบ|นายแบบ|พิธีกร|ยูทูบเบอร์|นักฟุตบอล|นักกีฬา|นักธุรกิจ|นักวอลเลย์บอล|ผู้กำกับ|แร็ปเปอร์)/;
const LATER = /ละครโทรทัศน์|ภาพยนตร์|ซีรีส์|รายการโทรทัศน์|อัลบั้ม|ซิงเกิล|วิดีโอเกม|สโมสร|ตำบล|อำเภอ|เทศบาล|สถานีรถไฟ|เผ่าพันธุ์|รายชื่อ/;
export const calls = {}; // ชื่อที่คนเรียกกัน -> ชื่อเรื่อง
export function plan() { // [ {k: ชื่อเรื่องที่ใช้ในคลัง, en} ] เรียงจากที่คนน่าจะถามที่สุด
  const L = readFileSync(at('data/know/index.txt'), 'utf8').split('\n').map((l, i) => { const [t, e, a] = l.split('\t'); return { t, e: e || '', a: a ? a.split('|') : [], i }; }), M = new Map(); L.forEach((x, i) => [x.t, x.e, ...x.a].forEach(k => { k = nk(k); if (k && !M.has(k)) M.set(k, i); }));
  const out = [], seen = new Set(), add = (t, en, x) => { if (!seen.has(t) && !ROYAL.test(t) && !NOPE.test(t)) { seen.add(t); out.push({ t, en, ...x }); } };
  for (const r of rows('topics.txt')) { const [head, al] = r.split('~'), [n, en] = head.split('='), i = M.get(nk(n)); if (al) for (const k of al.split(',')) calls[k.trim()] = i != null ? L[i].t : n; if (i != null) add(L[i].t, L[i].e, { sure: 1 }); else if (en) add(n, en, { sure: 1, own: 1 }); }
  const text = new Map(), intro = i => { const n = Math.floor(i / 100); if (!text.has(n)) text.set(n, json('data/know/' + n + '.json') || []); return (text.get(n)[i % 100] || ['', ''])[1]; }, late = [];
  for (const x of L) { const s = intro(x.i); if (!x.e || PERSON.test(s) || ROYAL.test(s.slice(0, 160)) || NOPE.test(x.t + ' ' + s.slice(0, 120)) || s.length < 160) continue; if (LATER.test(x.t + ' ' + s.slice(0, 160))) late.push(x); else add(x.t, x.e); } for (const x of late) add(x.t, x.e);
  return out;
}
/* ---------- อ่านหน้าเว็บ ---------- */
const page = async (l, t) => { const r = await get('https://' + l + '.wikipedia.org/w/api.php?format=json&formatversion=2&action=query&prop=extracts%7Cpageprops&ppprop=disambiguation&explaintext=1&redirects=1&titles=' + encodeURIComponent(t)), p = ((r && r.query) || {}).pages; return p && p[0] && !p[0].missing && p[0].extract && !(p[0].pageprops && 'disambiguation' in p[0].pageprops) ? { l, t: p[0].title, x: p[0].extract } : null; };
const END = /^(อ้างอิง|ดูเพิ่ม|แหล่งข้อมูล|เชิงอรรถ|บรรณานุกรม|หมายเหตุ|สมุดภาพ|References|See also|Notes|External|Further|Bibliography|Sources|Gallery)/i;
function sections(x) { const S = [{ h: '', x: '' }]; for (const l of x.split('\n')) { const m = /^=+\s*(.+?)\s*=+$/.exec(l); if (m) { if (END.test(m[1])) break; S.push({ h: m[1], x: '' }); } else if (l.trim()) S[S.length - 1].x += l.trim() + ' '; } return S.filter(s => s.x.length > 40); }
const cutAt = (s, n) => { if (s.length <= n) return s; const c = s.slice(0, n), i = Math.max(c.lastIndexOf(' '), c.lastIndexOf('. ')); return i > n * .6 ? c.slice(0, i) : c; };
function digest(p, max) { const S = sections(p.x); if (!S.length) return ''; let o = cutAt(S[0].x, max * .45), left = max - o.length; const R = S.slice(1), each = Math.max(260, left / Math.max(1, Math.min(R.length, 8))); for (const s of R) { if (left < 120) break; const y = cutAt(s.x, Math.min(each, left)); o += '\n[' + s.h + '] ' + y; left -= y.length; } return o.replace(/ +/g, ' '); }
const STOP = new Set('why what who how is are was were the a an of in on to for do does did it that this and or be you i with from by at as when where which some much many people'.split(' '));
function focus(P, q, max) { // ย่อหน้าที่พูดถึงคำถาม
  const w = q.toLowerCase().match(/[a-z]{3,}/g).filter(x => !STOP.has(x)).map(x => x.slice(0, 6)), C = P.flatMap((p, n) => sections(p.x).flatMap(s => { const o = []; let x = s.x; while (x.length) { const y = cutAt(x, 700); o.push({ n, h: s.h, x: y }); x = x.slice(y.length).trim(); } return o; })), df = {};
  for (const c of C) for (const k of w) if ((c.h + ' ' + c.x).toLowerCase().includes(k)) df[k] = (df[k] || 0) + 1; C.forEach((c, i) => { const z = c.x.toLowerCase(), h = c.h.toLowerCase(); c.s = w.reduce((a, k) => a + (z.includes(k) ? Math.log(1 + C.length / df[k]) : 0) + (h.includes(k) ? 1 : 0), 0) + (i === 0 ? 2 : 0) - c.n * .5; });
  let o = '', left = max; for (const c of C.sort((a, b) => b.s - a.s)) { if (left < 200) break; o += (o ? '\n' : '') + '[' + (c.h || P[c.n].t) + '] ' + c.x.slice(0, left); left -= c.x.length; } return o;
}
/* ---------- ให้โมเดลเขียน ---------- */
const TONE = `วิธีเขียน
- เหมือนเพื่อนที่รู้เรื่องนี้พิมพ์ไลน์อธิบายให้เพื่อนฟัง ตรงๆ เป็นกันเอง คำง่าย อ่านรอบเดียวเข้าใจ
- เขียนใหม่ด้วยคำตัวเอง ห้ามลอกประโยคจากบทความ ศัพท์ยากให้ใช้คำบ้านๆ หรืออธิบายสั้นๆ ไปด้วย
- ใช้คำอย่าง ยังไง แค่ไหน เลย ก็ ได้ ห้ามใช้ ครับ ค่ะ อีโมจิ เครื่องหมายตกใจ หรือภาษาราชการอย่าง ซึ่ง ดังกล่าว ทั้งนี้ อันเนื่องมาจาก
- ใช้เฉพาะข้อมูลในบทความ ห้ามเพิ่มชื่อ ตัวเลข ปี หรือข้อเท็จจริงเอง ถ้านักวิชาการยังไม่แน่ใจให้บอกว่ายังไม่แน่ชัด
- เรื่องโรคและยา ให้ความรู้ได้ แต่ห้ามบอกขนาดยา`;
const CARD = `คุณเตรียมคำตอบภาษาไทยไว้ให้แชทบอท จากบทความที่ให้มา ตอบเป็น JSON
- a: ตอบว่า "มันคืออะไร" ขึ้นต้นด้วยชื่อเรื่อง ได้ใจความสำคัญที่สุดกับเรื่องที่น่ารู้อีกหนึ่งอย่าง 1 ถึง 2 ประโยค ไม่เกิน 170 ตัวอักษร
- s: อธิบายใหม่ให้คนที่ไม่รู้เรื่องเลยเข้าใจ เทียบกับของใกล้ตัวได้ 1 ประโยค ไม่เกิน 120 ตัวอักษร
- qa: 7 คำถามที่เพื่อนน่าจะถามต่อจริงๆ เรียงจากที่คนอยากรู้ที่สุด q เป็นคำถามสั้นๆ ภาษาพูด a ตอบตรงคำถามทันทีในประโยคแรก อ่านแยกเดี่ยวๆ แล้วรู้เรื่อง ไม่เกิน 170 ตัวอักษร ให้ครบทั้ง ใคร เมื่อไร ที่ไหน ทำไม ยังไง เท่าไร เท่าที่บทความตอบได้ ถ้าเป็นโรคต้องมี อาการ สาเหตุ วิธีรักษา อันตรายไหม ถ้าเป็นสถานที่ต้องมี อยู่ที่ไหน มีอะไรเด่น ห้ามตั้งคำถามที่บทความไม่ได้ตอบ
${TONE}
ตัวอย่างน้ำเสียง
q: ทำไมปลาวาฬถึงไม่ใช่ปลา  a: เพราะมันหายใจด้วยปอดแล้วก็เลี้ยงลูกด้วยนม เลยต้องขึ้นมาหายใจบนผิวน้ำเรื่อยๆ ปลาจริงๆ ใช้เหงือก`;
const FAQ = `คุณตอบคำถามให้แชทบอทภาษาไทย จากข้อความ Wikipedia ภาษาอังกฤษที่ให้มา ตอบเป็น JSON
- ok: true ถ้าข้อความตอบคำถามนี้ได้ ไม่อย่างนั้น false
- a: คำตอบภาษาไทย ประโยคแรกตอบตรงคำถามทันที แล้วอธิบายเหตุผลหรือกลไกต่ออีกนิด รวม 1 ถึง 3 ประโยค ไม่เกิน 230 ตัวอักษร ถ้าเป็นความเชื่อผิดให้บอกว่าไม่จริงแล้วบอกเหตุผล
${TONE}
ตัวอย่างน้ำเสียง
คำถาม: ทำไมปลาวาฬถึงไม่ใช่ปลา  a: เพราะมันหายใจด้วยปอดแล้วก็เลี้ยงลูกด้วยนม เลยต้องขึ้นมาหายใจบนผิวน้ำเรื่อยๆ ปลาจริงๆ ใช้เหงือก`;
const T = { type: 'string' }, S1 = { type: 'object', properties: { a: T, s: T, qa: { type: 'array', minItems: 5, maxItems: 8, items: { type: 'object', properties: { q: T, a: T }, required: ['q', 'a'] } } }, required: ['a', 's', 'qa'] }, S2 = { type: 'object', properties: { ok: { type: 'boolean' }, a: T }, required: ['ok', 'a'] };
async function llm(system, user, schema, max, temp) { const r = await fetch(LLM, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(9e5), body: JSON.stringify({ temperature: temp, top_p: .9, max_tokens: max, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], stream: true, chat_template_kwargs: { enable_thinking: false }, response_format: { type: 'json_schema', json_schema: { name: 'x', schema } } }) }); if (!r.ok) throw new Error('llm ' + r.status + ' ' + (await r.text()).slice(0, 200)); let buf = '', t = ''; const d = new TextDecoder(); for await (const c of r.body) { buf += d.decode(c, { stream: true }); const L = buf.split('\n'); buf = L.pop(); for (const l of L) if (l.startsWith('data: {')) { const h = JSON.parse(l.slice(6)).choices[0]; t += (h && h.delta && h.delta.content) || ''; } } return JSON.parse(t); } // รับทีละคำ เพราะเรื่องยาวใช้เวลาเกิน 5 นาที
/* ---------- ตรวจก่อนเก็บ ---------- */
const flat = s => String(s).replace(/(\d)[,，](?=\d{3})/g, '$1'), WORDNUM = { หนึ่ง: 1, สอง: 2, สาม: 3, สี่: 4, ห้า: 5, หก: 6, เจ็ด: 7, แปด: 8, เก้า: 9, สิบ: 10 };
export function honest(a, src) { // ตัวเลขทุกตัวต้องมีในบทความ (ยอม พ.ศ./ค.ศ. และการปัดเศษ)
  const s = flat(src), have = new Set((s.match(/\d+(?:\.\d+)?/g) || []).map(Number)), near = n => have.has(n) || have.has(n - 543) || have.has(n + 543) || [...have].some(m => m > 20 && Math.abs(m - n) / m < .03) || [1e3, 1e4, 1e5, 1e6, 1e9].some(k => have.has(n * k) || have.has(n / k) || [...have].some(m => m > 0 && (Math.abs(m * k - n) / n < .04 || Math.abs(m / k - n) / n < .04)));
  return (flat(a).match(/\d+(?:\.\d+)?/g) || []).map(Number).every(n => n < 11 || near(n));
}
const polish = s => String(s).normalize('NFC').replace(/ครับ|ค่ะ/g, '').replace(/[!！]+/g, '').replace(/ ๆ/g, 'ๆ').replace(/\*\*|__|`/g, '').replace(/[.。]$/, '').replace(/\s+/g, ' ').trim();
const BADTIP = /(สูบบุหรี่|กินเหล้า|ดื่มเหล้า|ดื่มแอลกอฮอล์|กัญชา).{0,50}(ช่วย|ลดความเสี่ยง|ดีต่อ)/; // ข้อเท็จจริงที่ฟังแล้วเหมือนแนะนำให้ทำ
const okText = (s, max) => !BADTIP.test(s) && /[ก-๙]{4}/.test(s) && [...s].length <= max && [...s].length >= 8 && !/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af\u0400-\u04ff\u0600-\u06ff]/.test(s) && !/บทความ|ข้อความที่ให้มา|JSON/.test(s);
async function one(x) {
  let P = null, src = ''; if (!x.own) { P = await page('th', x.t); if (P) src = digest(P, 3900); }
  if ((!P || src.length < 900) && x.en) { const e = await page('en', x.en.replace(/#.*$/, '')); if (e) { src += (src ? '\n\n' : '') + digest(e, src.length ? 3200 : 5200); if (!P) P = e; } } if (!P || src.length < 300 || ROYAL.test(P.t) || (!x.sure && PERSON.test(src))) return { t: x.t, skip: 1 };
  for (let i = 0; i < 2; i++) { const r = await llm(CARD, 'ชื่อเรื่อง: ' + x.t + (x.en ? ' (' + x.en + ')' : '') + '\n\nบทความ\n' + src, S1, 1300, .35 + i * .2).catch(e => { if (/llm 5|fetch|ECONN/.test(String(e))) throw e; return null; }); if (!r) continue;
    const a = polish(r.a), s = polish(r.s); if (!okText(a, 300) || !honest(a, src)) continue; const qa = r.qa.map(z => [polish(z.q).replace(/[?？]/g, ''), polish(z.a)]).filter(z => z[0].length > 3 && [...z[0]].length < 90 && okText(z[1], 320) && honest(z[1], src)); if (qa.length < 3) continue;
    return { t: x.t, u: 'https://' + P.l + '.wikipedia.org/wiki/' + encodeURIComponent(P.t.replace(/ /g, '_')), a, s: okText(s, 260) && honest(s, src) ? s : '', qa, ...(x.own ? { en: x.en } : {}) }; }
  return { t: x.t, skip: 1 };
}
async function ask(l) {
  const [q, en, pages, t] = l.split('|').map(s => s.trim()), P = (await Promise.all(pages.split(';').map(p => page('en', p)))).filter(Boolean); if (!P.length) return { faq: q, skip: 1 }; const src = focus(P, en, 5200);
  for (let i = 0; i < 2; i++) { const r = await llm(FAQ, 'คำถาม: ' + q.split(' / ')[0] + ' (' + en + ')\n\nข้อความ\n' + src, S2, 500, .3 + i * .2).catch(e => { if (/llm 5|fetch|ECONN/.test(String(e))) throw e; return null; }); if (!r) continue; const a = polish(r.a); if (r.ok && okText(a, 380) && honest(a, src)) return { faq: q, t, a, u: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(P[0].t.replace(/ /g, '_')) }; } return { faq: q, skip: 1 };
}
function todo() { // คำถามยอดฮิตกับเรื่องยอดฮิตสลับกัน ข้ามอันที่มีแล้ว
  const I = json('data/cards/index.json') || { t: [], faq: [], skip: [] }, have = new Set([...I.t, ...(I.skip || [])]), haveQ = new Set([...I.faq.map(f => f.q[0]), ...(I.skip || [])]), all = [];
  const Q = rows('faq.txt').filter(l => !haveQ.has(l.split('|')[0].split(' / ')[0].trim())).map(l => () => ask(l)), C = plan().filter(x => !have.has(x.t)).slice(0, Math.max(0, TARGET - I.t.length)).map(x => () => one(x));
  for (let i = 0; i < Math.max(Q.length, C.length); i++) { if (Q[i]) all.push(Q[i]); if (C[i]) all.push(C[i]); } return all;
}
async function write(shard, of, minutes, limit = 1e9) {
  const all = todo();
  const mine = all.filter((_, i) => i % of === shard).slice(0, limit), end = Date.now() + minutes * 6e4, out = []; let k = 0, bad = 0; mkdirSync(at('out/'), { recursive: true }); console.log('เหลือ', all.length, 'เครื่องนี้', mine.length);
  const work = async () => { while (k < mine.length && Date.now() < end && bad < 12) { const f = mine[k++]; try { const r = await f(); out.push(r); if (!r.skip) console.log(r.faq || r.t, '->', r.a); else console.log('ข้าม', r.faq || r.t); bad = 0; } catch (e) { bad++; console.log('พลาด', String(e).slice(0, 160)); await new Promise(ok => setTimeout(ok, 45e3)); } writeFileSync(at('out/cards-' + shard + '.json'), JSON.stringify(out)); } };
  await Promise.all([work(), work()]); console.log('เสร็จ', out.filter(r => !r.skip).length, 'ข้าม', out.filter(r => r.skip).length);
}
function merge(dir) {
  const I = json('data/cards/index.json') || { t: [], x: {}, faq: [], skip: [] }, all = []; for (let n = 0; n * PER < I.t.length; n++) all.push(...json('data/cards/' + n + '.json')); const pos = new Map(I.t.map((t, i) => [t, i])), know = new Set(readFileSync(at('data/know/index.txt'), 'utf8').split('\n').map(l => l.split('\t')[0])); I.skip = new Set(I.skip || []); let n = 0;
  for (const f of readdirSync(dir).filter(f => /^cards-.*\.json$/.test(f))) for (const r of JSON.parse(readFileSync(dir + '/' + f, 'utf8'))) {
    if (r.skip) { I.skip.add(r.faq ? r.faq.split(' / ')[0] : r.t); continue; } if (r.faq) { const q = r.faq.split(' / '); I.faq = I.faq.filter(o => o.q[0] !== q[0]); I.faq.push({ q, a: r.a, t: r.t, u: r.u }); n++; continue; }
    const { t, en, ...c } = r; if (pos.has(t)) all[pos.get(t)] = c; else { pos.set(t, all.length); I.t.push(t); all.push(c); } if (!know.has(t)) I.x[t] = [en || '', en ? en.replace(/ \(.*\)$/, '') : ''].filter((v, i, a) => v && a.indexOf(v) === i); n++; }
  for (const [q, x] of Object.entries(json('tools/fixes.json') || {})) { // คำตอบที่คนตรวจแล้วแก้เอง ทับของโมเดลเสมอ
    const f = I.faq.find(o => o.q[0] === q); if (f) f.a = x.a; else if (x.u) I.faq.push({ q: [q, ...(x.alt || [])], a: x.a, t: x.t, u: x.u }); }
  mkdirSync(at('data/cards/'), { recursive: true }); for (let k = 0; k * PER < all.length; k++) writeFileSync(at('data/cards/' + k + '.json'), JSON.stringify(all.slice(k * PER, k * PER + PER)));
  writeFileSync(at('data/cards/index.json'), JSON.stringify({ built: new Date().toISOString(), per: PER, t: I.t, x: I.x, f: (plan(), Object.fromEntries(Object.entries(calls).filter(([, t]) => pos.has(t)))), faq: I.faq, skip: [...I.skip], source: 'เรียบเรียงจาก Wikipedia CC BY-SA 4.0' })); console.log('เพิ่ม', n, 'รวม', I.t.length, 'เรื่อง', I.faq.length, 'คำถาม');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const [, , m, a, b, c, d] = process.argv; if (m === 'write') await write(+a, +b, +c, d ? +d : undefined); else if (m === 'merge') merge(a); else if (m === 'left') console.log(todo().length ? 'go=1' : 'go='); else if (m === 'plan') { const P = plan(); console.log(P.length, P.slice(+a || 0, (+a || 0) + 60).map(x => x.t).join(' | ')); } else throw new Error('ใช้ write, merge หรือ plan'); }
