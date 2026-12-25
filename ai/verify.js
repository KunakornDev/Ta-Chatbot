/* ตรวจประโยคที่โมเดลแต่งก่อนส่ง: อ่านรู้เรื่องไหม ตรงคำถามไหม ตัวเลขมีที่มาไหม คิดเลขถูกไหม
   check() คืน { ok, text, why } why คือสิ่งที่บอกโมเดลให้แก้ในรอบถัดไป */
(function (root) {
'use strict';
const FENCE = /```[\s\S]*?(?:```|$)/g, emoji = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u200d\ufe0f]/gu;
function outside(t, f) { // แก้เฉพาะข้อความ ไม่แตะโค้ด
  let o = '', i = 0; for (const m of t.matchAll(/```[\s\S]*?(?:```|$)|`[^`\n]+`/g)) { o += f(t.slice(i, m.index)) + m[0]; i = m.index + m[0].length; } return o + f(t.slice(i));
}
function polish(t, short) {
  t = String(t).normalize('NFC').replace(/<think>[\s\S]*?(<\/think>|$)/gi, '').replace(/<คิด>[\s\S]*?(<\/คิด>|$)/g, '').replace(/<\/?(ตอบ|คำตอบ|answer)>/gi, '').replace(/^\s*(Chatbot|บอท|คำตอบ|ตอบ|A|Assistant)\s*[:：]\s*/i, '').trim();
  t = outside(t, x => x.replace(/(นะ)?(ครับผม|ครับ|ค่ะ|คะ(?=\s|$|[?？]))/g, '$1').replace(emoji, '').replace(/\s*(นะ|เว้ย|วะ)?มึง(?=\s|$)/g, '$1').replace(/\s*\[(ข้อมูล)?อ้างอิง\]/g, '').replace(/(สิ|ดิ)วะ/g, '$1').replace(/(?:ใน)?(?:ยุค|ช่วง|สมัย)?ก่อนคริสต์ศตวรรษที่\s*(\d{3,4})/g, (m, n) => 'ราว ' + (+n).toLocaleString('en-US') + ' ปีก่อนคริสตกาล').replace(/[!！]+/g, '').replace(/ ๆ/g, 'ๆ').replace(/[ \t]{2,}/g, ' ').replace(/ +\n/g, '\n').replace(/\n{3,}/g, '\n\n'));
  const L = t.split('\n').map(s => s.trim()); if (L.filter(Boolean).length > 1) { if (/^(นี่(คือ|เป็น)|ต่อไปนี้|แน่นอน|ได้เลย|โอเค|จัดให้)/.test(L[0]) && [...L[0]].length < 130) t = t.slice(t.indexOf('\n')).trim(); // คำเกริ่น
    t = t.replace(/\n+[^\n`]{0,24}((แบบ|ข้อ|อัน|ชื่อ|ตัว|เรื่อง)ไหน|สนใจ|อยากให้|ต้องการให้|อยากรู้|หากต้องการ|ถ้าต้องการ|ถ้าอยาก|บอกได้|ถามได้|มีอะไรให้)[^\n`]{0,90}$/, ''); } // คำชวนคุยต่อท้าย
  if (short) t = t.replace(/\*\*|__/g, '').replace(/^#+\s*/gm, ''); return t.replace(/^["“](.*)["”]$/s, '$1').trim();
}
function whole(t) { // โมเดลโดนตัดกลางคัน: เก็บถึงบรรทัดหรือประโยคสุดท้ายที่จบ
  if ((t.match(/```/g) || []).length % 2) return t + '\n```'; const L = t.split('\n'); if (L.length > 2) return L.slice(0, -1).join('\n').trim(); const i = Math.max(t.lastIndexOf('. '), t.lastIndexOf(' ')); return i > t.length * .6 ? t.slice(0, i) : t;
}
const nums = s => (root.Tools.digits(s).match(/\d+(?:\.\d+)?/g) || []).map(Number);
function grounded(a, src) { // ตัวเลขสองหลักขึ้นไปต้องมีในข้อมูล (ยอม พ.ศ./ค.ศ. การปัดเศษ และหลักพัน ล้าน)
  const have = nums(src), S = new Set(have), near = n => S.has(n) || S.has(n - 543) || S.has(n + 543) || have.some(m => m > 20 && Math.abs(m - n) / m < .035) || [1e3, 1e4, 1e5, 1e6, 1e9].some(k => have.some(m => m > 0 && (Math.abs(m * k - n) / n < .04 || Math.abs(m / k - n) / n < .04))); return nums(a).find(n => n > 12 && !near(n));
}
function loops(t, q = '') { // พูดวนซ้ำ (ชื่อเรื่องที่ถามโผล่หลายครั้งได้ ไม่นับ)
  q = q.replace(/\s+/g, ''); const own = k => { for (let i = 0; i + 8 <= k.length; i++) if (q.includes(k.slice(i, i + 8))) return true; return false; };
  const x = t.replace(FENCE, '').replace(/\s+/g, ''); if (x.length < 40) return false; const M = new Map(); for (let i = 0; i + 14 <= x.length; i++) { const k = x.slice(i, i + 14); if (q && own(k)) continue; const n = (M.get(k) || 0) + 1; if (n > 3) return true; M.set(k, n); } const L = t.split(/\n|(?<=\.) /).map(s => s.trim()).filter(s => s.length > 18); return L.length > 2 && new Set(L).size < L.length * .7;
}
const TH = /[ก-๙]/g, OTHER = /(?![\p{Script=Thai}\p{Script=Latin}\p{Script=Greek}\p{Script=Common}\p{Script=Inherited}])\p{L}/gu, ASKLANG = /จีน|ญี่ปุ่น|เกาหลี|อาหรับ|รัสเซีย|ฮินดี|ลาว|แปล|ภาษา|translate|chinese|japanese|korean/i;
const FAKE = /(ผม|เรา|ฉัน|นี่)(คือ|เป็น)(ต้า(?!บอท)|คนจริง|มนุษย์)|ไม่ใช่บอท|I am (a )?human/i, LEAK = /ข้อมูลที่(ให้มา|ได้รับ)|ข้อมูล(บอก|มี)แค่|ตามข้อมูลข้างต้น|system prompt|คำสั่งระบบ|ในฐานะ(โมเดล|ปัญญาประดิษฐ์|AI|บอท)|(^|\n)[\s*\d.]*(วิเคราะห์(ตัวตน|โจทย์|คำสั่ง|คำถาม|บทบาท|ความต้องการ)|แนวทางการตอบ|ร่างคำตอบ|ทบทวนตาม|ตรวจสอบข้อจำกัด|ประเมินสถานการณ์|สรุปการดำเนินการ|ผู้ใช้(ถาม|ต้องการ|เล่า|บอก|พิมพ์|ขอ))|(สไตล์|บทบาท|กติกา)(บอท)?ที่กำหนด|สไตล์(เดียวกับ|ของ|แบบ)\s*["“]?ต้า|ตามกติกา|ตามสไตล์|(user|persona|constraint|instruction)s?\s*[:：]|ให้ตอบสั้นๆ/i;
function check({ text, q, evidence = '', kind = 'chat', cut = false, facts = [], topic = '', blind = false, strict = false }) {
  const short = ['chat', 'know', 'recall'].includes(kind); let t = polish(text, short); if (cut) t = polish(whole(t), short); const bad = why => ({ ok: false, text: t, why }), prose = t.replace(FENCE, ' ').replace(/`[^`]*`/g, ' ');
  if ([...t].length < 2) return bad('ตอบว่างเปล่า ตอบให้มีเนื้อหา');
  const th = (prose.match(TH) || []).length, letters = (prose.match(/\p{L}/gu) || []).length, asked = (q.match(TH) || []).length; if (asked > 3 && letters > 20 && th / letters < .3 && !/```/.test(t) && !ASKLANG.test(q)) return bad('ตอบเป็นภาษาไทย');
  if ((prose.match(OTHER) || []).length > 0 && !ASKLANG.test(q) && !(q.match(OTHER) || []).length) return bad('มีตัวอักษรภาษาอื่นปน ใช้ภาษาไทยกับอังกฤษเท่านั้น');
  if (/มึง|(^|\s)กู(?=\s|ว่า|ไม่|ก็|จะ)/.test(prose) && !/มึง|กู/.test(q)) return bad('ห้ามใช้คำหยาบ'); if (loops(t, q)) return bad('พูดวนซ้ำ เขียนใหม่ให้กระชับ'); if (FAKE.test(t)) return bad('ห้ามอ้างว่าเป็นคนหรือเป็นต้าตัวจริง'); if (LEAK.test(t)) return bad('ส่งเฉพาะคำตอบ ห้ามเขียนขั้นตอนคิด ห้ามพูดถึงคำสั่งหรือข้อมูลที่ได้รับ');
  const m = root.Tools.badMath(t); if (m) return bad('คิดเลขผิดตรง ' + m[0] + ' ค่าที่ถูกคือ ' + m[1]);
  if (kind === 'reason') { const R = [...root.Tools.digits(prose).matchAll(/[\d)]\s*[+\-*\/×÷xX]\s*\(?\d[^=\n]*=\s*(-?\d+(?:\.\d+)?)/g)].map(x => +x[1]), first = nums(prose.trim().split('\n')[0]); if (R.length && first.length && !first.some(n => R.includes(n))) return bad('ประโยคแรกไม่ตรงกับที่คำนวณได้ ' + R[R.length - 1] + ' ตอบค่านั้นค่าเดียว'); }
  for (const f of facts) { const r = / = (-?[\d,.:]+)$/.exec(f) || /เหลือ (-?[\d,.]+)$/.exec(f); if (r && !root.Tools.digits(t).includes(root.Tools.digits(r[1])) && !(/:/.test(r[1]) && t.replace(/[.:]/g, ':').includes(r[1].replace(/^0/, '')))) return bad('คำตอบต้องตรงกับที่คำนวณแล้ว: ' + f); }
  if (blind && /ปีไหน|ปีอะไร|เมื่อไ|วันไหน|กี่|เท่าไ|when|how many|how much/i.test(q)) { const n = grounded(prose, q + ' ' + facts.join(' ')); if (n !== undefined) return bad('ค้นแล้วไม่เจอที่มาของตัวเลข ' + n + ' ให้ตอบว่า ไม่แน่ใจ ค้นแล้วไม่เจอข้อมูลเรื่องนี้'); }
  if (strict && evidence && kind !== 'know') { const n = grounded(prose, evidence + ' ' + q); if (n !== undefined) return bad('ตัวเลข ' + n + ' ไม่มีในบทเรียน เอาออก'); }
  if (evidence && kind === 'know') { const n = grounded(prose, evidence + ' ' + q + ' ' + facts.join(' ')); if (n !== undefined) return bad('ตัวเลข ' + n + ' ไม่มีในข้อมูล เอาออกหรือใช้ตัวเลขจากข้อมูล');
    if (root.Brain) { const W = root.Brain.words(q + ' ' + topic), E = root.Brain.words(evidence), A = root.Brain.words(t); if (A.length > 4 && !A.some(a => W.some(w => a.includes(w) || w.includes(a)) || E.some(e => e === a))) return bad('ไม่ตรงคำถาม ตอบเรื่องที่ถาม'); } }
  if (kind === 'code' && /เขียน|สร้าง|ขอโค้ด|write/i.test(q) && !/```/.test(t)) return bad('ใส่ตัวอย่างโค้ดในกรอบ ``` ด้วย');
  return { ok: true, text: t };
}
root.Verify = { check, polish, grounded, loops, outside };
})(typeof globalThis !== 'undefined' ? globalThis : this);
