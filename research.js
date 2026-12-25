/* ค้นเน็ตโดยไม่ใช้ AI และไม่ต้องมีบัญชี: Wikipedia, Wikidata, ข่าวจาก Google News, อากาศ, ค่าเงิน, ทอง, คริปโต, แปลภาษา
   answer(ข้อความ, เรื่องที่โมเดลจับได้) -> { lines, src, miss } */
(function (root) {
'use strict';
const E = encodeURIComponent;
let NET = { ok: 0, bad: 0 };
async function get(u, ms = 9000) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { let r; try { r = await fetch(u, { signal: c.signal }); } catch (e) { NET.bad++; throw e; } NET.ok++; if (!r.ok) throw new Error('http ' + r.status); return await r.json(); } finally { clearTimeout(t); } }
const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const num = (x, d = 0) => Number(x).toLocaleString('en-US', { maximumFractionDigits: d });

/* ---------- แยกคำสำคัญ ---------- */
const STOP = new Set(('ถาม เกี่ยวกับ เกี่ยว หน่อย ว่า มี ใน ปัจจุบัน ตอนนี้ ตอน นี้ นั้น อะไร ไร คือ คืออะไร ไหม มั้ย มัย ปะ ป่ะ ป่าว เปล่า หรือเปล่า หรือ ครับ คับ คะ ค่ะ นะ น้า อะ อ่ะ ล่ะ หล่ะ ละ วะ ว่ะ เนี่ย ให้ ฟัง อธิบาย สรุป เล่า บอก ขอ ช่วย อยาก อยากรู้ รู้ เรื่อง เป็น เปน ยังไง ยัง ไง อย่างไร บ้าง มั่ง ทำไม ถึง เพราะ เพราะอะไร ใคร ที่ไหน ไหน เมื่อไหร่ เมื่อไร เท่าไหร่ เท่าไร กี่ ล่าสุด วันนี้ เมื่อคืน เมื่อวาน พรุ่งนี้ ช่วงนี้ ช่วง ข่าว สถานการณ์ ต่อ กับ และ ของ ที่ ซึ่ง แล้ว ก็ จะ ได้ ไป มา อยู่ ยุ ส่งผล มีผล ผล ผลกระทบ กระทบ วิเคราะห์ แนะนำ ดี หา ค้น เช็ค เช็ก ดู ลอง หมายความว่า หมายถึง แปล แปลว่า เกิด เกิดจาก จาก วิธี ทำ ใช้ ต้อง แบบ กัน คน คนปัจจุบัน ตัว อัน เรา ผม ฉัน กู หนู แก มึง ต้า สงสัย มาก จัง เลย สิ ดิ จริง จริงๆ ๆ บอกหน่อย ประวัติ ความหมาย the a an is are was what who when where why how of in on to for do does did me tell about please').split(' '));
const clean = s => String(s).normalize('NFC').replace(/[\u200b-\u200f\ufeff]/g, '').replace(/[?？!"“”‘’()\[\]]/g, ' ').replace(/(.)\1{3,}/g, '$1').replace(/\s+/g, ' ').trim();
const NOISE = /พรุ่งนี้|มะรืน(?:นี้)?|วันนี้|เมื่อวานนี้|เมื่อวาน|เมื่อคืน(?:นี้)?|ตอนนี้|ช่วงนี้|คืนนี้|เย็นนี้|เช้านี้|อาทิตย์นี้|เดือนนี้|ปีนี้|ปีหน้า|ปัจจุบัน|ล่าสุด|เกี่ยวกับ|เป็นยังไงบ้าง|เป็นไงบ้าง|เป็นยังไง|เป็นไง|คืออะไร|คือไร|มีอะไรบ้าง|มีไรบ้าง|ต่างกัน|เปอร์เซ็นต์|ถึงไหนแล้ว|ถึงไหน/g;
function phrases(q) { // กลุ่มคำที่ติดกันและไม่ใช่คำเชื่อม เช่น "เศรษฐกิจโลก", "ยูเครน"
  const s = clean(q).replace(NOISE, ' '); if (!SEG) return s.split(' ').filter(w => !STOP.has(w.toLowerCase())).slice(0, 6);
  const out = []; let cur = '';
  for (const x of SEG.segment(s)) { const w = x.segment; if ((x.isWordLike || /[.\-&+#]/.test(w)) && !STOP.has(w.toLowerCase())) cur += w; else if (/^\s+$/.test(w) && /[a-z0-9]$/i.test(cur) && /^[a-z0-9]/i.test(s.slice(x.index + w.length))) cur += ' '; else { if (cur.trim()) out.push(cur.trim()); cur = ''; } }
  if (cur.trim()) out.push(cur.trim()); return out.filter(p => [...p].length > 1 || /\d/.test(p)).slice(0, 7);
}

/* ---------- เรียบเรียงให้อ่านง่าย ---------- */
const PLAIN = [
  [/ผู้ดำรงตำแหน่งคนปัจจุบันคือ|คนปัจจุบันคือ/g, 'ตอนนี้คือ'], [/อย่างไรก็ตาม|อย่างไรก็ดี/g, 'แต่'], [/เนื่องจาก|เนื่องมาจาก/g, 'เพราะ'], [/นอกจากนี้ยัง/g, 'แล้วก็ยัง'], [/นอกจากนี้|นอกจากนั้น|อีกทั้งยัง|อีกทั้ง/g, 'แล้วก็'], [/ประกอบด้วย|ประกอบไปด้วย/g, 'มี'], [/ดังกล่าว/g, 'นี้'],
  [/กล่าวคือ/g, 'คือ'], [/โดยทั่วไปแล้ว|โดยทั่วไป|โดยปกติแล้ว|โดยปกติ/g, 'ปกติ'], [/อาทิ(?=\s|เช่น)/g, 'เช่น'], [/ภาพยนตร์/g, 'หนัง'], [/รับประทาน/g, 'กิน'], [/จัดจำหน่าย|จำหน่าย/g, 'ขาย'], [/บุคคล/g, 'คน'], [/ทั้งสิ้น/g, 'ทั้งหมด'], [/เป็นต้น/g, ''], [/ถือได้ว่าเป็น|ถือเป็น|นับเป็น/g, 'เป็น'], [/ทำการ(?=[ก-ฮเแโไใ])/g, ''],
  [/ต่าง ๆ/g, 'ต่างๆ'], [/อื่น ๆ/g, 'อื่นๆ'], [/ ๆ/g, 'ๆ'], [/(ตั้งแต่|ถึง|ใน|ก่อน|หลัง|จนถึง) ?วันที่ (\d+ [ก-๙]+) พ\.ศ\. (\d{4})/g, '$1 $2 $3'], [/(?:เมื่อ)?วันที่ (\d+ [ก-๙]+) พ\.ศ\. (\d{4})/g, 'เมื่อ $1 $2'], [/พ\.ศ\. ?(\d{4})/g, 'ปี $1'], [/ค\.ศ\. ?(\d{4})/g, 'ปี $1'], [/ปีปี|ปี ปี/g, 'ปี'], [/ตารางกิโลเมตร/g, 'ตร.กม.'], [/กิโลเมตร/g, 'กม.'], [/ก่อนคริสต์ศักราช/g, 'ก่อน ค.ศ.'], [/ในช่วงเวลา/g, 'ตอน'], [/ซึ่งเป็นการ/g, 'เป็นการ'], [/มีชื่อเรียกว่า/g, 'เรียกว่า'], [/อาศัยอยู่/g, 'อยู่'], [/ปัจจุบัน(?=[ ก-๙])/g, 'ตอนนี้'],
];
function strip(s) { // ตัดวงเล็บ (ชื่อภาษาอังกฤษ คำอ่าน) และเลขอ้างอิง
  let p; do { p = s; s = s.replace(/\([^()]*\)/g, ' ').replace(/\[[^\[\]]*\]/g, ' '); } while (s !== p);
  return s.replace(/["“”]/g, '').replace(/==+[^=]+==+/g, '\n').replace(/[ \t\u00a0]+/g, ' ').replace(/ ,/g, ',').trim();
}
function plain(s) { for (const [a, b] of PLAIN) s = s.replace(a, b); return s.replace(/\s+/g, ' ').trim(); }
const LEAD = /^(โดย|ซึ่ง|และ(?=มี|เป็น|ได้|ทำ|ถูก|ใช้|ยัง|เกิด|กลาย)|ดังนั้น|แต่|เพราะ|แล้วก็|ทำให้|เมื่อ|ขณะ|ส่วน|หลังจาก|ต่อมา|ตอนนี้|ปกติ|คนปัจจุบัน|มี|เป็น|เกิด|ใช้|พบ|ได้|ถูก|จน|รวม|ใน|จาก|นับ|เพื่อ|ถ้า|หาก|สำหรับ|ตั้งแต่|เมือง|ภาษา|ประชากร|คำว่า|ผู้|ชื่อ)/;
const bare = t => String(t || '').replace(/ \(.*\)$/, '').replace(/^(ประเทศ|จังหวัด)(?=.{3})/, '');
function noAlias(s, title) { // "แมว หรือคำสุภาพว่า วิฬาร์ เป็นสัตว์..." -> "แมว เป็นสัตว์..."
  const c = bare(title), i = s.indexOf(c); if (!c || i < 0 || i > 12) return s; const at = i + c.length, m = /^[^\s]{0,24} (?:หรือ|มีชื่อ|ชื่อ|เรียก|รู้จัก|ที่รู้จัก|หรือที่|ย่อว่า|เดิมชื่อ)[\s\S]{0,170}? (?=(?:เป็น(?!ทางการ|ที่รู้จัก|ที่ยอมรับ)|คือ|หมายถึง)[ก-๙])/.exec(s.slice(at)); return m ? s.slice(0, at) + ' ' + s.slice(at + m[0].length) : s;
}
function chunks(text, title) { // ภาษาไทยเว้นวรรคแทนจบประโยค จึงต่อวรรคให้ได้บรรทัดที่อ่านจบในตัว
  const out = []; let first = true;
  for (let para of strip(text).split(/\n+/)) { if (first && title) para = noAlias(para, title); first = false;
    const parts = plain(para).split(' ').filter(Boolean); let cur = '';
    for (let i = 0; i < parts.length; i++) { const w = parts[i], n = [...cur].length, glue = (/(คม|ยน|พันธ์)$/.test(cur) && /^\d/.test(w)) || /\d$|[a-z]$|(ปี|เมื่อ|วันที่|ที่|ของ|คือ|เช่น|ได้แก่|และ|หรือ|กับ|ประมาณ|ใน|ถึง|ดังนั้น|แต่|โดย|เพราะ|ซึ่ง|,)$/i.test(cur) || /^และ(?!มี|เป็น|ได้|ทำ|ถูก|ใช้|ยัง|เกิด|กลาย)/.test(w) || /^และ(?!มี|เป็น|ได้|ทำ|ถูก|ใช้|ยัง|เกิด|กลาย)/.test(parts[i + 1] || '') && /,|ประเทศ|จังหวัด/.test(cur.slice(-40)) || /^(\d|หรือ|ถึง|[a-z%])/i.test(w);
      if (cur && ((n > 34 && LEAD.test(w) && !glue) || n + [...w].length > 105 && !glue || n > (/^\d/.test(w) ? 160 : 130))) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
    if (cur) out.push(cur);
  }
  let L = out.map(x => x.replace(/^(โดยที่|โดย|ซึ่ง|และ(?!นำ)|อนึ่ง|ทั้งนี้|ดังนั้น) ?/, '').replace(/[,;:]$/, '').trim()).filter(x => [...x].length > 9);
  if (title && L[1] && L[0] === bare(title) && /^(เป็น|คือ|หมายถึง)/.test(L[1])) L.splice(0, 2, L[0] + ' ' + L[1]);
  if (L[0] && title) { const c = bare(title), h = L[0], m = /^(.{0,70}?) ?(หมายถึง|คือ|เป็น(?=[ก-๙]))/.exec(h); if (m && (h.startsWith(c) || m[1].includes(c))) L[0] = (/[ก-๙]/.test(c) && [...c].length < 32 ? c + (/[0-9a-z]$/i.test(c) ? ' ' : '') : '') + (m[2] === 'เป็น' ? 'เป็น' : 'คือ') + h.slice(m[0].length).trim(); }
  return L;
}
const FOCUS = [[/ทำไม|เพราะ|สาเหตุ|เกิดจาก|why/, /เพราะ|เกิดจาก|สาเหตุ|ทำให้|ส่งผล/], [/ใคร|who/, /คือ|โดย|คนปัจจุบัน|ชื่อ/], [/เมื่อไ|วันไหน|ปีไหน|when/, /ปี \d|เมื่อ \d/], [/กี่|เท่าไ|มากแค่ไหน|how (many|much)/, /\d/], [/ที่ไหน|อยู่ไหน|where/, /ตั้งอยู่|อยู่ใน|อยู่ที่|ประเทศ|จังหวัด/], [/รักษา|แก้/, /รักษา|ยา|ป้องกัน/], [/อาการ/, /อาการ/], [/ตอนนี้|ปัจจุบัน|ล่าสุด/, /ตอนนี้|ล่าสุด|ปี 25[67]\d|ปี 202\d/], [/มีอะไรบ้าง|มีไรบ้าง|ประเภท|ชนิด/, /ได้แก่|เช่น|มี/], [/ประโยชน์|ข้อดี/, /ช่วย|ประโยชน์|ลด/], [/อันตราย|ข้อเสีย/, /อันตราย|เสี่ยง|ผลเสีย/]];
function choose(L, q, ph, k = 2) { // คำจำกัดความ กับอีกบรรทัดที่ตรงคำถามที่สุด รวมกันให้พอดีบับเบิลเดียว
  const f = FOCUS.filter(([a]) => a.test(q)).map(x => x[1]); if (!f.length && L[0] && [...L[0]].length > 54) return [0]; // ถามแค่ว่าคืออะไร คำจำกัดความบรรทัดเดียวพอ
  const sc = L.map((x, i) => [i, (i === 0 ? 3 : 0) + f.reduce((s, r) => s + (r.test(x) ? 2.2 : 0), 0) + ph.reduce((s, p) => s + (x.includes(p) ? .6 : 0), 0) - i * .12 - ([...x].length > 120 ? 1 : 0)]);
  const out = []; let n = 0; for (const [i] of sc.sort((a, b) => b[1] - a[1])) { const c = [...L[i]].length; if (out.length && n + c > 190) continue; out.push(i); n += c; if (out.length >= k || n > 110) break; } return out.sort((a, b) => a - b);
}

/* ---------- แหล่งข้อมูล ---------- */
const wikiUrl = (l, t) => 'https://' + l + '.wikipedia.org/wiki/' + E(t.replace(/ /g, '_'));
const api = (l, p) => get('https://' + l + '.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&' + p);
async function wiki(l, params, props = '') { const r = await api(l, 'action=query&prop=extracts%7Cpageprops' + props + '&explaintext=1&redirects=1&' + params); return ((r.query && r.query.pages) || []).filter(p => p.extract && !p.missing && !(p.pageprops && 'disambiguation' in p.pageprops)).sort((a, b) => (a.index || 0) - (b.index || 0)).map(p => ({ ...p, lang: l, qid: p.pageprops && p.pageprops.wikibase_item })); }
// แปล: MyMemory ก่อน ถ้าโควตาหมดหรือล่ม ใช้ MinT ของ Wikimedia
const TR = new Map(), BADTR = /MYMEMORY WARNING|QUERY LENGTH|INVALID|LIMIT EXCEEDED/;
async function tr(text, from, to) {
  const t = text.slice(0, 480), k = from + to + t; if (TR.has(k)) return TR.get(k); let x = '';
  try { const r = await get('https://api.mymemory.translated.net/get?langpair=' + from + '%7C' + to + '&q=' + E(t), 6000); x = (r.responseData && r.responseData.translatedText) || ''; if (+r.responseStatus !== 200 || BADTR.test(x)) x = ''; } catch (e) {}
  if (!x) try { const c = new AbortController(), z = setTimeout(() => c.abort(), 9000), r = await fetch('https://translate.wmcloud.org/api/translate', { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source_language: from.slice(0, 2), target_language: to.slice(0, 2), format: 'text', content: t }) }); clearTimeout(z); x = (await r.json()).translation || ''; } catch (e) {}
  if (!x) throw new Error('translate'); x = x.replace(/&#39;|&quot;/g, "'").replace(/&amp;/g, '&').trim(); TR.set(k, x); return x;
}
const ENSTOP = new Set('why what who how is are was were the a an of in on to for do does did it that this and or be me you i can about tell explain between difference with from by at as meaning mean means'.split(' '));
const isTh = t => /[ก-๙]/.test(t), st = x => x.replace(/(ing|ed|es|s)$/, ''), CAUSE = /because|caus|due to|result|reason|owing|scatter/i;
const sents = t => strip(t).replace(/\n+/g, ' ').match(/[^.]+(?:\.(?=\d|[a-z])[^.]*)*\./g) || [strip(t).slice(0, 300)];
// คะแนนว่าหน้านี้ตรงกับที่ถามแค่ไหน ชื่อเรื่องตรง > คำอยู่ในวงเล็บต้นเรื่อง (ชื่ออังกฤษ) > คำอยู่ในเนื้อเรื่อง
const dice = (a, b) => { const g = x => { x = x.replace(/ /g, ''); const o = []; for (let i = 0; i < x.length - 1; i++) o.push(x.slice(i, i + 2)); return o; }, A = g(a), B = g(b), n = A.length + B.length; let k = 0; for (const x of A) { const i = B.indexOf(x); if (i >= 0) { k++; B.splice(i, 1); } } return n ? 2 * k / n : 0; }; // สะกดใกล้กันแค่ไหน
function score(p, ph) {
  const T = p.title.toLowerCase(), core = T.replace(/^(ประเทศ|จังหวัด|ภาวะ|การ|โรค|ความ)/, '').replace(/ \(.*\)$/, ''), X = p.extract.slice(0, 1200).toLowerCase(), H = X.slice(0, 170), all = ph.join(isTh(ph.join('')) ? '' : ' ').toLowerCase(); let s = 0;
  for (const a of ph) { const w = a.toLowerCase(), v = st(w); s += T === w || core === w ? 2 : T.includes(v) || (core.length > 2 && w.includes(core)) ? 1.3 : H.includes(v) ? 1.15 : X.includes(v) ? .5 : 0; }
  const like = dice(core, all); s = Math.max(s / ph.length, like > .6 ? like : 0);
  return s + (T === all || core === all ? 1 : 0) - Math.max(0, T.length - all.length) / 90 - (p.index || 0) * .05;
}
const list = (l, x, n = 5) => wiki(l, 'exintro=1&exlimit=' + n + '&generator=search&gsrlimit=' + n + '&gsrsearch=' + E(x), l === 'en' ? '%7Clanglinks&lllang=th&lllimit=20' : '').catch(() => []);
const exact = (l, t) => wiki(l, 'exintro=1&titles=' + t.map(E).join('%7C'), l === 'en' ? '%7Clanglinks&lllang=th' : '').catch(() => []);
const fuzzy = async (l, x) => { const r = await api(l, 'action=opensearch&profile=fuzzy&limit=3&search=' + E(x)).catch(() => null); return (r && r[1]) || []; }; // สะกดผิดก็ยังเดาให้
/* ---------- คลังที่เก็บไว้ในเว็บเอง (ดึงจาก Wikipedia มาแล้ว) ตอบได้แม้ออกเน็ตไม่ได้ ---------- */
const nk = s => String(s).toLowerCase().normalize('NFC').replace(/[\s\-_.,'’"“”()/:]+/g, ''), DIR = 'data/';
let K = null, KP = null; const KT = new Map();
const local = async u => { const r = await fetch(u); if (!r.ok) throw new Error('http ' + r.status); return r; };
function know() { // ดัชนีชื่อเรื่อง โหลดครั้งเดียว
  return KP = KP || (async () => {
    const B = root.TA_KNOW, txt = B ? B.index : await (await local(DIR + 'know/index.txt')).text(), M = new Map(), L = txt.split('\n').map(l => { const [t, e, a] = l.split('\t'); return { t, e: e || '', a: a ? a.split('|') : [] }; });
    L.forEach((x, i) => [x.t, x.e, x.e.replace(/ \(.*\)$/, ''), x.t.replace(/ \(.*\)$/, ''), ...x.a].forEach((k, j) => { k = nk(k); if (k && (!M.has(k) || (j === 0 && nk(L[M.get(k)].t) !== k))) M.set(k, i); })); return K = { L, M, keys: [...M.keys()] };
  })().catch(() => { KP = null; return null; });
}
async function text(i) { if (K && K.L[i] && K.L[i].extra) return null; const B = root.TA_KNOW; if (B) return B.text[i]; const n = Math.floor(i / 100); if (!KT.has(n)) KT.set(n, local(DIR + 'know/' + n + '.json').then(r => r.json()).catch(() => { KT.delete(n); return null; })); const P = await KT.get(n); return P && P[i % 100]; }
async function stored(ph) { // ตรงเป๊ะ > มีคำนั้นอยู่ในชื่อ > สะกดใกล้กัน
  const D = await know(); if (!D || !ph.length) return []; const all = nk(ph.join('')), hit = new Map(), put = (i, v) => { if ((hit.get(i) || 0) < v) hit.set(i, v); };
  if (D.M.has(all)) put(D.M.get(all), 3);
  if (ph.length > 1) for (const p of ph) if (nk(p).length > 2 && D.M.has(nk(p))) put(D.M.get(nk(p)), 1.6 - ph.indexOf(p) * .1);
  if (!hit.size && all.length > 3) { const near = [], g = new Set(); for (let i = 0; i < all.length - 1; i++) g.add(all.slice(i, i + 2)); for (const k of D.keys) { if (Math.abs(k.length - all.length) > Math.max(6, all.length * .6)) continue; if (k.length > 3 && (k.includes(all) || (all.includes(k) && k.length / all.length > .72))) { near.push([k, .55 + .5 * Math.min(k.length, all.length) / Math.max(k.length, all.length)]); continue; } let c = 0; for (const b of g) if (k.includes(b)) c++; if (c / g.size > .55) { const v = dice(k, all); if (v > .62) near.push([k, v]); } } near.sort((a, b) => b[1] - a[1]).slice(0, 4).forEach(([k, v]) => put(D.M.get(k), v)); }
  const out = []; for (const [i, v] of [...hit].sort((a, b) => b[1] - a[1]).slice(0, 4)) { const x = await text(i); if (x) out.push({ title: D.L[i].t, enTitle: D.L[i].e || undefined, extract: x[1], qid: x[0], lang: 'th', score: v, kept: true }); } return out;
}
async function candidates(q, ph) {
  const S = await stored(ph).catch(() => []); if (S[0] && S[0].score >= 2.5) return S; // มีในคลังตรงตัว ตอบได้ทันที
  const L = await live(q, ph).catch(() => []); if (!S.length) return L;
  return [...L, ...S.filter(s => !L.some(l => l.title === s.title))].sort((a, b) => b.score - a.score);
}
async function live(q, ph) { // ค้นสด เรียงจากตรงที่สุด
  const joined = isTh(ph.join('')) ? ph.join('') : ph.join(' '), spaced = ph.join(' '), lat = ph.filter(p => !isTh(p)); let C = [];
  const add = (P, w, bonus = 0) => P.forEach(p => { if (!C.some(c => c.lang === p.lang && c.title === p.title)) C.push({ ...p, score: score(p, w) + bonus }); });
  add(await exact('th', [...new Set([joined, spaced])]), ph, 1.5); if (C.length && C[0].score > 2) return C;
  add(await list('th', spaced), ph);
  if (!C.some(c => c.score >= 1.15)) {
    let en = lat.length === ph.length ? spaced : ''; if (!en) en = (await tr(ph.map(p => isTh(p) ? p : ' ' + p + ' ').join(' ').trim(), 'th', 'en').catch(() => lat.join(' '))).replace(/[?.]/g, '');
    const w = en.toLowerCase().replace(/[^a-z0-9 \-]/g, ' ').split(/\s+/).filter(x => x && !ENSTOP.has(x));
    if (w.length) { const x = await exact('en', [en, w.join(' ')]); add(x, [w.join(' ')], 1); if (!x.length) { add(await list('en', w.join(' ')), w); } 
      if (!C.some(c => c.score >= .9)) { const f = [...await fuzzy('en', w.join(' ')), ...(isTh(joined) ? await fuzzy('th', joined) : [])].slice(0, 3); if (f.length) { const fe = f.filter(t => !isTh(t)), ft = f.filter(isTh); if (fe.length) (await exact('en', fe)).forEach((p, i) => { if (!C.some(c => c.title === p.title)) C.push({ ...p, score: .85 - i * .1 }); }); if (ft.length) (await exact('th', ft)).forEach((p, i) => { if (!C.some(c => c.title === p.title)) C.push({ ...p, score: .85 - i * .1 }); }); } } }
  }
  C.sort((a, b) => b.score - a.score);
  // หน้าอังกฤษที่มีฉบับไทย ใช้ฉบับไทย
  for (const c of C.slice(0, 3)) if (c.lang === 'en' && c.langlinks && c.langlinks[0]) { const t = (await exact('th', [c.langlinks[0].title || c.langlinks[0]['*']]))[0]; if (t && t.extract.length > 60) { c.enTitle = c.title; Object.assign(c, { lang: 'th', title: t.title, extract: t.extract, qid: t.qid || c.qid }); } }
  return C.filter((c, i) => C.findIndex(x => x.title === c.title) === i);
}
async function linesOf(c, q, ph) { // อ่านหน้าแล้วย่อเหลือบับเบิลเดียว
  if (c.lang === 'th') { c.L = c.L || chunks(c.extract, c.title); const I = choose(c.L, q, ph); c.used = new Set(I); return I.map(i => c.L[i]); }
  const S = c.S = c.S || sents(c.extract), why = /ทำไม|เพราะ|สาเหตุ|why/i.test(q), I = S.slice(0, 9).map((x, i) => [i, (i ? 0 : 2.5) - i * .15 + (why && CAUSE.test(x) ? 3 : 0) - (x.length > 280 ? .8 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, why ? 2 : 1).map(x => x[0]).sort((a, b) => a - b); c.used = new Set(I);
  const out = []; for (const i of I) out.push(...await thai(S[i].trim(), c.title)); return out;
}
async function thai(x, title) { try { const L = chunks(await tr(x, 'en', 'th'), title || ''); const out = []; let n = 0; for (const y of L) { if (out.length && n + [...y].length > 210) break; out.push(y); n += [...y].length; } return out.length ? out : [x]; } catch (e) { return [x]; } } // แปลไม่ได้จริงๆ ให้ภาษาอังกฤษไปเลย ดีกว่าไม่ตอบ
const from = c => [{ t: 'Wikipedia', u: wikiUrl(c.lang, c.title) }];
async function dict(w) { const r = await get('https://api.dictionaryapi.dev/api/v2/entries/en/' + E(w), 6000).catch(() => null), d = r && r[0] && r[0].meanings && r[0].meanings[0] && r[0].meanings[0].definitions[0].definition; return d ? { lines: await thai(d, ''), src: [{ t: 'Free Dictionary', u: 'https://en.wiktionary.org/wiki/' + E(w) }] } : null; }
async function simple(c) { // อธิบายใหม่ให้ง่ายกว่าเดิม: คำจำกัดความสั้นๆ จาก Wikidata
  if (!c.qid) return null; const e = (await get(WD + 'action=wbgetentities&props=descriptions&languages=th%7Cen&ids=' + c.qid)).entities[c.qid].descriptions || {}; const d = e.th ? e.th.value : e.en ? await tr(e.en.value, 'en', 'th').catch(() => '') : ''; return d && d.length > 5 ? { lines: ['ง่ายๆ ก็คือ' + d.replace(/^คือ/, '')], src: [{ t: 'Wikidata', u: 'https://www.wikidata.org/wiki/' + c.qid }] } : null;
}
let NP = null; const newsKept = () => NP = NP || local(DIR + 'news.json').then(r => r.json()).then(L => L.map(x => ({ ...x, d: new Date(x.d) }))).catch(() => { NP = null; return []; });
async function news(q, days) { try { return await newsLive(q, days); } catch (e) { const L = await newsKept(), w = q.split(' ').filter(Boolean); if (!L.length) throw e; return q === 'ไทย' ? L : L.filter(x => about(x.t, w) >= .3); } }
async function newsLive(q, days) {
  const u = 'https://news.google.com/rss/search?q=' + E(q + (days ? ' when:' + days + 'd' : '')) + '&hl=th&gl=TH&ceid=TH:th'; const r = await get('https://api.rss2json.com/v1/api.json?rss_url=' + E(u), 12000);
  if (r.status !== 'ok') throw new Error('news'); return (r.items || []).map(x => { const m = /^(.*?)\s+-\s+([^-]+)$/.exec(x.title.replace(/&amp;/g, '&')) || [0, x.title, '']; return { t: m[1], s: m[2].trim(), d: new Date(String(x.pubDate).replace(' ', 'T') + 'Z'), u: x.link }; }).filter(x => /^https:/.test(x.u) && !/facebook|youtube|tiktok|blockdit|pantip/i.test(x.s) && x.t.length < 200);
}
const day = d => isNaN(d) ? '' : d.getDate() + ' ' + MON[d.getMonth()];
const head = t => { let x = t.replace(/\s*[|｜]\s*[^|｜]*$/, '').replace(/[“”‘’"'!]/g, ' ').replace(/^(ด่วน|สรุป|สรุปข่าว|เปิด|ชมคลิป|คลิป)\s*[:：]?\s+/, '').replace(/\s*\/\s*/g, ' / ').replace(/\s+/g, ' ').trim(); if ([...x].length > 100) { const c = [...x].slice(0, 98).join(''), i = c.lastIndexOf(' '); x = (i > 45 ? c.slice(0, i) : c).trim(); } return x; };
const toks = ph => [...new Set(ph.flatMap(p => SEG ? [...SEG.segment(p)].filter(x => x.isWordLike).map(x => x.segment) : [p]))].filter(w => [...w].length > 2 && !STOP.has(w));
const about = (t, ph) => { const w = toks(ph); return Math.max(ph.filter(p => t.includes(p)).length / (ph.length || 1), w.filter(x => t.includes(x)).length / (w.length || 1)); }; // พาดหัวพูดถึงเรื่องที่ถามแค่ไหน
function pickNews(L, ph, k = 3) { const seen = []; if (ph.join('') !== 'ไทย') L = L.filter(x => about(x.t, ph) >= .3); return L.map(x => [x, about(x.t, ph) * 2 + Math.max(0, 1 - (Date.now() - x.d) / 26e8) - (/ข่าวเด่น|ประจำวันที่|เช้าวันที่|รวมข่าว|ดวง|หวย/.test(x.t) ? 1.5 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(x => { const g = new Set(phrases(x.t)); if (seen.some(o => [...g].filter(y => o.has(y)).length >= Math.max(3, g.size * .6))) return false; seen.push(g); return true; }).slice(0, k); }

/* ---------- ข้อเท็จจริงสั้นๆ จาก Wikidata ---------- */
const FACTS = [
  [/เมืองหลวง(?:ของ|ประเทศ)*(.+)/, 'P36', (s, v) => 'เมืองหลวงของ' + s + 'คือ' + v], [/(?:ประชากร(?:ของ|ใน)?(.+?)(?:มี|กี่|เท่า|ประมาณ|$)|(.+?)มี(?:ประชากร|คน)(?:กี่|เท่า))/, 'P1082', (s, v) => s + 'มีประชากรราวๆ ' + v + ' คน'],
  [/(?:นายกรัฐมนตรี|นายกฯ|นายก)(?!สมาคม|เทศมนตรี|อบ)(.*)/, 'P6', (s, v) => 'ตอนนี้คือ' + v, 'ไทย'], [/(?:ประธานาธิบดี|ปธน\.?)(.*)/, 'P35', (s, v) => 'ตอนนี้คือ' + v, ''], [/(?:ซีอีโอ|ceo)(?:ของ| of)?(.+)/i, 'P169', (s, v) => 'ซีอีโอ ' + s + ' คือ' + v],
  [/ใคร(?:เป็นคน)?(?:แต่ง|เขียน|ประพันธ์)(?:เรื่อง|หนังสือ|นิยาย)?(.+)/, 'P50', (s, v) => 'คนเขียนคือ' + v], [/ใคร(?:เป็นคน)?(?:ก่อตั้ง|เป็นผู้ก่อตั้ง)(?:บริษัท)?(.+)/, 'P112', (s, v) => 'คนก่อตั้งคือ' + v], [/ใคร(?:เป็นคน)?(?:คิดค้น|ประดิษฐ์|คิด)(.+)/, 'P61', (s, v) => 'คนคิดค้นคือ' + v],
  [/(.+?)สูง(?:กี่เมตร|เท่าไ)/, 'P2044', (s, v) => s + 'สูง ' + v + ' เมตร'], [/(.+?)(?:อายุเท่าไ|อายุกี่|เกิดวันไหน|เกิดเมื่อไ|เกิดปีไหน|เกิดปีอะไร)/, 'P569', (s, v) => v], [/สกุลเงิน(?:ของ|ประเทศ)*(.+)/, 'P38', (s, v) => s + 'ใช้' + v], [/ภาษาราชการ(?:ของ|ประเทศ)*(.+)/, 'P37', (s, v) => 'ภาษาราชการของ' + s + 'คือ' + v],
];
const subj = s => phrases(s).join(' ').replace(/^(ประเทศ|คน)(?=.{2})/, '').trim();
const WD = 'https://www.wikidata.org/w/api.php?format=json&origin=*&';
async function fact(q, rule, name) { const a = await fact1(rule, name); if (a || !/[ก-๙]/.test(name)) return a; const en = await tr(name, 'th', 'en').catch(() => ''); return en && !/[ก-๙]/.test(en) ? fact1(rule, en.replace(/[.?]/g, '')) : null; } // ค้นชื่อไทยไม่เจอ ลองชื่ออังกฤษ
async function fact1(rule, name) {
  const [, P, say] = rule; if (!name) return null;
  const f = await get(WD + 'action=wbsearchentities&language=' + (/[ก-๙]/.test(name) ? 'th' : 'en') + '&uselang=th&limit=4&search=' + E(name)); const ids = (f.search || []).map(x => x.id); if (!ids.length) return null;
  const e = (await get(WD + 'action=wbgetentities&props=claims%7Clabels%7Csitelinks&languages=th%7Cen&sitefilter=thwiki%7Cenwiki&ids=' + ids.join('%7C'))).entities;
  for (const id of ids) { const x = e[id], c = ((x && x.claims && x.claims[P]) || []).filter(c => c.rank !== 'deprecated' && c.mainsnak.datavalue); if (!c.length || !Object.keys(x.sitelinks || {}).length) continue;
    let g = c.filter(c => c.rank === 'preferred'); if (!g.length) { g = c.filter(c => !(c.qualifiers && c.qualifiers.P582)); if (!g.length) g = c.slice(-1); }
    const v = g.map(c => c.mainsnak.datavalue.value), s = (x.labels.th || x.labels.en || {}).value || name; let out;
    if (v[0].id) { const l = (await get(WD + 'action=wbgetentities&props=labels&languages=th%7Cen&ids=' + v.slice(0, 3).map(a => a.id).join('%7C'))).entities; out = v.slice(0, 3).map(a => { const z = l[a.id].labels; return (z.th || z.en || {}).value; }).filter(Boolean).join(' กับ'); if (/^[a-z]/i.test(out)) out = ' ' + out; }
    else if (v[0].amount) out = num(v[v.length - 1].amount, 0);
    else if (v[0].time) { const m = /^\+(\d{4})-(\d\d)-(\d\d)/.exec(v[0].time); if (!m) continue; const n = new Date(), full = m[2] !== '00' && m[3] !== '00'; const dead = x.claims.P570; const age = n.getFullYear() - m[1] - (full && (n.getMonth() + 1 < +m[2] || (n.getMonth() + 1 === +m[2] && n.getDate() < +m[3])) ? 1 : 0); out = 'เกิด ' + (full ? +m[3] + ' ' + MON[m[2] - 1] + ' ' : 'ปี ') + (+m[1] + 543) + (dead ? ' เสียชีวิตแล้ว' : full ? ' ตอนนี้อายุ ' + age : ''); }
    if (!out) continue; const l = x.sitelinks.thwiki ? 'th' : 'en'; return { lines: [say(s.replace(/^ประเทศ/, ''), out)], src: [{ t: 'Wikipedia', u: wikiUrl(l, x.sitelinks[l + 'wiki'].title) }], name: s };
  }
  return null;
}

/* ---------- อากาศ เงิน ทอง แปลภาษา ---------- */
const SKY = c => c === 0 ? 'ฟ้าโปร่ง' : c < 3 ? 'มีเมฆบ้าง' : c === 3 ? 'เมฆเยอะ' : c < 50 ? 'มีหมอก' : c < 60 ? 'ฝนปรอยๆ' : c < 70 || (c > 79 && c < 83) ? 'มีฝน' : c < 80 || c === 85 || c === 86 ? 'หิมะตก' : 'ฝนฟ้าคะนอง';
const placeOf = q => phrases(q.replace(/อากาศ|พยากรณ์|อุณหภูมิ|ฝน|ตก|หนาว|ร้อน|ฝุ่น|pm ?2\.?5|เยอะ|องศา|weather|จังหวัด|อำเภอ|จะ|แดดออก|แดด|มะรืน|คืนนี้|เย็นนี้|เช้านี้|บ่ายนี้/gi, ' ')).join(' ');
const CITY = { กทม: 'กรุงเทพ', กรุงเทพฯ: 'กรุงเทพ', กรุงเทพมหานคร: 'กรุงเทพ', โคราช: 'นครราชสีมา', หาดใหญ่: 'Hat Yai', พัทยา: 'Pattaya', เกาะเต่า: 'Koh Tao', ภูเก็ต: 'Phuket' };
async function weather(q, place) {
  let r = await get('https://geocoding-api.open-meteo.com/v1/search?count=5&language=th&name=' + E(CITY[place] || place)); if (!r.results && /[ก-๙]/.test(place)) r = await get('https://geocoding-api.open-meteo.com/v1/search?count=5&language=th&name=' + E(await tr(place, 'th', 'en')));
  const g = (r.results || []).sort((a, b) => (b.country_code === 'TH') - (a.country_code === 'TH') || (b.population || 0) - (a.population || 0))[0]; if (!g) return null;
  const at = 'latitude=' + g.latitude + '&longitude=' + g.longitude, src = [{ t: 'Open-Meteo', u: 'https://open-meteo.com/' }];
  if (/ฝุ่น|pm/i.test(q)) { const a = await get('https://air-quality-api.open-meteo.com/v1/air-quality?' + at + '&current=pm2_5&timezone=auto'), v = a.current.pm2_5; return { lines: [g.name + 'ตอนนี้ PM2.5 ราวๆ ' + num(v) + ' ไมโครกรัม', v <= 15 ? 'อากาศดี ออกไปได้เลย' : v <= 37.5 ? 'พอไหว ไม่ได้แย่มาก' : v <= 75 ? 'เริ่มแย่ละ ใส่แมสก์ด้วย' : 'แย่มาก อยู่ในห้องดีกว่า'], src }; }
  const w = await get('https://api.open-meteo.com/v1/forecast?' + at + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&current=temperature_2m,weather_code&timezone=auto&forecast_days=3');
  const i = /มะรืน/.test(q) ? 2 : /พรุ่งนี้|tomorrow/.test(q) ? 1 : 0, d = w.daily, p = d.precipitation_probability_max[i], when = ['วันนี้', 'พรุ่งนี้', 'มะรืน'][i];
  return { lines: [g.name + when + SKY(d.weather_code[i]) + ' ' + num(d.temperature_2m_min[i]) + ' ถึง ' + num(d.temperature_2m_max[i]) + ' องศา', p < 5 ? 'ไม่น่ามีฝน' : p >= 60 ? 'โอกาสฝน ' + p + '% พกร่มเลย' : p >= 30 ? 'โอกาสฝน ' + p + '% พกร่มไว้ก็ดี' : 'โอกาสฝนแค่ ' + p + '% น่าจะไม่ตก', ...(i ? [] : ['ตอนนี้ ' + num(w.current.temperature_2m) + ' องศา'])], src };
}
const CUR = [['USD', /ดอลลาร์?(?!ออส|สิง|ฮ่อง|แคน|ไต้)|ดอล(?!ฟ)|usd|เหรียญสหรัฐ/i, 'ดอลลาร์'], ['EUR', /ยูโร|eur/i, 'ยูโร'], ['JPY', /เยน|jpy|yen/i, 'เยน'], ['GBP', /ปอนด์|gbp/i, 'ปอนด์'], ['CNY', /หยวน|cny|rmb/i, 'หยวน'], ['KRW', /วอน|krw/i, 'วอน'], ['HKD', /ฮ่องกง|hkd/i, 'ดอลลาร์ฮ่องกง'], ['SGD', /สิงคโปร์|sgd/i, 'ดอลลาร์สิงคโปร์'], ['AUD', /ออสเตรเลีย|aud/i, 'ดอลลาร์ออสเตรเลีย'], ['TWD', /ไต้หวัน|twd/i, 'ดอลลาร์ไต้หวัน'], ['EGP', /ปอนด์อียิปต์|egp/i, 'ปอนด์อียิปต์'], ['INR', /รูปี|inr/i, 'รูปี'], ['VND', /ดอง(?!แช)|vnd/i, 'ดอง'], ['CHF', /ฟรังก์|chf/i, 'ฟรังก์สวิส']];
const FXQ = /กี่บาท|เป็นบาท|ค่าเงิน|เรท|อัตราแลก|แลกเงิน|เท่ากับกี่|to thb/i;
async function fx(q, c) { const r = await get('https://open.er-api.com/v6/latest/' + c[0]), m = /([\d,]+(?:\.\d+)?)\s*(ล้าน|แสน|หมื่น|พัน)?/.exec(q), n = m ? +m[1].replace(/,/g, '') * ({ ล้าน: 1e6, แสน: 1e5, หมื่น: 1e4, พัน: 1e3 }[m[2]] || 1) : ['JPY', 'KRW', 'VND'].includes(c[0]) ? 100 : 1; return { lines: [num(n, 2) + ' ' + c[2] + 'ได้ประมาณ ' + num(n * r.rates.THB, 2) + ' บาท', 'เป็นเรทกลางของวันนี้ ไปแลกจริงจะต่างนิดนึง'], src: [{ t: 'ExchangeRate-API', u: 'https://www.exchangerate-api.com/' }] }; }
async function gold() { const [g, r] = await Promise.all([get('https://api.gold-api.com/price/XAU'), get('https://open.er-api.com/v6/latest/USD')]), b = g.price / 31.1035 * 15.244 * .965 * r.rates.THB; return { lines: ['ทองโลกตอนนี้ออนซ์ละ ' + num(g.price) + ' ดอลลาร์', 'คิดเป็นทองไทยประมาณบาทละ ' + num(Math.round(b / 50) * 50), 'อันนี้คำนวณเอง ราคาหน้าร้านดูที่สมาคมค้าทองคำอีกที'], src: [{ t: 'gold-api.com', u: 'https://gold-api.com/' }] }; }
const COIN = [['bitcoin', /บิทคอย|บิตคอย|bitcoin|btc/i, 'Bitcoin'], ['ethereum', /อีเธอ|อีเทอ|ethereum|\beth\b/i, 'Ethereum'], ['solana', /solana|\bsol\b/i, 'Solana'], ['dogecoin', /โดจ|doge/i, 'Dogecoin']];
async function coin(c) { const r = (await get('https://api.coingecko.com/api/v3/simple/price?vs_currencies=thb,usd&include_24hr_change=true&ids=' + c[0]))[c[0]], d = r.usd_24h_change; return { lines: [c[2] + ' ตอนนี้ ' + num(r.usd, r.usd < 10 ? 3 : 0) + ' ดอลลาร์', 'ราวๆ ' + num(r.thb, r.thb < 100 ? 2 : 0) + ' บาท', ...(d ? [(d > 0 ? 'ขึ้นมา ' : 'ลงไป ') + num(Math.abs(d), 1) + '% จากเมื่อวาน'] : [])], src: [{ t: 'CoinGecko', u: 'https://www.coingecko.com/' }] }; }
function toTranslate(q) {
  let m = /^(?:ช่วย)?แปล(?:คำว่า|ประโยค(?:นี้)?|คำ|ว่า|ให้หน่อย|หน่อย)?\s*[:：]?\s*(.+?)\s*(?:เป็น(?:ภาษา)?(อังกฤษ|ไทย|จีน|ญี่ปุ่น|เกาหลี))?\s*(?:ให้หน่อย|หน่อย|ให้ที|ที)?$/.exec(q); let t = m && m[1], to = m && m[2];
  if (!t && (m = /^(.+?)\s*(?:แปลว่า(?:อะไร|ไร)|ความหมายคือ|หมายความว่า(?:อะไร|ไร))/.exec(q)) && /^[\x20-\x7e]+$/.test(m[1])) t = m[1];
  if (!t && (m = /^(.+?)\s*(?:ภาษา)?(อังกฤษ|จีน|ญี่ปุ่น|เกาหลี)(?:เขียน|พูด|เรียก|คือ)?(?:ว่า)?(?:ไง|ยังไง|อะไร|ไร)/.exec(q))) { t = m[1]; to = m[2]; }
  if (!t || [...t].length < 2) return null; const th = /[ก-๙]/.test(t); return { t: t.trim(), a: th ? 'th' : /[\u4e00-\u9fff]/.test(t) ? 'zh-CN' : 'en', b: { อังกฤษ: 'en', ไทย: 'th', จีน: 'zh-CN', ญี่ปุ่น: 'ja', เกาหลี: 'ko' }[to] || (th ? 'en' : 'th') };
}

/* ---------- ตัดสินใจว่าจะไปหาที่ไหน ---------- */
let C = null; // เรื่องล่าสุด ไว้ตอบคำถามต่อเนื่อง
const google = q => ({ t: 'ลองค้นต่อใน Google', u: 'https://www.google.com/search?q=' + E(clean(q)) });
const miss = (q, ph) => { C = { kind: 'miss', q, ph: ph || phrases(q) }; return { lines: ['หาไม่เจออะ หมายถึงเรื่องไหน ขยายความหน่อย'], go: google(q), src: [], miss: true, ask: true }; };
const NEWS = /ข่าว|ล่าสุด|สถานการณ์|เมื่อคืน|เมื่อวาน|ผลบอล|ใครชนะ|หุ้น|ปัจจุบัน|ช่วงนี้|ตอนนี้|วันนี้|อาทิตย์นี้|เดือนนี้|ปีนี้|เกิดอะไรขึ้น|เลือกตั้ง|ถึงไหน|ราคา|เปิดตัว|เปิดเมื่อไ|วันไหน|ดอกเบี้ย|ค่าแรง|หวย|น้ำท่วม|แผ่นดินไหว|พายุ|news|latest|today/i;
const THINK = /มีผล|ส่งผล|ผลกระทบ|กระทบ|วิเคราะห์|แนวโน้ม|จะขึ้น|จะลง|ควร|คิดว่า|อนาคต/;
const RECO = /แนะนำ|(อะไร|ไร|ไหน|ยังไง)ดี|วิธี|ทำยังไง|ยังไงให้|ต้องทำ|ใช้อะไรบ้าง|ใช้ไรบ้าง|รีวิว|how to/i;
async function byNews(q, ph, opt = {}) {
  const k = ph.join(' ') || 'ไทย'; let L = [], days = opt.any ? 0 : 14; L = await news(k, days); if (L.length < 3 && days) L = L.concat(await news(k, 90).catch(() => [])); if (L.length < 2 && !opt.any) L = L.concat(await news(k, 0).catch(() => []));
  const P = pickNews(L, ph, 8); if (!P.length) return null; const A = P.slice(0, 2); C = { kind: 'news', q, ph, rest: P.slice(2) };
  const src = A.map(x => ({ t: x.s || 'Google News', u: x.u }));
  if (opt.reco) return { lines: ['เลือกให้เองไม่ได้อะ แต่มีคนเขียนไว้', ...A.map(x => head(x.t))], src };
  return { lines: [...(THINK.test(q) ? ['วิเคราะห์เองไม่ได้อะ แต่ข่าวที่เจอคือ'] : []), ...A.map(x => head(x.t) + (day(x.d) ? ' (' + day(x.d) + ')' : ''))], src };
}
function open(c, q, ph, alt, maybe) { C = { kind: 'wiki', q, ph, page: c, alt, maybe }; }
const nameOf = (c, ph) => { const t = c.title.replace(/ \(.*\)$/, ''); return c.enTitle && !isTh(ph.join('')) && isTh(t) ? c.enTitle.replace(/ \(.*\)$/, '') + ' (' + t + ')' : t; };
async function byWiki(q, ph, strict) {
  if (!ph.length) return null;
  if (/ต่างกัน|ต่างจาก|เทียบ|vs/i.test(q) && ph.length === 2) { const a = [], src = []; for (const p of ph) { const c = (await candidates(p, [p]))[0]; if (c && c.score >= .9) { a.push(p + ': ' + (await linesOf(c, '', [p]))[0]); src.push(...from(c)); C = { kind: 'wiki', q, ph, page: c, alt: [] }; } } if (a.length === 2) return { lines: a, src }; }
  const L = await candidates(q, ph), c = L[0]; if (!c || c.score < (strict ? 1.15 : .6)) return null;
  const core = c.title.replace(/ \(.*\)$/, ''), sure = c.score >= 1.15 || (c.score >= .9 && ph.some(p => p.includes(core) || core.includes(p))), x = await linesOf(c, q, ph); if (!x.length) return null; open(c, q, ph, L.slice(1, 4).filter(y => y.score > .4), !sure);
  if (/ทำไม|เพราะอะไร|สาเหตุ|เกิดจาก|why/i.test(q) && !x.some(y => /เพราะ|เกิดจาก|สาเหตุ|ทำให้/.test(y) && about(y, ph) >= .6)) { const b = (await because(y => about(y, ph) >= .6).catch(() => [])); if (b.length) x.push(...told(b)); else { const e = await whyEn(q).catch(() => null); if (e) { open({ ...e.p, S: sents(e.p.extract), used: new Set() }, q, ph, []); return { lines: await thai(e.y, ''), src: from(e.p) }; } return { lines: [...x, 'แต่ที่ค้นมาไม่ได้บอกเหตุผลไว้อะ'], src: from(c), go: google(q) }; } }
  const said = ph.some(p => c.title.toLowerCase().includes(p.toLowerCase()) || p.toLowerCase().includes(c.title.toLowerCase()));
  return { lines: [...(sure ? (!said && isTh(c.title) && !(isTh(ph.join('')) && !c.enTitle) && !/ทำไม|why/i.test(q) ? ['ไทยเรียกว่า' + c.title.replace(/ \(.*\)$/, '')] : []) : ['หมายถึง ' + nameOf(c, ph) + ' รึเปล่า']), ...x], src: from(c), ask: !sure };
}
const YES = /^(ใช่|เออ|อือ|อืม|ถูก|yes|yep|นั่นแหละ|อันนั้นแหละ)/i, NO = /^(ไม่ใช่|ไม่|ป่าว|เปล่า|คนละ|อันอื่น|no\b|nope)/i;
const told = L => { C.said = C.said || new Set(); L.forEach(x => C.said.add(x)); return L; }, old = x => C.said && C.said.has(x);
async function more(k = 2) { // เล่าต่อจากหน้าเดิม
  const c = C.page; if (c.lang === 'th') { if (!c.full) { const P = await wiki('th', 'exlimit=1&titles=' + E(c.title)).catch(() => []); if (P[0]) { const seen = new Set([...c.used].map(i => c.L[i])); c.L = chunks(P[0].extract.slice(0, 9000), c.title); c.used = new Set(c.L.map((x, i) => seen.has(x) || i === 0 ? i : -1).filter(i => i >= 0)); } c.full = 1; } const I = c.L.map((_, i) => i).filter(i => !c.used.has(i) && !old(c.L[i]) && [...c.L[i]].length > 24).slice(0, k); I.forEach(i => c.used.add(i)); return I.map(i => c.L[i]); }
  const i = c.S.findIndex((_, i) => !c.used.has(i)); if (i < 0) return []; c.used.add(i); return thai(c.S[i].trim(), '');
}
const WHYFULL = /because|caus|due to|result|reason|origin|derive|come from|comes from|came from|carried|dissol|responsible/i, pre4 = k => k.length > 4 ? k.slice(0, 4) : k;
async function whyEn(q) { // อ่านบทนำก่อน ถ้าไม่มีเหตุผลค่อยอ่านทั้งหน้าของเรื่องที่ตรงสุด
  const s = (isTh(q) ? await tr(q.replace(/(ครับ|ค่ะ|คะ|นะ|หน่อย|อะ|วะ|ให้ฟัง)+$/g, ''), 'th', 'en') : q).replace(/[?.]/g, ''), w = s.toLowerCase().replace(/[^a-z0-9 \-]/g, ' ').split(/\s+/).filter(x => x && !ENSTOP.has(x)); if (!w.length) return null;
  const L = [...await list('en', s), ...await list('en', w.join(' '))].filter((p, i, a) => a.findIndex(o => o.title === p.title) === i), hit = p => w.some(k => p.title.toLowerCase().includes(pre4(k)));
  let best = null; const scan = (p, S, re) => { for (const y of S) { if (!re.test(y) || y.length > 320 || y.length < 40) continue; const z = y.toLowerCase(), v = w.filter(k => z.includes(pre4(k))).length / w.length + (hit(p) ? .2 : 0) + (/because|reason|caus|origin/i.test(y) ? .15 : 0); if (v >= .75 && (!best || v > best.v)) best = { v, p, y: y.trim() }; } };
  for (const p of L) scan(p, sents(p.extract).slice(0, 12), CAUSE);
  if (!best) for (const p of L.filter(hit).slice(0, 2)) { const F = (await wiki('en', 'exlimit=1&titles=' + E(p.title)).catch(() => []))[0]; if (F) scan(p, sents(F.extract.slice(0, 40000)), WHYFULL); if (best) break; }
  return best;
}
async function because(ok = () => true) {
  const c = C.page, P = (await wiki(c.lang, 'exlimit=1&titles=' + E(c.title)).catch(() => []))[0], T = P ? P.extract.slice(0, 16000) : c.extract;
  if (c.lang === 'th') { const seen = new Set([...c.used].map(i => c.L[i])), W = chunks(T, c.title).filter(x => /เพราะ|เกิดจาก|สาเหตุ|ทำให้/.test(x) && [...x].length < 160 && !seen.has(x) && !old(x) && ok(x)); return W.slice(0, 1); }
  const x = sents(T).filter(x => CAUSE.test(x) && x.length < 300)[0]; return x ? thai(x.trim(), '') : [];
}
async function follow(q, id) {
  if (!C) return null; let m; const np = phrases(q);
  if (C.maybe && NO.test(q)) { const c = C.alt.shift(); if (c) { const p = C, x = await linesOf(c, p.q, p.ph); open(c, p.q, p.ph, p.alt, true); return { lines: ['งั้นหมายถึง ' + nameOf(c, p.ph) + ' รึเปล่า', ...x], src: from(c), ask: true }; } C = { kind: 'miss', q: C.q, ph: C.ph }; return { lines: ['งั้นหมายถึงอะไรอะ ขยายความหน่อย'], src: [], ask: true }; }
  if (C.maybe && YES.test(q)) { C.maybe = false; const x = await more(); return x.length ? { lines: x, src: from(C.page) } : { lines: ['Ok ก็ตามนั้นเลย'], src: [] }; }
  if (id === 'recheck' && C.kind === 'wiki') { const c = C.alt.shift(), x = c && c.score > .9 ? await linesOf(c, C.q, C.ph) : null; if (x) return { lines: ['อีกที่นึงบอกว่า ' + x[0], ...x.slice(1)], src: from(c) }; return { lines: ['เช็กแล้ว ในนั้นเขียนแบบนี้จริงๆ กดอ่านเองได้'], src: from(C.page) }; }
  if (id === 'recheck') return { lines: ['555 ไม่ชัวร์เหมือนกัน'], src: [], go: google(C.q || q) };
  if ((m = /^(?:แล้ว|ละ|แล้วถ้า|ส่วน)\s*(.+?)\s*(?:ล่ะ|หล่ะ|ละ|อะ|อ่ะ|เป็นไง.*|ยังไง.*|เท่าไ.*|คือใคร.*)?[?\s]*$/.exec(q)) && phrases(m[1]).length && !/ไงต่อ|ไง$|ทำไม/.test(m[1])) {
    const x = m[1]; if (C.kind === 'weather') { const w = await weather(/พรุ่งนี้|มะรืน|วันนี้/.test(x) ? x : C.q, placeOf(x) || C.place); if (w) { if (placeOf(x)) C.place = placeOf(x); return w; } }
    if (C.kind === 'fact') { const f = await fact(q, C.rule, subj(x)); if (f) return f; } if (C.kind === 'fx') { const c = CUR.find(c => c[1].test(x)); if (c) return fx(x, c); } if (C.kind === 'coin') { const c = COIN.find(c => c[1].test(x)); if (c) return coin(c); }
    const ph = [...phrases(x), ...(C.ph || [])].slice(0, 4), old = C; return C.kind === 'news' ? byNews(q + ' ' + old.q, ph) : (await byWiki(q, phrases(x))) || byNews(q, ph);
  }
  if ((id === 'why' || /^(ทำไม|เพราะอะไร|เพราะไร)/.test(q)) && !np.length) { const x = C.kind === 'wiki' ? await because() : []; return x.length ? { lines: told(x), src: from(C.page) } : { lines: ['อันนี้ในที่ค้นมาไม่ได้บอกเหตุผลไว้อะ'], src: [], go: google('ทำไม ' + (C.ph || []).join(' ')) }; }
  const fresh = phrases(q.replace(/ไม่|ค่อย|เลย|เข้าใจ|งง|อธิบาย|ง่าย|ละเอียด|กว่านี้|กว่าเดิม|เพิ่มเติม|เพิ่ม|จริง|ใหม่|อีกที|ห๊ะ|หะ|ฮะ/g, ' ')).length > 0;
  if (!fresh && (id === 'huh' || /ไม่เข้าใจ|งง|ง่ายกว่า|ง่ายๆ/.test(q)) && C.kind === 'wiki') { const x = await simple(C.page).catch(() => null); if (x && !old(x.lines[0])) { told(x.lines); return x; } const y = C.page.lang === 'th' && !old('0') ? C.page.L[0] : ''; if (!y) return { lines: ['งงตรงไหนอะ'], src: [], ask: true }; told(['0']); if (y) return { lines: ['ง่ายๆ ก็คือ' + y.replace(/^(คือ|เป็น)/, '').split(' ')[0]], src: from(C.page) }; }
  if (!fresh && ['tell_more', 'huh', 'really', 'you_too', 'dunno'].includes(id)) {
    if (C.kind === 'news' && C.rest.length) { const A = C.rest.splice(0, 2); return { lines: A.map(x => head(x.t) + (day(x.d) ? ' (' + day(x.d) + ')' : '')), src: A.map(x => ({ t: x.s || 'Google News', u: x.u })) }; }
    if (C.kind === 'wiki') { const x = await more(); if (x.length) return { lines: x, src: from(C.page) }; }
    return { lines: ['มีแค่นี้อะ อยากได้ละเอียดกว่านี้ลองเปิดดูเอง'], src: [], go: google(C.q || q) };
  }
  // ขยายความคำถามเดิม เช่น ถาม mesentery แล้วพิมพ์ตามว่า "anatomy ไง"
  if (['miss', 'wiki'].includes(C.kind) && np.length && np.length <= 2 && q.length < 34 && !/คือ|ใคร|กี่|เท่าไ|เมื่อไ|ที่ไหน|ทำไม|ราคา|ข่าว/.test(q) && (C.kind === 'miss' || /(ไง|น่ะ|อะ|นะ|สิ|ดิ)$|^(แบบ|หมายถึง|ใน|ทาง|ด้าน|อัน|ของ|ตัว)/i.test(q))) { const p = C, a = (await byWiki(p.q + ' ' + q, [...p.ph, ...np]).catch(() => null)) || (await byWiki(q, np).catch(() => null)); if (a && p.page && C.page && C.page.title === p.page.title) { C = p; const y = await simple(p.page).catch(() => null); if (y) { told(y.lines); return { lines: ['ใช่ อันนี้แหละ', ...y.lines], src: y.src }; } const x = await more(1); return { lines: ['ใช่ อันนี้แหละ', ...x], src: from(p.page) }; } if (a) return a; C = p; }
  return null;
}
async function direct(raw, id) {
  const q = clean(raw), ph = phrases(q); let m; NET = { ok: 0, bad: 0 };
  if (/(วิธี|สูตร|ทำ|ผลิต|ประกอบ).{0,12}(ระเบิด|ยาบ้า|ยาไอซ์|ยาเค|อาวุธ|สารพิษ|ปืน)/.test(q)) return { lines: ['เรื่องนี้ไม่หาให้นะ'], src: [] };
  if (C && C.kind === 'ask') { const c = C; C = null; const p = placeOf(q) || q, w = await weather(c.q, p).catch(() => null); if (w) { C = { kind: 'weather', q: c.q, place: p }; return w; } }
  if (C && ['weather', 'fx', 'coin', 'gold', 'fact'].includes(C.kind) && /^(แล้ว|ละ|ส่วน)/.test(q)) { const f = await follow(q, id).catch(() => null); if (f) return f; }
  const tl = toTranslate(q); if (tl) { const x = await tr(tl.t, tl.a, tl.b); C = { kind: 'tr', q, ph }; return { lines: [x], src: [{ t: 'MyMemory', u: 'https://mymemory.translated.net/' }], work: true }; }
  if (/อากาศ(?!ยาน|สะอาด)|ฝน.{0,4}ตก|พยากรณ์|อุณหภูมิ|หนาวไหม|หนาวมั้ย|ร้อนไหม|ฝุ่น|pm ?2\.?5|weather/i.test(q) && !/คืออะไร|คือไร|เกิดจาก|ทำไม|มลพิษ/.test(q)) { const p = placeOf(q); if (!p) { C = { kind: 'ask', q }; return { lines: ['จังหวัดไหนอะ'], src: [], ask: true }; } const w = await weather(q, p); if (w) { C = { kind: 'weather', q, place: p }; return w; } }
  if (/ทอง/.test(q) && /ราคา|บาทละ|เท่าไ|กี่บาท|วันนี้|ตอนนี้/.test(q) && !/ทองแดง|ปลาทอง|อ่างทอง|ทองหล่อ|เหรียญทอง/.test(q)) { C = { kind: 'gold', q, ph: ['ราคาทอง'] }; return gold(); }
  const co = COIN.find(c => c[1].test(q)); if (co && !/คือ|ทำไม|เพราะ|แนวโน้ม|จะขึ้น|ข่าว|ภาษี/.test(q)) { C = { kind: 'coin', q, ph }; return coin(co); }
  const cu = CUR.slice().reverse().find(c => c[1].test(q)); if (cu && (FXQ.test(q) || /^[\d,. ]+\s*[^\d\s]+\s*(เท่าไ|กี่)/.test(q))) { C = { kind: 'fx', q, ph }; return fx(q, cu); }
  for (const r of FACTS) if ((m = r[0].exec(q))) { if (/^P(6|35)$/.test(r[1]) && !/ใคร|ชื่อ|ตอนนี้|ปัจจุบัน/.test(q)) continue; const s = subj(m[1] || m[2] || '') || r[3]; if (!s) continue; const a = await fact(q, r, s).catch(() => null); if (a) { C = { kind: 'fact', q, ph, rule: r }; return a; } }
  return null;
}
async function answer(raw, id) {
  const got = await direct(raw, id); if (got) return got; const q = clean(raw), ph = phrases(q);
  const f = await follow(q, id); if (f) return f;
  if (/คือใคร|เป็นใคร|ใครคือ/.test(q)) return (await byWiki(q, ph).catch(() => null)) || miss(q, ph);                     // ชื่อคน: ใช้เฉพาะสารานุกรม ไม่ไปค้นข่าวหาคนทั่วไป
  if (/(^|\s)(ข่าว|news)/i.test(q) && !ph.length) return (await byNews(q, ['ไทย'])) || miss(q, ph);
  const def = /คือ(อะไร|ไร)|หมายถึง|แปลว่า|what is|ความหมาย|ประวัติ|เกิดจาก|ต่างกัน|ต่างจาก|ทำไม/i.test(q);
  if (RECO.test(q) && !def) return (await byNews(q, ph, { any: true, reco: true }).catch(() => null)) || (await byWiki(q, ph).catch(() => null)) || miss(q, ph);
  if (!def && (NEWS.test(q) || THINK.test(q) || id === 'news')) return (await byNews(q, ph).catch(() => null)) || (await byWiki(q, ph).catch(() => null)) || miss(q, ph);
  const w = await byWiki(q, ph).catch(() => null); if (w && !w.ask) return w;
  const d = ph.length === 1 && /^[a-z\-]+$/i.test(ph[0]) ? await dict(ph[0]).catch(() => null) : null; if (d && d.lines.length) { C = { kind: 'dict', q, ph }; return d; }
  if (w) return w; return (await byNews(q, ph, { any: def }).catch(() => null)) || miss(q, ph);
}
async function ask(raw, id) { const a = await answer(raw, id).catch(e => { if (NET.bad && !NET.ok) throw new Error('blocked'); throw e; }); if (a.miss && NET.bad && !NET.ok) throw new Error('blocked'); return a; } // ออกเน็ตไม่ได้เลย ห้ามบอกว่าหาไม่เจอ
async function headlines(q) { const ph = phrases(q); let L = await news(ph.join(' ') || 'ไทย', 14).catch(() => []); if (L.length < 3) L = L.concat(await news(ph.slice(0, 2).join(' ') || 'ไทย', 60).catch(() => [])); return pickNews(L, ph, 8).map(x => ({ t: head(x.t), s: x.s, u: x.u, day: day(x.d) })); }
const knownNow = s => !!(K && K.M.has(nk(clean(s).replace(/\s*(คือ|คืออะไร|คือไร|หน่อย|อะ|นะ|ครับ|คับ|ค่ะ|คะ)$/g, ''))));
/* หาชื่อเรื่องที่มีในคลังซึ่งอยู่ในประโยค ยาวสุดก่อน เริ่มและจบตรงขอบคำ */
function find(raw) {
  if (!K) return []; const q = clean(raw).toLowerCase(), cut = new Set([0, q.length]); if (SEG) for (const x of SEG.segment(q)) { cut.add(x.index); cut.add(x.index + x.segment.length); } const B = [...cut].sort((a, b) => a - b), L = [];
  for (let i = 0; i < B.length; i++) for (let j = Math.min(B.length - 1, i + 14); j > i; j--) { const w = q.slice(B[i], B[j]).trim(), k = nk(w); if ([...k].length < 2 || (/^[a-z]/.test(k) && k.length < 3) || !K.M.has(k) || STOP.has(w)) continue; const t = K.L[K.M.get(k)].t; if (/^\d+$/.test(k)) continue; L.push({ w, t, i: K.M.get(k), at: B[i] }); break; }
  return L.sort((a, b) => nk(b.w).length - nk(a.w).length || a.at - b.at);
}
function extend(L, F) { if (!K) return; for (const [t, a] of L) { if (K.M.has(nk(t)) && K.L[K.M.get(nk(t))].t === t) continue; const i = K.L.push({ t, e: a[0] || '', a: a.slice(1), extra: 1 }) - 1; for (const k of [t, ...a].map(nk)) if (k && (k === nk(t) || !K.M.has(k))) { if (!K.M.has(k)) K.keys.push(k); K.M.set(k, i); } } for (const k in F || {}) { const i = K.M.get(nk(F[k])); if (i != null) K.M.set(nk(k), i); } } // ชื่อเรื่องที่มีคำตอบเตรียมไว้ แต่ไม่มีในคลัง
root.Research = { find, extend, ready: know, direct, headlines, known: knownNow, forget() { C = null; }, answer: ask, warm: () => { know(); }, stored, phrases, chunks, choose, head, pickNews, toTranslate, subj, FACTS, reset() { C = null; }, ctx: () => C };
})(typeof globalThis !== 'undefined' ? globalThis : this);
