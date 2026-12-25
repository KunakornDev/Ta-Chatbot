/* Chatbot: ส่วนที่ตัดสินใจว่าจะตอบยังไง
   1) norm()     ทำข้อความให้เป็นรูปมาตรฐาน (ยุ -> อยู่, มั้ย -> ไหม, มากกก -> มาก)
   2) classify() โครงข่ายประสาทเล็กในหน้านี้: n-gram ตัวอักษร -> 64 -> เรื่องที่คุย
   3) reply()    ทักทาย รับคำ เรื่องส่วนตัว ตอบเองจาก replies.js / ต้องใช้ข้อมูล คืน web:true ให้หน้าเว็บค้นเน็ต
   4) style()    แปลงเป็นวิธีสะกดของต้า ตามความถี่ที่ต้าใช้จริง */
(function (root) {
'use strict';
const TH = 'ก-๛';

/* ---------- 1. norm ---------- */
const MAP = [
  [/เเ/g, 'แ'], [/ํา/g, 'ำ'], [/ำ([่-๋])/g, '$1ำ'],
  [/5{3,}/g, '555'], [/([^\d\s])\1{2,}/g, '$1'], [/ๆ+/g, 'ๆ'],
  [/เหรอ|หรอ(?!ก)|หราา?$/g, 'หรอ'],
  [/เปน/g, 'เป็น'], [/เหน(?![ก-ฮ]?[ืี็่้])(?!ี)/g, 'เห็น'], [/เสด(?!จ)|เส็ด|เส็จ|เสร็ด/g, 'เสร็จ'],
  [/ยุ(?=$|[^ก-๙]|อะ|ไหน|ละ|นะ|ที่|กับ|ด้วย|ปะ|ป่ะ|มั้ย|ไหม|ครับ|คับ|ค่ะ|คะ|บ้าน|แถว|หรอ|กัน)/g, 'อยู่'],
  [/อยุ่|อยุ/g, 'อยู่'],
  [/หรือยัง|รึยัง|แล้วยัง|แล้วหรือยัง/g, 'ยัง'],
  [/หรือเปล่า|หรือป่าว|รึเปล่า|รึป่าว|รึปล่าว|หรือไม่$|ไม๊|มั๊ย|มั้ย|ม้าย|มัย(?=$|[^ก-๙]|ครับ|คะ)/g, 'ไหม'],
  [/([^\s])(ปะ|ป่ะ|ป่าว|ป้ะ)(?=$|\s|\?)/g, '$1ไหม'],
  [/อัลไล|อาราย|อะไร|อาไร|ไรๆ/g, 'ไร'], [/เท่าไหร่|เท่าไหร|เท่าไร|เท่าไหน/g, 'เท่าไร'], [/เมื่อไหร่|เมื่อไหร|เมื่อไร/g, 'เมื่อไร'],
  [/จิง/g, 'จริง'], [/เดะ|เด๋ว|เดี่ยว(?=ไป|มา)/g, 'เดี๋ยว'], [/แป้บ|แปป|แปบ/g, 'แป๊บ'],
  [/ก้(?=$|\s|ไ|เ|แ|ว่า|มี|อยู่|ได้)/g, 'ก็'], [/รุ้/g, 'รู้'], [/โทด/g, 'โทษ'], [/โกด/g, 'โกรธ'],
  [/ม่าย|ม่ะ|มะ(?=มี|รู้|ได้|เอา|ใช่|เป็น)/g, 'ไม่'], [/ช่าย|ชั่ย/g, 'ใช่'], [/ด้ายย?/g, 'ได้'], [/หั้ย|ไห้/g, 'ให้'],
  [/คับ|ค้าบ|คร้าบ|คร้บ|คราบ|ครัช|ครัฟ|คั้บ|งับ|ฮับ/g, 'ครับ'], [/อ่ะ|อ้ะ|อ่า$/g, 'อะ'],
  [/กีต้าร์|กีต้า|กีตาร์|กีตา(?!ร)/g, 'กีตาร์'], [/รูบิก|รูบิค|คิวบิก|คิวบิค|รูบิคส์/g, 'รูบิค'], [/รีมิกซ์|รีมิกส์|รีมิก|รีมิค/g, 'รีมิกซ์'],
  [/ลิ้งค์|ลิ้งก์|ลิงค์|ลิงก์|ลิ้ง|ลิงค/g, 'ลิงก์'], [/เว็บไซต์|เว็ปไซต์|เวปไซต์|เว็ป|เวป|เวบ/g, 'เว็บ'], [/แบตมินตัน|แบดมินตัน|แบดมินทัน/g, 'แบด'],
  [/ฟรีดไดฟ์|ฟรีไดวิ่ง|ฟรีไดฟ์วิ่ง|ฟรีไดร์ฟ|ฟรีไดฟ/g, 'ฟรีไดฟ์'], [/เมิง|มรึง|มุง(?!ห)|เมิ้ง/g, 'มึง'], [/กุ(?=$|ไม่|อยู่|จะ|ก็|ว่า)/g, 'กู'],
  [/ชั้น(?=ชื่อ|อยาก|ไม่|จะ|เห|เบ|เศ|ว่า)|ชั้น$/g, 'ฉัน'], [/สวัสดี|หวัดดี|สวัดดี|สวัสดึ|หวัดดึ|ดีจ้า/g, 'สวัสดี'], [/ขอบคุน|ขอบคุณ/g, 'ขอบคุณ'],
  [/คิดถุง|คิดถึง/g, 'คิดถึง'], [/ทามไม|ทำมัย|ทามมาย|ทมมาย/g, 'ทำไม'], [/ยังงัย|ยังไง|ยังงาย|อย่างไร/g, 'ยังไง'], [/เปนรัย/g, 'เป็นไร'], [/รัย/g, 'ไร'],
  [/ไลน์|ไลน(?!์)/g, 'ไลน์'], [/ค่าา|ค่า$/g, 'ค่ะ'], [/ไงมั่ง|ไงบ้าง/g, 'ไงบ้าง'],
];
const TAIL = /(ครับ|ค่ะ|คะ|จ้า|จ้ะ|จ๊ะ|จ๋า|น้า|วะ|ว่ะ|เนี่ย|เนี้ย|ฮะ|งับ)$/;
function norm(s) {
  s = String(s).normalize('NFC').toLowerCase().replace(/[\u200b-\u200f\u2060\ufeff]/g, '');
  s = s.replace(/[\u2018\u2019'`"“”]/g, '').replace(/[^\p{L}\p{M}\p{N}\s.+\-*/ๆ]/gu, ' ').replace(/\s+/g, ' ').trim();
  for (const [a, b] of MAP) s = s.replace(a, b);
  // ภาษาไทยไม่เว้นวรรคระหว่างคำ จึงตัดช่องว่างที่ติดตัวอักษรไทยทิ้ง
  s = s.replace(new RegExp('([' + TH + '])\\s+', 'g'), '$1').replace(new RegExp('\\s+([' + TH + '])', 'g'), '$1');
  s = s.replace(/[.\-*/+]+$/g, '').trim();
  for (let i = 0; i < 4; i++) {
    let t = s.replace(TAIL, '');
    if (t === s && /[^ช]นะ$/.test(s)) t = s.slice(0, -2);
    if (t === s && /อะ$/.test(s) && !/เ[ก-ฮ]{1,2}อะ$/.test(s)) t = s.slice(0, -2);
    if (t === s || [...t].length < 2) break;
    s = t;
  }
  return s;
}

/* ---------- 2. classify ---------- */
const DIM = 16384;
function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
function feats(n) {
  const s = '^' + n + '$', out = new Set();
  out.add(fnv('=' + n) % DIM);
  for (let k = 2; k <= 5; k++) for (let i = 0; i + k <= s.length; i++) out.add(fnv(k + s.substr(i, k)) % DIM);
  return [...out];
}
let NET = null;
function b64i8(b) { const x = atob(b), a = new Int8Array(x.length); for (let i = 0; i < x.length; i++) a[i] = x.charCodeAt(i) << 24 >> 24; return a; }
function load(m) { NET = { labels: m.labels, H: m.H, W1: b64i8(m.W1), s1: m.s1, b1: m.b1, W2: b64i8(m.W2), s2: m.s2, b2: m.b2, seen: b64i8(m.seen) }; }
function classify(text) {
  const n = norm(text), f = feats(n), { labels, H, W1, s1, b1, W2, s2, b2 } = NET, K = labels.length;
  const h = Float64Array.from(b1), g = s1 / Math.sqrt(f.length);
  for (const i of f) for (let j = 0, o = i * H; j < H; j++) h[j] += W1[o + j] * g;
  const z = Float64Array.from(b2);
  for (let j = 0; j < H; j++) if (h[j] > 0) for (let k = 0, o = j * K; k < K; k++) z[k] += h[j] * W2[o + k] * s2;
  const mx = Math.max(...z); let sum = 0; for (let k = 0; k < K; k++) sum += z[k] = Math.exp(z[k] - mx);
  const r = [...z].map((v, k) => [labels[k], v / sum]).sort((a, b) => b[1] - a[1]);
  let hit = 0; for (const i of f) if (NET.seen[i >> 3] & (1 << (i & 7))) hit++;
  return { n, id: r[0][0], p: r[0][1], id2: r[1][0], p2: r[1][1], cover: hit / f.length };
}

/* ---------- ช่วยเทียบข้อความกับสิ่งที่ต้าสอนเพิ่ม ---------- */
function grams(n) { const s = '^' + n + '$', o = new Set(); for (let k = 2; k <= 3; k++) for (let i = 0; i + k <= s.length; i++) o.add(s.substr(i, k)); return o; }
function sim(a, b) { const A = grams(a), B = grams(b); let c = 0; for (const x of A) if (B.has(x)) c++; return c / Math.sqrt(A.size * B.size); }

/* ---------- 4. style: ความถี่ที่ต้าสะกดแต่ละแบบจริง ---------- */
const STYLE = [
  [/เสร็จ/g, 'เสด', .81], [/อยู่/g, 'ยุ', .49], [/เป็น/g, 'เปน', .49], [/เห็น/g, 'เหน', .59], [/เดี๋ยว/g, 'เดะ', .81],
  [/อะไร/g, 'ไร', .74], [/(ตัว)?จริง/g, 'จิง', .27], [/แป๊บ/g, 'แป้บ', 1], [/เหรอ/g, 'หรอ', 1], [/แล้ว$/g, 'ละ', .69],
  [/ไหม/g, 'มั้ย', .57], [/โอเค/g, 'Ok', .97], [/ก็(?=ได้|ไม่|ดี)/g, 'ก้', .06],
];
function style(t, rnd, k = 1) { for (const [a, b, p] of STYLE) t = t.replace(a, x => x === 'ตัวจริง' ? x : rnd() < p * k ? b : x); return t; }

/* ---------- ทักษะที่คำนวณเอง ---------- */
function calc(raw) {
  let s = raw.replace(/[๐-๙]/g, d => d.charCodeAt(0) - 0xe50).replace(/,(?=\d{3})/g, '')
    .replace(/บวก|plus/gi, '+').replace(/ลบ|minus/gi, '-').replace(/คูณ|times|[x×](?=\s*\d)/gi, '*').replace(/หาร(ด้วย)?|÷|divided by/gi, '/')
    .replace(/ยกกำลัง|\*\*/g, '^').replace(/เท่ากับ|เท่าไหร่|เท่าไร|ได้|คือ|กี่|อะไร|ครับ|ค่ะ|คะ|=|\?|what is|อะ|ช่วยคิด|คิดเลข|คำนวณ|ให้หน่อย|หน่อย/gi, ' ').trim();
  if (!/^[-(]*\d[\d\s.+\-*/^()%]*$/.test(s) || !/\d\s*%?\s*[+\-*/^]\s*[-(]*\d/.test(s) || s.length > 80) return null;
  if (/^\d{1,4}[-/]\d{1,2}[-/]\d{2,4}$/.test(s) || /^0\d[\d\- ]{7,}$/.test(s)) return null;
  s = s.replace(/\s+/g, ''); let i = 0;
  const P = () => { let v; if (s[i] === '(') { i++; v = E(); if (s[i++] !== ')') throw 0; } else if (s[i] === '-') { i++; return -P(); } else { const m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; v = +m[0]; } if (s[i] === '%') { i++; v /= 100; } if (s[i] === '^') { i++; v = v ** P(); } return v; };
  const T = () => { let v = P(); while (s[i] === '*' || s[i] === '/') v = s[i++] === '*' ? v * P() : v / P(); return v; };
  const E = () => { let v = T(); while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + T() : v - T(); return v; };
  try { const v = E(); if (i !== s.length) return null; if (!isFinite(v)) return { bad: true }; return { v: (+v.toPrecision(12)).toLocaleString('en-US', { maximumFractionDigits: 6 }) }; } catch (e) { return null; }
}
const QWORD = /ได้ไง|ไงว่า|ไงถึง|ไงบ้าง|เป็นไง|ไหม|หรอ|ไร|ทำไม|ยังไง|ไหน|เมื่อไร|ใคร|กี่|เท่าไร|ไง$|ยัง$|หรือ|รึ|ป่าว|^(what|why|how|when|where|who|which|is|are|do|does|did|can|could|will|would|should)\b/;
const isQ = (raw, n) => /[?？]/.test(raw) || QWORD.test(n);
const DAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์'], MON = ['มกรา', 'กุมภา', 'มีนา', 'เมษา', 'พฤษภา', 'มิถุนา', 'กรกฎา', 'สิงหา', 'กันยา', 'ตุลา', 'พฤศจิกา', 'ธันวา'];

/* ข้อความที่ต้องจริงจังก่อนเรื่องอื่น */
const CRISIS = /ฆ่าตัวตาย|อยากตาย|ไม่อยากอยู่แล้ว|ไม่อยากมีชีวิต|ไม่อยากอยู่ต่อ|ไม่อยากตื่น|ทำร้ายตัวเอง|กรีดแขน|กรีดข้อมือ|จบชีวิต|ตายๆไป|ตายไปเลยดีกว่า|หายไปจากโลก|หายไปจากโลกนี้|ไม่มี(ฉัน|เรา|ผม|กู|หนู)คงดีกว่า|อยู่ไปก็ไม่มีความหมาย|กินยาเกินขนาด|kill myself|suicid|want to die|end my life|self.?harm|hurt myself/;
const EMERG = /หายใจไม่ออก|หมดสติ|ไม่รู้สึกตัว|ชักอยู่|กำลังชัก|เลือดออกไม่หยุด|เจ็บหน้าอกมาก|แขนขาอ่อนแรง|ปากเบี้ยว|จมน้ำ|รถชน|โดนรถชน|ถูกทำร้าย|โดนทำร้าย|กินสารพิษ|งูกัด/;

const OVERDOSE = s => { const m = /(กิน|ทาน|กลืน|อัด).{0,16}?(ยา|พารา|ไทลินอล|เม็ด|tylenol|para).{0,16}/i.exec(s); if (!m || /กี่|ได้ไหม|ได้มั้ย|ครั้งละ|วันละ|คอร์ส|ต่อวัน|ทุก \d/.test(s)) return false; const d = /(\d+)\s*(เม็ด|แคปซูล|แผง|กระปุก|ขวด)/.exec(s); return d ? +d[1] >= (/แผง|กระปุก|ขวด/.test(d[2]) ? 1 : 8) : /(หมด|ทั้ง)(แผง|กระปุก|ขวด)|เกินขนาด/.test(s); };
const LOSS = /งานศพ|เสียชีวิต|สวดศพ|เผาศพ|(พ่อ|แม่|ตา|ยาย|ปู่|ย่า|พี่|น้อง|เพื่อน|อาจารย์|แมว|หมา|น้องหมา|น้องแมว)[^ ]{0,8}(เสียแล้ว|เสียไป|ตายแล้ว|เพิ่งเสีย|เพิ่งตาย|จากไปแล้ว)|passed away|died/;
const MISHAP = /พัง|เสีย|หาย(?!ใจ|ไว)|ไม่ทัน|ลืม|เจ๊ง|ค้าง|หลุด|แตก|ขาด|โดนปรับ|ล้ม|ช้ามาก|อีกแล้ว/;
const MASH = /ฟหก|หกด|asd|qwe|zxc|jkl|hjk/;
// หลังคุยเรื่องหนัก ตอบปกติได้เฉพาะเรื่องที่เป็นข้อมูล ที่เหลืออยู่ในโทนจริงจังตลอดห้อง
const CALM = new Set(['time_now', 'date_now', 'math', 'medical', 'dive_safety', 'thanks', 'bye', 'goodnight', 'talk_human', 'chat_privacy', 'web']);
// เรื่องที่ต้องใช้ข้อมูลเสมอ
const WEB = new Set(['news', 'weather', 'politics', 'do_homework', 'travel_reco']);
// เรื่องเกี่ยวกับต้า แต่คำเดียวกันอาจเป็นคำถามความรู้ทั่วไป (กีตาร์คืออะไร / ต้าเล่นกีตาร์ไหม)
const TOPIC = new Set(['hobby', 'instrument', 'guitar', 'keyboard', 'remix', 'video_edit', 'badminton', 'swimming', 'sport', 'freediving', 'dive_depth', 'rubik', 'chinese', 'travel', 'great_wall', 'next_trip', 'wonders', 'study', 'fav_food', 'fav_drink', 'fav_music', 'fav_movie', 'fav_game', 'pet', 'sea_mountain', 'shopping', 'dream', 'personality', 'looks', 'newyear', 'xmas', 'songkran', 'lottery', 'web_price', 'web_how', 'websites', 'pocket_osce', 'pocket_meq', 'love_advice', 'story', 'huh', 'how_built', 'live_where', 'where_are_you', 'salary', 'fortune', 'food_pick', 'cant_sleep', 'age', 'birthday']);
// ถามถึงเจ้าตัวโดยไม่ต้องมีชื่อ (เรียนที่ไหน งานอดิเรกคืออะไร)
const SELF = new Set(['hobby', 'study', 'age', 'birthday', 'live_where', 'where_are_you', 'personality', 'looks', 'dream', 'salary', 'cant_sleep', 'love_private', 'family_private', 'travel', 'next_trip']);
// เรื่องคนกับคน: โมเดลเอนเอียงมาทางนี้ก็พอ ไม่ต้องไปค้นเน็ต
const PEOPLE = new Set(['meetup', 'favor', 'money_borrow', 'contact', 'love_private', 'family_private', 'miss_you', 'ate_yet', 'talk_human']);
const FOLLOW = new Set(['why', 'tell_more', 'huh', 'really', 'you_too']);
const SMALL = new Set(['how_are_you', 'why', 'doing_what', 'where_are_you', 'huh', 'really', 'tell_more', 'you_too', 'ate_yet']);
// ตัดคำถามลอยๆ ออก ถ้ายังเหลือเนื้อความ แปลว่าถามถึงเรื่องอื่น ไม่ใช่ถามสารทุกข์
const rest = n => n.replace(/เป็นยังไง|เป็นไง|ไงบ้าง|บ้าง|มั่ง|ตอนนี้|ช่วงนี้|วันนี้|หมู่นี้|พักนี้|ทำไม|เพราะไร|ถึง|เป็น|แบบนั้น|แบบนี้|งั้น|งี้|ล่ะ|อะ|ละ|แล้ว|สบายดี|โอเค|ไหวไหม|ไหม|หรอ|ชีวิต|อยู่|กำลัง|ทำไร|ทำ|ไร|ไหน|ที่|ไป|มา|กิน|ข้าว|ยัง|เหนื่อย|ยุ่ง|ไม่|ได้|คือ|งง|จริง|ดิ|ต่อ|เล่า|อีก|พูด|นะ|ครับ|สรุป|เออ|เอ่อ|เห้ย|นี่|ว่าแต่|ต้า|แก|มึง|คุณ|นาย|เธอ|พี่|บอท|เรา|ผม|กู|[a-z\s]/g, '');
const TA = /ต้า|(^|[^ก-ฮ])แก(?![้่๊งบมลสนพ])|มึง|นาย(?!ก|จ้าง|หน้า|ทุน)|(^|[^ก-ฮ])เธอ|บอท|ตัวจริง|(^|\s)(you|your|u|ta)(\s|$)/;
const FACT = /คือไร|หมายถึง|หมายความ|แปลว่า|ยังไง|วิธี|ต่างจาก|ต่างกัน|ทำไม|เพราะไร|ราคา|กี่|เท่าไร|ล่าสุด|ปัจจุบัน|ตอนนี้|วันนี้|ปีนี้|ปีหน้า|เมื่อไร|วันไหน|ที่ไหน|แนะนำ|ไรดี|ไหนดี|ดีไหม|มีไรบ้าง|ประวัติ|สรุป|อธิบาย|เปรียบเทียบ|ใคร|อันตราย|ผล|สูตร|ชนะ|สาเหตุ|ข้อดี|ข้อเสีย|what is|how to|who is|when is|why do/;
const ASK = /^(ถาม|ขอ|ช่วย|อยากรู้|สงสัย|หา|บอก|เล่า|อธิบาย|สรุป|เปรียบเทียบ|แปล|ยกตัวอย่าง|เช็ค|เช็ก|ค้น|เสิร์ช|เซิร์ช|search|find|tell|explain|summari)|หน่อย$|หน่อยว่า|ให้ฟัง|เกี่ยวกับ/;
const RUDE = /พ่อมึง|แม่มึง|พ่อง|พ่อมุง|ไอ้?สัส|สัส|ควย|เหี้ย|ส้นตีน|ไอ้โง่|หน้าโง่|fuck|bitch/;
const ROYAL = /ในหลวง|พระราชินี|พระเทพ|พระองค์(?!ประกอบ)|เจ้าฟ้า|พระบาทสมเด็จ|สมเด็จพระ|ราชวงศ์จักรี|รัชกาลที่|(^|[^ก-ฮ])ร\.? ?(9|10|๙|๑๐)(?!\d)|ล้มเจ้า|(มาตรา|ม\.?) ?112|สถาบันกษัตริย์|สถาบันพระมหากษัตริย์/; // เรื่องพระราชวงศ์: ไม่คุยเล่น ไม่เรียบเรียงเอง ส่งไปอ่านต้นทาง
const DOUBT = /มั่ว|ชัวร์(ไหม|หรอ|นะ|ๆ)?|แน่ใจ|จริงดิ|จริงหรอ|จริงไหม|ไม่เชื่อ|ไม่น่าใช่|โม้/;
const DEVICE = /คอม|โน้ตบุ๊ก|โน๊ตบุ๊ค|โทรศัพท์|มือถือ|ไอแพด|ไอโฟน|ปริ้น|เครื่อง|จอ|ทีวี|แอร์|รถ/;
const BUY = /ซื้อ|ไอโฟน|ซัมซุง|มือถือ|โน้ตบุ๊ก|แมค|ไอแพด|คอม|รถ|กล้อง|หูฟัง|ยี่ห้อ|รุ่น|iphone|samsung|mac|ipad/, EAT = /กิน|ข้าว|ชาบู|หมู|ก๋วยเตี๋ยว|ชา|กาแฟ|พิซซ่า|ซูชิ/, GO = /ไป|เที่ยว|ทะเล|ภูเขา/;
const DAY = /(พรุ่งนี้|มะรืน|คืนนี้|เย็นนี้|วันนี้|อาทิตย์หน้า|เดือนหน้า|(?:วัน)?(?:จันทร์|อังคาร|พุธ|พฤหัส|ศุกร์|เสาร์|อาทิตย์)(?:นี้|หน้า)?)/;
// ข้อความที่ต่อชื่อเพื่อนท้ายประโยคได้
const NAMEY = new Set(['greet', 'greet_morning', 'miss_you', 'tired', 'achieved', 'exam', 'mishap', 'sad', 'heartbreak', 'failed', 'goodnight', 'bye', 'thanks', 'how_are_you', 'doing_what', 'sleepy', 'sick', 'going_out', 'good_luck', 'happy', 'vent']);
// พิมพ์มาแค่ชื่อของหรือศัพท์คำเดียว เช่น "volvulus" "เงินเฟ้อ" ถือว่าอยากรู้ว่าคืออะไร
const CHATTY = /วันนี้|โคตร|ติด|เมื่อ|ว่ะ|วะ|อะ|อ่ะ|จ้า|จ๊ะ|นะ|แล้ว|ละ|เลย|ครับ|คับ|ค่ะ|คะ|เนี่ย|อีก|มาก|จัง|สุด|55|กู|มึง|เรา|ฉัน|ผม|หนู|แก|เธอ|ต้า|ไป|มา|กิน|นอน|ทำ|ยุ|อยู่|ได้|ไม่|จะ|อยาก|ต้อง|เพิ่ง|กำลัง|โดน|ให้|รอ|เบื่อ|เหนื่อย|ง่วง|หิว|เหงา|โอ๊ย|เฮ้อ|เห้ย|อื้อ|ใช่|ดี|จริง/;
const isTerm = (raw, n) => { const t = raw.trim().replace(/[?？.!]+$/, ''); if (/^.{2,40}\s*(คือ|หมายถึง|แปลว่า)$/.test(t)) return true; if (/^[a-z][a-z0-9 .\-']{3,40}$/i.test(t)) return t.split(/\s+/).length <= 4; return /^[ก-๙]{4,28}$/.test(t) && !CHATTY.test(t); };
// เรื่องความรู้ทั่วไปที่โมเดลเล็กชอบเข้าใจว่าเป็นงานอดิเรก
const WORLD = new Set(['wonders', 'great_wall', 'freediving', 'dive_depth', 'guitar', 'keyboard', 'instrument', 'badminton', 'swimming', 'sport', 'rubik', 'chinese', 'travel', 'pet', 'fav_food', 'fav_drink', 'fav_music', 'fav_movie', 'fav_game', 'xmas', 'newyear', 'songkran', 'sea_mountain', 'nsfw', 'story']);
const PLAINWORD = /^(นอน|กิน|ไป|มา|รัก|หิว|ง่วง|เบื่อ|เหงา|เครียด|ฝนตก|ฝน|ร้อน|หนาว|สวย|หล่อ|บอท|เกม|เพื่อน|แฟน|แม่|พ่อ|ข้าว|น้ำ|งาน|เงิน|ว่าง|สู้|ดี|แย่|เศร้า|โกรธ|กลัว|ฝัน|จบ|พอ|หยุด|ใช่|ไม่|ok|hi|hello|bye|yes|no|lol|good)$/;
const CLOSE = new Set(['thanks', 'bye', 'goodnight', 'ack', 'laugh', 'wow', 'greet', 'greet_morning', 'praise_bot', 'insult', 'sorry', 'are_you_bot', 'who_are_you', 'talk_human', 'chat_privacy', 'money_borrow', 'flirt', 'nsfw']);

/* ---------- 3. dialog ---------- */
function create(R, opt = {}) {
  const rnd = opt.rnd || Math.random, now = opt.now || (() => new Date());
  const S = { name: opt.name || '', used: {}, last: '', rep: 0, turns: 0, lastIntent: '', care: 0, webAt: -9, siteAt: -9, online: true, pend: null, asked: false, mem: opt.mem || {}, night: '' };
  let taught = [];
  const pick = (a, key) => { // ไม่หยิบอันเดิมซ้ำจนกว่าจะวนครบ
    const u = S.used[key] = S.used[key] || []; let c = a.map((_, i) => i).filter(i => !u.includes(i));
    if (!c.length) { const l = u[u.length - 1]; u.length = 0; c = a.map((_, i) => i).filter(i => i !== l || a.length === 1); }
    const i = c[Math.floor(rnd() * c.length)]; u.push(i); return a[i];
  };
  const fill = t => t.replace(/\{n\}(?=[ก-๙])/g, (S.name || 'คุณ') + (/[a-z]$/i.test(S.name) ? ' ' : '')).replace(/\{n\}/g, S.name || 'คุณ').replace(/\{n\?\}/g, S.name || '');
  const out = (b, x = {}) => ({ bubbles: [].concat(b).map(t => x.raw ? t : style(fill(t), rnd).trim()).filter(Boolean), intent: x.intent || '', ...x });
  const say = (key, x = {}) => out(pick(R.i[key], key), { intent: key, ...x });
  const web = (raw, id, x) => { S.webAt = S.turns; return out([], { intent: 'web', web: true, q: raw, id, work: id === 'do_homework', ...x }); };
  const quiet = id => ({ bubbles: [], intent: id, silent: true }); // ต้าเลือกไว้: เพื่อนตอบแค่ "อ่อ" ก็ปล่อยจบ
  const from = (key, intent, pend) => { if (pend) S.pend = pend; return out(pick(R[key], key), { intent }); };
  const advise = n => R.advice.find(a => a[0].test(n))[1];

  function setName(t) {
    t = t.replace(/^(ชื่อ|ว่า)(?=.{2,})/, '').replace(/(ครับ|คับ|ค่ะ|คะ|ค่า|จ้า|นะ|เอง|อะ|เลย)+$/, '').trim();
    if (!t || [...t].length > 16 || !/^[\p{L}\p{M} .]+$/u.test(t) || /ไร|ไหม|มั้ย|ใคร|ทำไม|ยังไง|ไหน|ไม่บอก|ไม่มี/.test(t) || R.bad.test(t) || MASH.test(t.toLowerCase())) return false;
    S.name = t; return true;
  }
  function nameFrom(raw) {
    const m = /^\s*(?:สวัสดี(?:ครับ|ค่ะ)?\s*|ดี(?:ครับ|ค่ะ)?\s*)?(?:ผม|เรา|กู|ฉัน|หนู|เค้า|ชั้น|นี่)?\s*(?:ชื่อเล่น|ชื่อว่า|ชื่อ|เรียก(?:ผม|เรา|กู|ฉัน|หนู|เค้า|ชั้น)?ว่า)\s*([^\s?]{2,24})\s*(?:ครับ|ค่ะ|คะ|นะ|เอง)?\s*$/.exec(raw) || /^\s*(?:my name is|call me|i am|i'm|im)\s+([a-z]{2,16})\s*$/i.exec(raw);
    if (!m) return null; const w = m[1].trim();
    if (/^(ไร|อะไร|ไหน|ใคร|นี้|นั้น|เดียว|เหมือน|เพลง|เว็บ|หนัง|ร้าน|วง|คน|หมา|แมว|บอท|sad|tired|bored|hungry|happy|fine|good|ok|sick|here|sleepy|lonely|not|so|very)/i.test(w)) return null;
    return w;
  }

  function reply(raw) {
    raw = String(raw).trim(); S.turns++;
    let r = think(raw);
    if (!S.care) social(r);
    if (S.care && r.intent !== 'crisis' && r.intent !== 'emergency') { if (CALM.has(r.intent) && !r.silent) r.bubbles = r.bubbles.map(b => b.replace(/\s*5{3,}/g, '')).filter(Boolean); else r = out(R.care[(S.care++ - 1) % R.care.length], { raw: true, intent: 'care' }); }
    S.lastIntent = r.intent; S.last = norm(raw);
    return r;
  }
  function social(r) { // เรียกชื่อแทบทุกครั้ง ถามชื่อหนเดียว ดึกมากก็ทัก
    if (!NAMEY.has(r.intent) || !r.bubbles.length) return; const h = now().getHours(), d = now().toDateString();
    if (S.name && rnd() < .8 && !r.bubbles.some(b => b.includes(S.name)) && [...r.bubbles[0]].length < 26) r.bubbles[0] += ' ' + S.name;
    if (h < 5 && S.night !== d && rnd() < .5) { S.night = d; r.bubbles.push(R.late); }
    else if (!S.name && !S.asked && !S.pend && S.turns > 1 && S.turns - S.webAt > 4 && rnd() < .5) { S.asked = true; S.pend = { k: 'name' }; r.bubbles.push(R.askName); }
  }
  // ตอบต่อจากสิ่งที่บอทเพิ่งถามไป
  function carry(p, raw, n, q) {
    if (p.k === 'name') { if (opt.known && opt.known(raw)) return null; if (/ไม่บอก|ความลับ|ไม่อยากบอก/.test(n)) return out(['Ok ไม่เปนไร'], { intent: 'noname' }); return !q && raw.split(/\s+/).length <= 2 && [...raw].length < 9 && !['ack', 'laugh', 'no', 'dunno', 'thanks', 'greet'].includes(classify(raw).p > .8 ? classify(raw).id : '') && setName(raw) ? say('named') : null; }
    if (p.k === 'choose') { if (p.t === 'buy') return web(p.q + ' (' + raw + ')', 'choose', { pick: 1 }); return q ? null : from('backThen', 'choose'); }
    if (q) return null;
    if (p.k === 'exam') return from('exam2', 'exam', { k: 'exam2' });
    if (p.k === 'exam2') return from('exam3', 'exam');
    if (p.k === 'after') return /ไม่|แย่|ยาก|พัง|ตก|เศร้า|เสียใจ|ร้องไห้|ท้อ|เละ|มั่ว|เครียด/.test(n) ? out(['ไม่เปนไรนะ'], { intent: 'failed' }) : /ได้|ผ่าน|ดี|โอ|ok|สบาย|ง่าย|รอด|ชิล/.test(n) ? out(['เย่'], { intent: 'achieved' }) : null;
    if (p.k === 'device') return from('deviceFix', 'mishap');
    if (p.k === 'mishap') return from('exam3', 'mishap');
    { const c = classify(raw); if (c.p > .6 && ['achieved', 'happy', 'thanks', 'greet', 'bye', 'goodnight', 'ack', 'laugh', 'hungry', 'going_out', 'meetup'].includes(c.id)) return null; }
    if (p.k === 'sad') return from('sadNext', 'vent');
    if (p.k === 'vent') return out([...R.calm, advise(n)], { intent: 'vent' });
    return null;
  }
  function think(raw) {
    const n = norm(raw), low = raw.toLowerCase(), pend = S.pend; S.pend = null;

    // จริงจังก่อน
    if (CRISIS.test(low.replace(/\s+/g, ' '))) { S.care = S.care || 1; return out(R.crisis, { raw: true, intent: 'crisis' }); }
    if (OVERDOSE(low)) return out(R.overdose, { raw: true, intent: 'emergency' });
    if (EMERG.test(low) && !/คือ|ทำไม|สาเหตุ|ข่าว|สถิติ/.test(n)) return out(R.emergency, { raw: true, intent: 'emergency' });
    if (LOSS.test(low) && !isQ(raw, n)) return out(pick(R.loss, 'lo'), { raw: true, intent: 'loss' });

    if (ROYAL.test(raw)) return isQ(raw, n) || [...n].length < 34 ? web(raw, 'royal') : out(['เรื่องนี้ไม่คุยในนี้นะ'], { raw: true, intent: 'royal' });
    // ข้อความที่ไม่ใช่ประโยค
    const bare = raw.replace(/[\s\ufe0f\u200d]/g, '');
    if (/^[?？!]+$/.test(bare)) return say('qmark');
    if (/^[.…\-_=~^;:()<>/\\|*'"@#+,]+$/.test(bare)) return say(/_|\^|=/.test(bare) ? 'face' : 'dots');
    if (/^[\p{Extended_Pictographic}\p{Emoji_Modifier}\u{1F1E6}-\u{1F1FF}]+$/u.test(bare) && !/\d/.test(bare)) {
      if (/[😭😢🥲🥺😞😔😿💔☹🙁😓😩😫]/u.test(bare)) { S.pend = { k: 'sad' }; return say('e_sad'); }
      if (/[😂🤣😆😹]/u.test(bare)) return rnd() < .5 ? quiet('laugh') : say('laugh');
      if (/[❤🧡💛💚💙💜🖤🤍😍😘🥰💕💖💗]/u.test(bare)) return say('e_heart');
      if (/[👍👌🙏✌🫡🙌👏]/u.test(bare)) return S.turns === 1 ? say('greet') : quiet('ack');
      return say('e_any');
    }
    if (/^\s*(https?:\/\/|www\.)\S+\s*$/i.test(raw)) return say('link_sent');
    if (/^0\d{1,2}[- ]?\d{3}[- ]?\d{3,4}$/.test(raw.trim()) || /[\w.]+@[\w-]+\.\w+/.test(raw)) return say('private_sent');

    if (RUDE.test(n)) return rnd() < .5 ? quiet('insult') : say('insult');
    // สิ่งที่ต้าสอนเพิ่ม มาก่อนคำตอบเดิมเสมอ
    let best = null; for (const t of taught) if (!t.slot) for (const q of t.qs) { const v = q === n ? 1 : sim(q, n); if (v > .66 && (!best || v > best.v)) best = { v, t }; }
    if (best) return out(best.t.a, { raw: true, intent: 'taught' });

    const nm = nameFrom(raw); if (nm && setName(nm)) return say('named');
    if (/ชื่อ(เรา|ผม|ฉัน|กู|หนู|เค้า)ไร|(เรา|ผม|ฉัน|กู|หนู|เค้า)ชื่อไร/.test(n)) return out(S.name ? ['{n}ไง'] : ['ยังไม่ได้บอกเลย'], { intent: 'ask_my_name' });
    if (/(ใคร|ต้า|คน).*(เห็น|อ่าน)|เก็บข้อมูล|เก็บ(ไว้|แชท|ข้อความ)/.test(n) && /แชท|ข้อความ|ข้อมูล/.test(n)) return say('chat_privacy');
    if (/^(ต้า|พี่ต้า|หมอต้า|นี่|เฮ้|เห้ย|ta|hey)$/.test(n) || /^(ขอ)?(ถาม|ปรึกษา|รบกวน)(อะไร|ไร)?(หน่อย|ที|ได้ไหม|ได้มั้ย)?(ครับ|คับ|ค่ะ|คะ|นะ|ดิ|สิ|อะ)?$/.test(n)) return say('greet');
    if (/^(good|nice|great|cool)$/.test(n)) return quiet('ack');
    if (pend) { const x = carry(pend, raw, n, isQ(raw, n)); if (x) return x; }
    if (DOUBT.test(n) && [...n].length < 22) { if (S.turns - S.webAt <= 4) return web(raw, 'recheck', { pre: R.recheck }); if (!/จริง/.test(n)) return from('unsure', 'really'); }
    const c = calc(raw); if (c) return out(c.bad ? ['หารศูนย์ไม่ได้'] : [c.v], { intent: 'math' });

    const k = classify(raw), q = isQ(raw, n) || ASK.test(n), ta = TA.test(n), fact = FACT.test(n) && !ta;
    const mine = ta || /^(เล่น|ดำน้ำ|ว่ายน้ำ|เลี้ยง).{0,18}(ไหม|มั้ย|ปะ|ป่าว|เปล่า)$|ชอบ|เคย|ถนัด|เป็นไหม|เป็นมั้ย|เล่นไหม|เล่นมั้ย|เวลาว่าง/.test(n);
    // ถามเรื่องเว็บของต้า หรือเรื่องที่อยู่ในบทเรียน ("?" = เดาจากเรื่องที่เพิ่งคุย ถ้าเป็นประโยคคุยเล่นชัดๆ ไม่นับ)
    const st = opt.site ? opt.site(raw, S.turns - S.siteAt <= 2) : ''; if (/^(websites|web_link|web_how|web_price|pocket_)/.test(k.id) && k.p > .6 && opt.site) { S.siteAt = S.turns; return web(raw, 'site', { site: 'guide' }); }
    if (opt.site && (q || /ไม่รู้/.test(n)) && /^(เรา|ผม|ฉัน|กู|หนู|แม่|พ่อ|ลูก|แฟน|น้อง|พี่)?(กำลัง|น่าจะ|จะ)?เป็น(?!ไร|ไง|ยังไง)/.test(n) && String(opt.site(raw.replace(/^(เรา|ผม|ฉัน|กู|หนู|แม่|พ่อ|ลูก|แฟน|น้อง|พี่)/, ''), false)).startsWith('lesson')) return say('medical'); // ให้วินิจฉัยตัวเอง
    const said = !q && (st.startsWith('lesson') ? !(isTerm(raw, n) || /^[A-Za-z0-9 .\-\/]{2,30}$/.test(raw.trim()) || /อาการ|รักษา|สาเหตุ|วินิจฉัย|ซักประวัติ|ส่งตรวจ|สรุป|คำแนะนำ|ป้องกัน|คือ$/.test(n)) : /พรุ่งนี้|วันนี้|เมื่อวาน|ไม่ทัน|เหนื่อย|เครียด|เบื่อ|ยาก|ตก|ผ่าน|เพิ่ง|กำลัง|จะสอบ|สอบ(?!ถาม)/.test(n) && !/เข้า|ลิงก์|เปิด|โหลด/.test(n)); // เล่าให้ฟังเฉยๆ ไม่ได้ถาม
    if (st && !said && !(k.id === 'medical' && /^เป็น/.test(n)) && !(k.p > .75 && (st.endsWith('?') ? SMALL.has(k.id) || CLOSE.has(k.id) || PEOPLE.has(k.id) || NAMEY.has(k.id) : false)) && !(k.id === 'medical' && st.startsWith('lesson') && /กินยา|ยาตัวนี้|เรา|ผม|ฉัน|กู|หนู/.test(n))) { S.siteAt = S.turns; return web(raw, 'site', { site: st.replace('?', '') }); }
    // เป็นชื่อเรื่องที่มีในคลังความรู้ หรือเป็นความรู้ทั่วไป: ไปค้น ไม่ใช่ปัดตก
    if (!mine && opt.known && !PLAINWORD.test(n) && opt.known(raw) && !(k.p > .8 && !WORLD.has(k.id) && !TOPIC.has(k.id) && k.id !== 'none')) return web(raw, 'term', { bare: true });
    if (!mine && WORLD.has(k.id) && k.p > .3 && [...n].length > 2) return web(raw, k.id);
    if (S.turns - S.webAt <= 3 && /^(หมายถึง|ไม่ใช่|คนละ|เอาเรื่อง|เอาเกี่ยวกับ|เอาแบบ|สรุป|แล้วสรุป|ขยายความ|ยกตัวอย่าง)/.test(raw.trim())) return web(raw, 'more');
    const strong = k.id !== 'none' && k.p > .62, near = k.id !== 'none' && k.p > .3 && k.p > k.p2 * 1.5 && k.cover > .9;
    const inWeb = S.turns - S.webAt <= 3;
    // เพื่อนให้ช่วยเลือก: ถามกลับก่อน
    const ab = /^(?:ซื้อ|เลือก|เอา|ไป|กิน|ระหว่าง)?\s*(.{2,26}?)\s*(?:หรือว่า|หรือ|กับ|รึ)\s*(.{2,26}?)\s*(?:อันไหนดี|ไหนดี|ดีกว่ากัน|ดีกว่า|ดี)\s*(?:ครับ|คะ|อะ|วะ|นะ)?\s*[?？]*$/.exec(raw.trim());
    if (ab && !/ไม่ดี|ดีไหม|ดีมั้ย/.test(raw)) { const t = BUY.test(raw) ? 'buy' : EAT.test(raw) ? 'eat' : GO.test(raw) ? 'go' : 'any'; S.pend = { k: 'choose', q: raw, t }; return out([R.back[t]], { intent: 'choose' }); }
    // เรื่องสอบ
    if (/สอบ/.test(n) && !q && !/ผ่าน|ตก|ติด|ข้อสอบ|สอบถาม|ตรวจสอบ/.test(n)) { if (/เสร็จ|เพิ่งสอบ|สอบมา|สอบแล้ว/.test(n)) return from('examDone', 'exam', { k: 'after' }); if ([...n].length < 34) { S.mem.exam = +now(); return from('exam', 'exam', { k: 'exam' }); } }
    if (S.mem.exam && +now() - S.mem.exam < 6048e5 && !q && /^(เสร็จ|เพิ่งเสร็จ|จบ|ผ่านไป|รอด)/.test(n) && [...n].length < 20) { S.mem.exam = 0; return from('examDone', 'exam', { k: 'after' }); }
    if (!q && !/ต้า/.test(n) && /(แฟน|เพื่อน|แม่|พ่อ|เขา|เค้า).{0,10}(ไม่คุย|ไม่ตอบ|ไม่ทัก|งอน|โกรธ|หายไป|นอกใจ|โกหก|เมิน|ไม่สนใจ)/.test(n)) return out(['ไม่เปนไรนะ', advise(n)], { intent: 'vent' });
    // บ่นยาว: ให้ใจเย็นก่อน แล้วช่วยคิดทางแก้
    if (!q && /ทะเลาะ|โดนด่า|โดนดุ|โดนว่า|(หัวหน้า|เจ้านาย|แม่|พ่อ|แฟน|เพื่อน|ลูกค้า|อาจารย์).{0,12}(ด่า|ดุ|บ่น|ว่าเรา|ใช้งาน)|หงุดหงิด|โมโห|โกรธ|เซ็ง/.test(n) && [...n].length > 16) return out([...R.calm, advise(n)], { intent: 'vent' });
    if (/กินยา|ยาตัวนี้|ผลเลือด|ผลแล็บ|วินิจฉัย|โดสยา|ขนาดยา|แพ้ยา/.test(n) && q && /เรา|ผม|ฉัน|กู|หนู|แม่|พ่อ|ลูก|ได้ไหม|ให้หน่อย|กี่เม็ด/.test(n)) return say('medical');

    // กำลังคุยเรื่องที่เพิ่งค้นมา: ถามต่อ ให้ค้นต่อ
    const own = strong && !FOLLOW.has(k.id) && !WEB.has(k.id) && (ta || SELF.has(k.id) || R.slots[k.id] || k.p > .9) && !fact;
    if (inWeb && !own && !(strong && CLOSE.has(k.id)) && (q || FOLLOW.has(k.id) || (S.webAsk && S.turns - S.webAt === 1))) return web(raw, k.id);
    if (S.webAsk && S.turns - S.webAt === 1 && !TA.test(n) && (!strong || WEB.has(k.id) || FOLLOW.has(k.id) || /^(ใช่|เออ|ถูก|นั่นแหละ|ไม่ใช่|ไม่อะ|ไม่|ป่าว|เปล่า|คนละ)/.test(n))) return web(raw, k.id);

    if (n && n === S.last && !q) { S.rep++; if (S.rep >= 2) return say('repeat'); } else S.rep = 0;

    if (strong || (near && (!q || ta || !S.online || (PEOPLE.has(k.id) && !fact)))) {
      if (k.id === 'politics' && ta) return out(pick(R.unknownTa, 'ut'), { intent: 'unknown', unknown: true, q: raw });
      if (SMALL.has(k.id) && !ta && [...rest(n)].length > 3) return web(raw, k.id);
      if (WEB.has(k.id) || (k.id === 'lottery' && /ผล|ตรวจ|ออกไร/.test(n)) || (TOPIC.has(k.id) && fact && !(SELF.has(k.id) && k.p > .85))) return web(raw, k.id);
      // ประโยคยาวที่โมเดลจับได้แค่บางคำ ไม่ใช่เรื่องต้า: ถือว่าเป็นคำถามความรู้
      if (q && !ta && [...n].length > 26 && (k.p < .9 || k.cover < .9) && k.id !== 'medical') return web(raw, k.id);
      if (R.slots[k.id]) { const t = taught.find(t => t.slot === k.id); return t ? out(t.a, { raw: true, intent: k.id }) : out(pick(R.slotMiss, 'sm'), { intent: k.id, unknown: true, q: raw, slot: k.id }); }
      return byIntent(k.id, raw, n);
    }
    if ((MASH.test(n) && n.length < 16) || (/^[a-z]{4,}$/.test(n) && !/[aeiouy]/.test(n))) return say('gibberish');
    if (ta && q && !fact && !/เกี่ยวกับ|ข่าว/.test(n)) return out(pick(R.unknownTa, 'ut'), { intent: 'unknown', unknown: true, q: raw });
    if (q || [...n].length > 45) return web(raw, k.id);
    if (MISHAP.test(n)) return DEVICE.test(n) ? from('device', 'mishap', { k: 'device' }) : from('mishap', 'mishap', { k: 'mishap' });
    if (!strong && (k.id === 'none' || k.p < .5) && isTerm(raw, n)) return web(raw, 'term', { bare: true });
    return out(pick(R.unknownS, 'us'), { intent: 'chat', chat: true, q: raw });
  }

  function byIntent(id, raw, n) {
    const d = now();
    switch (id) {
      case 'ack': case 'yes': return S.turns === 1 ? say('greet') : quiet(id);
      case 'laugh': return rnd() < .5 ? quiet(id) : say(id);
      case 'insult': return rnd() < .4 ? quiet(id) : say(id);
      case 'meetup': { const m = DAY.exec(raw); return out([R.meet.replace('{d}', m ? m[1] : '')], { intent: id }); }
      case 'tired': case 'angry': { const r = say(id); if (/ไร/.test(r.bubbles.join(''))) S.pend = { k: 'vent' }; return r; }
      case 'sad': case 'heartbreak': S.pend = { k: 'sad' }; return say(id);
      case 'time_now': return out([d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0')], { intent: id });
      case 'date_now': { const t = /พรุ่งนี้|tomorrow/.test(n) ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) : d; return out(['วัน' + DAYS[t.getDay()] + 'ที่ ' + t.getDate() + ' ' + MON[t.getMonth()] + ' ' + (t.getFullYear() + 543)], { intent: id }); }
      case 'newyear': if (/กี่วัน/.test(n)) { const y = d.getFullYear() + 1, k = Math.round((new Date(y, 0, 1) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return out(['อีก ' + k + ' วัน'], { intent: id }); } break;
      case 'ask_my_name': return out(S.name ? ['{n}ไง'] : ['ยังไม่ได้บอกเลย'], { intent: id });
      case 'rename_me': case 'tell_name': S.name = ''; return out(['ให้เรียกว่าอะไร', 'พิมพ์มาว่า ชื่อ แล้วตามด้วยชื่อเลย'], { intent: id });
      case 'chinese': if (/[\u4e00-\u9fff]/.test(raw)) return web(raw, id); break;
    }
    return R.i[id] ? say(id) : out(pick(R.unknownTa, 'ut'), { intent: 'unknown', unknown: true, q: raw });
  }
  return {
    reply, state: S,
    // จัดคำตอบที่ค้นมาให้เป็นบับเบิลเดียว สะกดถูกตามปกติ (ต้าเลือกไว้แบบนี้)
    fromWeb(text, ask, site) { if (site) S.siteAt = S.turns;
      const L = String(text).replace(/\[\^?\d+(?:,\s*\d+)*\]|【[^】]*】/g, '').replace(/\*\*|__|`/g, '').split('\n').map(x => x.replace(/^\s*(?:[-*•>]|#{1,6}|\d+[.)])\s+/, '').trim()).filter(Boolean).slice(0, 14);
      S.webAt = S.turns; S.webAsk = !!ask || /(ไหม|มั้ย|ไหน|อะไร|ไร|หรอ|\?)(อะ|นะ)?$/.test(L[L.length - 1] || ''); return L.join('\n');
    },
    teach(list) { taught = list.map(t => ({ slot: t.slot || '', qs: String(t.q || '').split('\n').map(norm).filter(Boolean), a: String(t.a || '').split('\n').map(x => x.trim()).filter(Boolean) })).filter(t => t.a.length && (t.slot || t.qs.length)); },
  };
}
root.TaBot = { norm, feats, DIM, load, classify, create, style, calc };
})(typeof globalThis !== 'undefined' ? globalThis : this);
