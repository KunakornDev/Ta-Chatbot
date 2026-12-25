/* ตัวคุมบทสนทนา: จำว่ากำลังคุยเรื่องอะไร คำถามล่าสุดคืออะไร แล้วหาคำตอบตามลำดับ
   1) เว็บและบทเรียนของต้า (mysite.js)  2) คำตอบที่เรียบเรียงไว้ล่วงหน้า (data/cards)  3) อ่านทั้งหน้า Wikipedia แล้วหยิบตรงที่ตอบคำถาม  4) ค้นสด (research.js)
   ไม่มีการส่งแชทไปให้ AI ที่ไหน */
(function (root) {
'use strict';
const E = encodeURIComponent, SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
const nk = s => String(s).toLowerCase().normalize('NFC').replace(/[\s\-_.,'’"“”()/:?!]+/g, '');
/* ---------- คำตอบที่เตรียมไว้ ---------- */
let CP = null, C = null; const CF = new Map();
const local = async u => { const B = root.TA_CARDS; if (B) { if (!(u in B)) throw new Error('none'); return B[u]; } const r = await fetch('data/cards/' + u); if (!r.ok) throw new Error('http ' + r.status); return r.json(); };
const cards = () => CP = CP || local('index.json').then(async d => { const M = new Map(); d.t.forEach((t, i) => M.set(t, i)); await root.Research.ready(); root.Research.extend(Object.entries(d.x || {}), d.f || {}); return C = { M, per: d.per, faq: (d.faq || []).map(f => ({ ...f, k: f.q.map(bag) })) }; }).catch(() => C = { M: new Map(), per: 1, faq: [] });
async function card(title) { const K = await cards(), i = K.M.get(title); if (i == null) return null; const n = Math.floor(i / K.per); if (!CF.has(n)) CF.set(n, local(n + '.json').catch(() => { CF.delete(n); return []; })); return (await CF.get(n))[i % K.per] || null; }
/* ---------- คำถามเป็นแบบไหน ---------- */
const KIND = [
  ['simple', /ไม่เข้าใจ|งง(?!าน)|ง่าย(ๆ|กว่า|ลง|หน่อย)|อธิบายใหม่|ภาษาคน|แปลไทยเป็นไทย|ห๊ะ|^หะ$|^ฮะ/],
  ['eg', /ตัวอย่าง|เช่นอะไร|example/i], ['who', /ใคร|คนไหน|ผู้สร้าง|who\b/i], ['when', /เมื่อไ|เมื่อไหร่|ปีไหน|ปีอะไร|วันไหน|สมัยไหน|ยุคไหน|กี่ปีก่อน|ตอนไหน|when\b/i],
  ['where', /ที่ไหน|อยู่ไหน|ตรงไหน|ประเทศไหน|เมืองไหน|where\b/i], ['why', /เพื่ออะไร|เพื่อไร|ไว้ทำ(อะไร|ไร)|ทำไม|เพราะอะไร|เพราะไร|สาเหตุ|เกิดจาก|why\b/i],
  ['cure', /รักษา|แก้ยังไง|หายไหม|หายเอง|หายขาด|ทำให้หาย|ป้องกัน|ดูแล/], ['sign', /อาการ/], ['amount', /กี่|เท่าไ|แค่ไหน|ขนาดไหน|how (many|much|big|long|far)/i],
  ['kinds', /ชนิด|ประเภท|มีอะไรบ้าง|มีไรบ้าง|อะไรบ้าง|แบ่งเป็น/], ['good', /ประโยชน์|ข้อดี|มีดี|ช่วยอะไร|ใช้ทำ|เอาไว้ทำ/], ['bad', /อันตราย|ข้อเสีย|โทษ|เสี่ยง|ตายไหม|น่ากลัว|ผลเสีย/],
  ['how', /ยังไง|อย่างไร|ไง$|วิธี|how\b/i], ['more', /เล่าต่อ|ต่อเลย|^ต่อ$|อีก(ไหม|มั้ย|หน่อย|สิ|ดิ)?$|เพิ่มเติม|ละเอียด|ขยายความ|มีอะไรอีก|แล้วไงต่อ|ยังไงต่อ/],
  ['sum', /สรุป/], ['what', /คือ|หมายถึง|แปลว่า|อะไร|เล่า|เกี่ยวกับ|รู้จัก|what\b/i],
];
const kindOf = q => (KIND.find(k => k[1].test(q)) || [''])[0];
const DULL = new Set('เรา ผม กัน ขึ้น ลง ออก เข้า ใช่ เคย แบบ เอา ปัจจุบัน ที่ ของ และ ใน เป็น คือ มี ได้ ว่า ให้ กับ จาก อะไร ไร ใคร ไหน ยังไง ไง อย่างไร ทำไม เมื่อ ไหร่ เมื่อไหร่ เมื่อไร เท่าไร เท่าไหร่ กี่ บ้าง ไหม มั้ย ปะ หรือ การ ความ ผู้ แล้ว ละ ล่ะ อะ อ่ะ นะ ครับ คับ ค่ะ คะ หน่อย ต้อง ควร ถ้า คน เรื่อง ต้า สรุป อธิบาย บอก ขอ รู้ อัน ไป มา เลย ก็ จะ อยู่ ยัง เกิด หมาย ถึง หมายถึง เพราะ นี้ นั้น มัน เขา สิ ดิ อยาก ช่วย เล่า ฟัง ต่อ อีก จริง จริงๆ ตอน ตอนนี้ the a an of in on is are was were what who why how when where do does did to and for by with it'.split(' '));
// คำที่ความหมายใกล้กัน ให้นับเป็นคำเดียวกันตอนเทียบคำถาม
const SAME = [[/มองไม่เห็น|มองเห็น|เห็น/g, 'เห็น'], [/กี่ ?(แบบ|ประเภท|อย่าง|ชนิด|พันธุ์)|ประเภท|พันธุ์/g, ' ชนิด '], [/เกิดขึ้น(มา)?|เกิดมา|กำเนิด/g, 'เกิด'], [/น่ากลัว|เสียชีวิต|ถึงตาย|ตาย|รุนแรง/g, 'อันตราย'], [/รักษา|แก้(?!ว)|หายได้|บำบัด/g, 'รักษา'], [/ค้นพบ|พบครั้งแรก|คิดค้น|ประดิษฐ์|เป็นคนคิด|คนแรก/g, 'ค้นพบ'], [/ก่อสร้าง|สั่งให้สร้าง|สร้างขึ้น(มา)?/g, 'สร้าง'], [/ความสูง|สูงแค่ไหน/g, 'สูง'], [/ใหญ่แค่ไหน|ขนาดใหญ่|ขนาดเท่าไ/g, 'ขนาด'], [/ตั้งอยู่|อยู่(ที่|แถว|ตรง)?ไหน/g, ' ที่ตั้ง '], [/อายุเท่าไ|กี่ปี|เก่าแก่/g, ' อายุ '], [/ติดต่อ|แพร่เชื้อ|ติดกัน/g, 'ติดต่อ'], [/สัญญาณ|สังเกต/g, 'อาการ'], [/กิน(อะไร|ไร)|อาหารของมัน/g, ' อาหาร '], [/ชาวอะไร|คนประเทศ/g, 'ประเทศ'], [/เที่ยว|น่าไป/g, 'เด่น']];
const same = s => SAME.reduce((a, [r, b]) => a.replace(r, b), String(s));
const words = s => [...new Set((SEG ? [...SEG.segment(String(s).toLowerCase())].filter(x => x.isWordLike).map(x => x.segment) : String(s).toLowerCase().split(/\s+/)).filter(w => [...w].length > 1 && !DULL.has(w)))];
const pairs = s => { const x = nk(s), o = new Set(); for (let i = 0; i < x.length - 1; i++) o.add(x.slice(i, i + 2)); return o; };
const bag = s => ({ w: words(same(s)), g: pairs(same(s)), k: kindOf(s) }), HARD = new Set(['who', 'when', 'where', 'why', 'amount', 'cure', 'sign']);
function near(a, b) { // คำถามสองอันถามเรื่องเดียวกันไหม 0 ถึง 1
  const hit = a.w.filter(x => b.w.some(y => y === x || (x.length > 3 && (y.includes(x) || x.includes(y))))).length, w = a.w.length || b.w.length ? hit / Math.max(1, Math.min(a.w.length, b.w.length) * .5 + Math.max(a.w.length, b.w.length) * .5) : .5; let c = 0; for (const x of a.g) if (b.g.has(x)) c++;
  return w * .5 + (c * 2 / (a.g.size + b.g.size || 1)) * .3 + (a.k && a.k === b.k ? .28 : b.k && /^(who|when|where|amount)$/.test(a.k) ? -.4 : HARD.has(a.k) && HARD.has(b.k) ? -.18 : 0);
}
const cutTopic = (q, names) => { let s = q; for (const n of [...names].filter(Boolean).sort((a, b) => b.length - a.length)) s = s.split(n).join(' '); return s.trim(); };
/* ---------- อ่านทั้งหน้าแล้วหยิบตรงที่ตอบ ---------- */
const page = new Map();
async function read(title, l = 'th') { const k = l + title; if (page.has(k)) return page.get(k); const c = new AbortController(), z = setTimeout(() => c.abort(), 8000); try { const r = await fetch('https://' + l + '.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&action=query&prop=extracts&explaintext=1&exlimit=1&redirects=1&titles=' + E(title), { signal: c.signal }), p = ((await r.json()).query || {}).pages[0], x = p && !p.missing && p.extract ? { t: p.title, x: p.extract.slice(0, 60000) } : null; page.set(k, x); return x; } catch (e) { return null; } finally { clearTimeout(z); } }
const ANS = { eg: /เช่น|ได้แก่|ตัวอย่าง|อาทิ/, who: /โดย|คือ|ผู้|สร้างขึ้นโดย|ชื่อ|บริษัท|ทีม|กษัตริย์|ฟาโรห์|นัก/, when: /(ปี|พ\.ศ\.|ค\.ศ\.|ศตวรรษ|ก่อน ค|สมัย|ยุค|เมื่อ).{0,20}\d|สมัย|ยุค/, where: /ตั้งอยู่|อยู่ที่|อยู่ใน|ประเทศ|จังหวัด|เมือง|พบใน/, why: /เพราะ|เนื่องจาก|เกิดจาก|สาเหตุ|ทำให้|เพื่อ/, cure: /รักษา|ป้องกัน|ผ่าตัด|ยา|หาย/, sign: /อาการ|ปวด|ไข้|บวม|คลื่นไส้/, amount: /\d/, kinds: /ได้แก่|แบ่ง|ประเภท|ชนิด|เช่น/, good: /ประโยชน์|ช่วย|ใช้|เพื่อ/, bad: /อันตราย|เสี่ยง|เสียชีวิต|ผลข้างเคียง|พิษ/, how: /โดย|วิธี|ขั้นตอน|จาก|ใช้|กระบวนการ/ };
const NEED = new Set(['eg', 'who', 'when', 'where', 'why', 'cure', 'sign', 'amount', 'kinds', 'good', 'bad']);
async function dig(title, q, names, said) { // หยิบ 1-2 วรรคที่ตรงคำถาม ถ้าไม่มีวรรคไหนตรงจริงๆ คืน null
  const p = await read(title); if (!p) return null; const k = kindOf(q), W = words(cutTopic(q, names)), H = []; let h = '';
  for (const line of p.x.split('\n')) { const m = /^=+\s*(.+?)\s*=+$/.exec(line); if (m) { h = m[1]; if (/^(อ้างอิง|ดูเพิ่ม|แหล่งข้อมูล|เชิงอรรถ|บรรณานุกรม|หมายเหตุ)/.test(h)) break; continue; } if (line.trim().length > 20) for (const c of root.Research.chunks(line, H.length ? '' : p.t)) H.push({ h, t: c }); }
  let b = null; H.slice(0, 500).forEach((c, i) => { if (said.has(c.t)) return; const fit = !k || !ANS[k] || ANS[k].test(c.t) || (k !== 'amount' && k !== 'when' && ANS[k].test(c.h)), hit = W.filter(w => c.t.includes(w)).length, hh = W.filter(w => c.h.includes(w)).length; let s = (W.length ? hit / W.length * 3 + hh / W.length * 1.5 : 1) + (fit ? 1.4 : -1.5) - i * .004 - ([...c.t].length > 130 ? .4 : 0) - ([...c.t].length < 30 ? .8 : 0); if (!b || s > b.s) b = { s, i, hit: hit + hh, fit }; });
  if (!b || (NEED.has(k) && !b.fit) || (W.length ? !b.hit : !k)) return null; const L = [H[b.i].t]; if ([...L[0]].length < 90 && H[b.i + 1] && H[b.i + 1].h === H[b.i].h) L.push(H[b.i + 1].t); L.forEach(x => said.add(x)); return L;
}
async function passages(title, q, names, max = 1600) { // ย่อหน้าที่น่าจะมีคำตอบ ให้โมเดลอ่าน
  const p = await read(title); if (!p) return ''; const k = kindOf(q), W = words(cutTopic(q, names)), H = []; let h = ''; for (const line of p.x.split('\n')) { const m = /^=+\s*(.+?)\s*=+$/.exec(line); if (m) { h = m[1]; if (/^(อ้างอิง|ดูเพิ่ม|แหล่งข้อมูล|เชิงอรรถ|บรรณานุกรม|หมายเหตุ)/.test(h)) break; continue; } let s = line.trim(); while (s.length > 30) { let i = s.length > 480 ? s.lastIndexOf(' ', 440) : s.length; if (i < 120) i = Math.min(s.length, 440); H.push({ h, t: s.slice(0, i) }); s = s.slice(i).trim(); } }
  H.forEach((c, i) => { c.i = i; c.s = W.filter(w => c.t.includes(w)).length * 1.2 + W.filter(w => c.h.includes(w)).length + (k && ANS[k] && ANS[k].test(c.t) ? .8 : 0) + (i === 0 ? 1.5 : 0) - i * .003; }); let n = 0; return H.sort((a, b) => b.s - a.s).filter(c => (n += c.t.length) < max).sort((a, b) => a.i - b.i).map(c => (c.h ? '[' + c.h + '] ' : '') + c.t).join('\n');
}
/* ---------- สถานะบทสนทนา ---------- */
let T = null; // { t: ชื่อเรื่อง, names, q: คำถามล่าสุด, said, card, from: 'card'|'wiki'|'site' }
const wiki = (t, u) => [{ t: 'Wikipedia', u: u || 'https://th.wikipedia.org/wiki/' + E(t.replace(/ /g, '_')) }], google = q => ({ t: 'ลองค้นต่อใน Google', u: 'https://www.google.com/search?q=' + E(q) });
const FIX = /^(?:ไม่ใช่|ไม่|เปล่า|ป่าว|คนละเรื่อง|คนละอัน)?\s*(?:เรา|ผม|กู)?\s*(?:หมายถึง|หมายความถึง|เอาเรื่อง|เอาเกี่ยวกับ|ถามถึง|พูดถึง|ถามเรื่อง|ถาม)\s*(.{2,60}?)\s*(?:สิ|ดิ|ไง|น่ะ|อะ|อ่ะ|นะ|ต่างหาก|เว้ย|ครับ|คับ|ค่ะ|คะ)*$/, TOO = /^(?:แล้ว|ละ|ส่วน)\s*(.{2,50}?)\s*(?:ล่ะ|หล่ะ|ละ|อะ|อ่ะ)$/;
const GEN = new Set('คน โลก น้ำ เวลา ประเทศ เมือง ชื่อ ภาษา ปี วัน เดือน เงิน งาน บ้าน ข้าว รูป ภาพ เพลง หนัง เกม เว็บไซต์ อินเทอร์เน็ต ผู้หญิง ผู้ชาย ครอบครัว ยา โรค อาหาร สี เลือด หัว ร่างกาย การรักษา อาการ การสร้าง ประวัติศาสตร์ ศตวรรษ คำถาม คำตอบ เรื่อง ความรู้ ข้อมูล วิธี ราคา กษัตริย์ ฟาโรห์ นักวิทยาศาสตร์'.split(' ').map(nk));
const ROYAL = /พระบาทสมเด็จ|สมเด็จ(พระ|เจ้าฟ้า|กรม)|พระองค์เจ้า|หม่อมเจ้า|ทูลกระหม่อม|เจ้าคุณพระ|เจ้าจอม|พระราช(?!ม|บัญ)|ราชวงศ์จักรี|พระมหากษัตริย์|พระบรม/;
function royal(q, x) { return out('เรื่องนี้อ่านจากต้นทางโดยตรงดีกว่านะ', x ? wiki(x.t) : [], x ? {} : { go: google(q) }); }
const IT = /^(?:แล้ว|ละ|งั้น)?\s*(?:มัน|เขา|เค้า|เธอ|อันนี้|อันนั้น|ตัวนี้|ตัวนั้น|เรื่องนี้)/;
function topicIn(q) { if (T && T.from !== 'site' && IT.test(q)) return null; const L = root.Research.find(q).filter(x => !(T && /^การ/.test(x.t) && !/^การ/.test(x.w))); return L.length ? (L.find(x => !GEN.has(nk(x.w))) || (T ? null : L[0])) : null; }
async function set(x, q) { T = { t: x.t, names: [x.w, x.t, x.t.replace(/ \(.*\)$/, '')], q, said: new Set(), used: new Set(), card: await card(x.t), from: 'card' }; return T; }
const out = (lines, src, x = {}) => ({ text: [].concat(lines).filter(Boolean).join('\n'), src, ...x });
function match(q) { // คำถามที่เตรียมไว้ข้อที่ตรงที่สุดของเรื่องนี้
  const k = kindOf(q), mine = cutTopic(q, T.names), W = words(mine), B = bag(mine); let b = null; T.card.qa.forEach((x, i) => { const v = near(B, bag(cutTopic(x[0], T.names))) + (W.length ? words(same(mine)).filter(w => same(x[1]).includes(w)).length / W.length * (!HARD.has(k) || ANS[k].test(x[1]) ? .24 : 0) : 0); if (!b || v > b.v) b = { i, v, x }; }); return b;
}
async function onTopic(q, follow) { // ตอบคำถาม q เกี่ยวกับเรื่อง T
  const k = kindOf(q), c = T.card, mine = cutTopic(q, T.names), W = words(mine), src = wiki(T.t, c && c.u); T.q = q;
  if (c) {
    if (k === 'simple' && c.s) return out(c.s, src, { sure: true }); if ((k === 'sum' || k === 'what' || !k) && !W.length) { if (!T.said.has(c.a)) { T.said.add(c.a); return out(c.a, src, { sure: true }); } if (k === 'sum') return out(c.s || c.a, src); }
    const b = match(q); if (k !== 'more' && b && b.v >= (W.length ? .5 : .28)) { T.used.add(b.i); return out(b.x[1], src, { sure: true }); }
    if (k === 'more') { const i = c.qa.findIndex((_, i) => !T.used.has(i)); if (i >= 0) { T.used.add(i); return out(c.qa[i][1], src); } }
  } else if (!follow && ((k === 'what' || k === 'sum' || !k) && !W.length)) return null; // ให้ research ตอบนิยาม
  if (k === 'more' || k === 'simple') return null;
  const d = await dig(T.t, q, T.names, T.said).catch(() => null); if (d) return out(d, src);
  return follow || c ? out('ที่ค้นมาไม่ได้บอกเรื่องนี้ไว้อะ', [], { miss: true, go: google(T.names[1] + ' ' + mine) }) : null;
}
async function faq(q) { const K = await cards(); if (!K.faq.length) return null; const B = bag(q); let b = null; for (const f of K.faq) for (const x of f.k) { const v = near(B, x); if (!b || v > b.v) b = { v, f }; } if (!b || b.v < .72) return null; T = { t: b.f.t, names: [b.f.t], q, said: new Set([b.f.a]), used: new Set(), card: await card(b.f.t), from: 'card' }; return out(b.f.a, [{ t: 'Wikipedia', u: b.f.u }], { sure: true }); }
async function answer(raw, id) { // คืน null = ให้ research.js ค้นสด
  const q = String(raw).normalize('NFC').replace(/\s+/g, ' ').trim(); let m; await Promise.all([root.Research.ready(), cards()]);
  if (id === 'royal') { T = null; return royal(q, root.Research.find(q).find(x => ROYAL.test(x.t))); }
  if (id === 'recheck' && T) { const s = T.from === 'site' ? null : wiki(T.t, T.card && T.card.u); return s ? out('เช็กแล้ว ใน Wikipedia เขียนแบบนี้จริงๆ กดอ่านเองได้', s) : null; }
  // แก้ให้ถูกเรื่อง: "หมายถึงพีระมิดสิ" = คำถามเดิม แต่เปลี่ยนเรื่อง
  if ((m = FIX.exec(q)) || (T && (m = TOO.exec(q)))) { const x = topicIn(m[1]); if (x) { const k = T && kindOf(T.q), was = T && k && !['what', 'more', 'simple', 'sum'].includes(k) ? cutTopic(T.q, T.names) : 'คืออะไร', a = kindOf(cutTopic(m[1], [x.w, x.t])) ? m[1] : x.w + ' ' + was; await set(x, a); const r = await onTopic(a, false); if (r) return r; const o = await old(x.t + ' ' + was, id); if (o) return o; } }
  const w = await faq(q); if (w) return w;
  const x = topicIn(q); if (x && ROYAL.test(x.t)) { T = null; return royal(q, x); }
  if (x && T && T.card && nk(x.t) !== nk(T.t) && kindOf(q)) { const b = match(q); if (b && b.v >= .5 && (b.x[0] + ' ' + b.x[1]).includes(x.w)) { T.q = q; T.used.add(b.i); return out(b.x[1], wiki(T.t, T.card.u), { sure: true }); } } // คำนั้นเป็นส่วนหนึ่งของเรื่องที่คุยอยู่
  if (x && !(T && nk(x.t) === nk(T.t))) { const before = T, rest = cutTopic(q, [x.w]); if (before && before.from !== 'site' && kindOf(q) && words(rest).length && !/คือ/.test(q) && x.at > 2 && nk(x.w).length < 5) { const r = await onTopic(q, true); if (r && !r.miss) return r; T = before; } await set(x, q); const r = await onTopic(q, false); if (r) return r; T.from = 'wiki'; return null; }
  if (T && T.from !== 'site') { const k = kindOf(q); if (x || k || /^(แล้ว|สรุป|ไหน|งั้น)/.test(q) || [...q].length < 26) { const fresh = !x && words(q).length > 2 && !/^(แล้ว|สรุป|งั้น|ใคร|ทำไม|เมื่อ|ที่ไหน|มัน|เขา|อันนี้|อันนั้น)/.test(q); const r = await onTopic(q, true); if (r && !(r.miss && fresh)) return r; if (fresh) T = null; } }
  return null;
}
async function old(q, id) { const a = await root.Research.answer(q, id); note(q); return a && { text: a.lines.join('\n'), src: a.src, miss: a.miss, go: a.go, ask: a.ask }; }
function note(q) { const c = root.Research.ctx(); if (c && c.kind === 'wiki' && c.page && c.page.lang === 'th') T = { t: c.page.title, names: [...(c.ph || []), c.page.title, c.page.title.replace(/ \(.*\)$/, '')], q, said: new Set((c.page.L || []).filter((_, i) => c.page.used && c.page.used.has(i))), used: new Set(), card: null, from: 'wiki' }; else if (c && c.kind !== 'wiki') T = null; } // จำเรื่องที่ research เพิ่งตอบ
/* ---------- คำตอบคุยเล่นที่เข้ากับเรื่องที่เพื่อนเล่า ---------- */
const TALK = [
  [/ไม่ชอบ|เกลียด|รำคาญ|น่าเบื่อ|เบื่อ/, ['ทำไมอะ', 'เปนไรอะ']], [/ชอบ|รักเลย|ติดใจ|อร่อย|สนุก|สวย|น่ารัก|เจ๋ง/, ['ดีเลย', 'เออ ก็ดีนะ']],
  [/(กำลัง)?(จะ|ว่าจะ|กะจะ|ตั้งใจ).{0,30}(ไป|ทำ|ซื้อ|เริ่ม|ลอง|กลับ|ย้าย)/, ['Ok ลองดู', 'เคร เป็นไงบอกด้วย']], [/เพิ่ง|(ไป|กลับ|ทำ|ดู|อ่าน|เล่น|กิน).{0,16}มา$|มาแล้ว|เสร็จแล้ว/, ['เป็นไงบ้างอะ', 'อ่อ เป็นไงบ้าง']],
  [/(คิด|รู้สึก|เรา|กู|ผม|ฉัน)ว่า|น่าจะ|คงจะ/, ['ทำไมคิดงั้นอะ', 'อ่อ ทำไมอะ']], [/ยังไม่|ไม่ได้|ไม่ค่อย|ไม่มี|ไม่ไหว|ไม่ทัน/, ['อ้าว ทำไมอะ', 'แล้วทำไงต่อ']], [/อยาก/, ['ก็ลองดูสิ', 'ทำไมอะ']], [/รอ|เดี๋ยว|แป๊บ|แปป/, ['เคร', 'Ok']],
];
let lastTalk = '';
function chat(raw) { const f = TALK.find(x => x[0].test(raw)); if (!f) return null; const L = f[1].filter(x => x !== lastTalk); return lastTalk = L[Math.floor(Math.random() * L.length)]; }
async function about(q, max = 1600, stay = false) { // ข้อมูลของเรื่องที่ถาม (หรือเรื่องที่คุยอยู่) เป็นข้อความให้โมเดลใช้อ้างอิง
  await Promise.all([root.Research.ready(), cards()]); const out = [], seen = new Set(), put = async (t, names) => { if (seen.has(t) || ROYAL.test(t)) return; seen.add(t); const c = await card(t); let x = c ? c.a + '\n' + c.qa.map(z => '- ' + z[0] + ': ' + z[1]).join('\n') : ''; if (x.length < 700) { const p = await passages(t, q, names, max - x.length).catch(() => ''); x += (x ? '\n' : '') + p; } if (!x) { const s = (await root.Research.stored([t]).catch(() => []))[0]; if (s && s.title === t) x = s.extract; } if (x) out.push({ t, u: (c && c.u) || wiki(t)[0].u, x: x.slice(0, max) }); };
  const L = stay && T && T.from !== 'site' ? [] : root.Research.find(q).filter(x => !GEN.has(nk(x.w))).slice(0, 2); for (const x of L) await put(x.t, [x.w, x.t]); if (!L.length && T && T.from !== 'site') await put(T.t, T.names); return out;
}
root.Brain = { answer, about, more: q => T && T.from !== 'site' ? onTopic(q, true) : Promise.resolve(null), chat, note, onSite(t) { T = { t, names: [t], q: '', said: new Set(), used: new Set(), card: null, from: 'site' }; }, warm: () => cards(), kindOf, words, near, bag, faq, reset() { T = null; lastTalk = ''; }, get topic() { return T; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
