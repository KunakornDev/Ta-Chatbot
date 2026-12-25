/* เครื่องมือที่ตอบแม่นกว่าโมเดลเสมอ: คิดเลข วันเวลา ผลที่ได้ส่งให้โมเดลใช้เป็นข้อเท็จจริง และใช้ตรวจคำตอบของโมเดล */
(function (root) {
'use strict';
const TH = '๐๑๒๓๔๕๖๗๘๙', digits = s => String(s).replace(/[๐-๙]/g, d => TH.indexOf(d)).replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
function evaluate(src) { // ตัวแยกวิเคราะห์เขียนเอง ไม่ใช้ eval
  const s = digits(src).replace(/[×xX]/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^').replace(/[−–]/g, '-').replace(/\s+/g, ''); let i = 0; if (!s || s.length > 200) return null;
  const atom = () => { if (s[i] === '-') { i++; return -atom(); } if (s[i] === '+') { i++; return atom(); } let v; if (s[i] === '(') { i++; v = sum(); if (s[i++] !== ')') throw 0; } else { const m = /^(?:sqrt|รากที่สองของ)\(/i.exec(s.slice(i)); if (m) { i += m[0].length; v = Math.sqrt(sum()); if (s[i++] !== ')') throw 0; } else { const n = /^(?:\d+(?:\.\d+)?|\.\d+)/.exec(s.slice(i)); if (!n) throw 0; i += n[0].length; v = +n[0]; } } if (s[i] === '%') { i++; v /= 100; } return v; };
  const pow = () => { const v = atom(); if (s[i] === '^') { i++; return v ** pow(); } return v; }, mul = () => { let v = pow(); while (s[i] === '*' || s[i] === '/') v = s[i++] === '*' ? v * pow() : v / pow(); return v; }, sum = () => { let v = mul(); while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + mul() : v - mul(); return v; };
  try { const v = sum(); return i === s.length && isFinite(v) ? v : null; } catch (e) { return null; }
}
const num = v => (+(+v).toPrecision(12)).toLocaleString('en-US', { maximumFractionDigits: 6 });
const N = '-?\\d+(?:\\.\\d+)?', HM = m => String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(((m % 60) + 60) % 60).padStart(2, '0');
function facts(q, now = new Date()) { // ข้อเท็จจริงที่คำนวณจากคำถามได้เลย
  const s = digits(q), out = []; let m;
  for (const e of s.match(/[(\d][\d\s.+\-*/×÷^%()xX]*[\d)%]/g) || []) if (/\d\s*%?\s*[+\-*/×÷^xX]\s*[-(]*\d/.test(e) && !/^\d{1,4}[-/]\d{1,2}([-/]\d{2,4})?$/.test(e.trim()) && !/^0\d[\d\- ]{7,}$/.test(e.trim())) { const v = evaluate(e); if (v != null) out.push(e.trim() + ' = ' + num(v)); }
  if ((m = new RegExp('(' + N + ')\\s*(?:%|เปอร์เซ็นต์|เปอร์เซนต์|percent)\\s*(?:ของ|of)\\s*(' + N + ')', 'i').exec(s))) out.push(m[1] + '% ของ ' + num(m[2]) + ' = ' + num(m[1] * m[2] / 100));
  if ((m = new RegExp('(' + N + ')\\s*(?:บาท)?\\s*(?:แล้ว)?\\s*(?:ลด(?:ราคา)?|discount)\\s*(' + N + ')\\s*(?:%|เปอร์เซ็นต์)', 'i').exec(s)) || (m = new RegExp('ราคา\\s*(' + N + ').{0,16}?ลด\\s*(' + N + ')\\s*(?:%|เปอร์เซ็นต์)').exec(s))) out.push('ราคา ' + num(m[1]) + ' ลด ' + m[2] + '% เหลือ ' + num(m[1] * (1 - m[2] / 100)));
  if ((m = /(\d{1,2})[:.](\d{2})\s*(?:น\.?)?.{0,40}?(?:(\d+)\s*(?:ชั่วโมง|ชม\.?|hours?|h\b))?\s*(?:(\d+)\s*(?:นาที|min))/i.exec(s)) && +m[1] < 24 && +m[2] < 60) { const a = +m[1] * 60 + +m[2], d = (+m[3] || 0) * 60 + (+m[4] || 0); if (d) out.push('เริ่ม ' + HM(a) + ' บวก ' + d + ' นาที = ' + HM(a + d)); }
  if (/วันนี้|พรุ่งนี้|เมื่อวาน|อีกกี่วัน|วันอะไร|วันที่เท่าไ|ปีนี้|เดือนนี้|ตอนนี้กี่โมง|today|date/i.test(s)) out.push('ตอนนี้ ' + now.toLocaleString('th-TH', { dateStyle: 'full', timeStyle: 'short' }));
  if ((m = /เกิด(?:ปี)?\s*(?:พ\.ศ\.|ค\.ศ\.)?\s*(\d{4})/.exec(s))) { const y = +m[1] > 2400 ? m[1] - 543 : +m[1], a = now.getFullYear() - y; if (a > 0 && a < 130) out.push('เกิดปี ' + m[1] + ' ปีนี้อายุ ' + a + ' ปี (ถ้าผ่านวันเกิดแล้ว)'); }
  return [...new Set(out)];
}
function badMath(text) { // หาสมการในคำตอบที่คิดผิด คืน [ที่ผิด, ค่าที่ถูก]
  const s = digits(text).replace(/\*\*/g, ''); for (const m of s.matchAll(/((?:\(?\s*\d+(?:\.\d+)?\s*%?\s*\)?\s*[+\-*/×÷xX]\s*)+\(?\d+(?:\.\d+)?\s*%?\)?)\s*=\s*(-?\d+(?:\.\d+)?)/g)) { const v = evaluate(m[1]); if (v != null && Math.abs(v - m[2]) > Math.max(.011, Math.abs(v) * .006)) return [m[0].trim(), num(v)]; } return null;
}
root.Tools = { evaluate, facts, badMath, digits, num };
})(typeof globalThis !== 'undefined' ? globalThis : this);
