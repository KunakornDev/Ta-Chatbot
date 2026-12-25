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
function solve(q) { // สมการตัวแปรเดียว กำลังไม่เกินสอง: หาสัมประสิทธิ์จากการแทนค่า แล้วแก้ด้วยสูตร
  const m = /[\da-z+\-*\/×÷^().²−–\s]+=[\da-z+\-*\/×÷^().²−–\s]+/i.exec(digits(q)); if (!m) return null; const eq = m[0].replace(/\b[a-z]{2,}\b/gi, ' ').replace(/²/g, '^2').replace(/\s+/g, ' ').trim(), V = [...new Set((eq.match(/[a-z]/gi) || []).map(x => x.toLowerCase()))]; if (V.length !== 1 || (eq.match(/=/g) || []).length !== 1) return null;
  const v = V[0], side = s => s.toLowerCase().replace(/\s+/g, '').replace(new RegExp('([\\d)])(?=[' + v + '(])', 'g'), '$1*').replace(new RegExp('(' + v + ')(?=[\\d(' + v + '])', 'g'), '$1*'), [L, R] = eq.split('=').map(side); if (!L || !R || (L === v && !R.includes(v)) || (R === v && !L.includes(v))) return null;
  const at = n => { const f = s => evaluate(s.split(v).join('(' + n + ')')), a = f(L), b = f(R); return a == null || b == null ? NaN : a - b; }, c = at(0), p = at(1), k = at(-1), a = (p + k - 2 * c) / 2, b = (p - k) / 2, ok = n => Math.abs(at(n) - (a * n * n + b * n + c)) < 1e-6 * (1 + Math.abs(at(n))); if (![a, b, c].every(isFinite) || !ok(2) || !ok(3.5)) return null;
  const z = x => Math.abs(x) < 1e-9; if (z(a)) return z(b) ? null : { v, x: [-c / b], line: eq + ' ได้ ' + v + ' = ' + num(-c / b), steps: Math.abs(b) !== 1 && Number.isInteger(+(b * 1e6).toFixed(0)) ? 'ย้ายข้างได้ ' + num(b) + v + ' = ' + num(-c) + ' แล้วหารด้วย ' + num(b) : '' };
  const D = b * b - 4 * a * c; if (D < -1e-9) return { v, x: [], line: eq + ' ไม่มีคำตอบที่เป็นจำนวนจริง', steps: 'b² - 4ac ติดลบ ถอดรากไม่ได้' }; const r = Math.sqrt(Math.max(0, D)), X = [...new Set([(-b + r) / 2 / a, (-b - r) / 2 / a].map(x => +x.toFixed(9)))]; return { v, x: X, line: eq + ' ได้ ' + X.map(x => v + ' = ' + num(x)).join(' หรือ '), steps: 'ใช้สูตร ' + v + ' = (-b ± √(b² - 4ac)) / 2a โดย a = ' + num(a) + ', b = ' + num(b) + ', c = ' + num(c) };
}
function facts(q, now = new Date()) { // ข้อเท็จจริงที่คำนวณจากคำถามได้เลย
  const s = digits(q), out = []; let m; const e1 = solve(q); if (e1) return [e1.line]; const o1 = order(q); if (o1) return [o1.line];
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
const OPP = { สูง: 'เตี้ย', เตี้ย: 'สูง', หนัก: 'เบา', เบา: 'หนัก', แก่: 'เด็ก', เด็ก: 'แก่', เร็ว: 'ช้า', ช้า: 'เร็ว', รวย: 'จน', จน: 'รวย', ใหญ่: 'เล็ก', เล็ก: 'ใหญ่', ยาว: 'สั้น', สั้น: 'ยาว', แพง: 'ถูก', ถูก: 'แพง' }, KEY = Object.keys(OPP).join('|');
function order(q) { // "บอยสูงกว่าเก่ง เก่งสูงกว่านิด" -> เรียงลำดับให้ ถ้าเรียงได้แบบเดียว
  const P = [...String(q).matchAll(new RegExp('([^\\s,:]{1,14}?)\\s*(' + KEY + ')กว่า\\s*([^\\s,?]{1,14})', 'g'))].map(m => [m[1].replace(/^(แต่|และ|ส่วน|แล้ว)/, ''), m[2], m[3].replace(/(แต่|และ)$/, '')]); if (P.length < 2) return null; const k = P[0][1], E = []; for (const [a, w, b] of P) { if (w === k) E.push([a, b]); else if (OPP[k] === w) E.push([b, a]); else return null; }
  const S = new Set(E.flat()), L = []; while (S.size) { const top = [...S].filter(x => !E.some(([a, b]) => b === x && S.has(a))); if (top.length !== 1) return null; L.push(top[0]); S.delete(top[0]); }
  const line = 'เรียงจาก' + k + 'สุดไป' + OPP[k] + 'สุด: ' + L.join(' > '), m = new RegExp('(ใคร|คนไหน|ตัวไหน|อันไหน|อะไร)\\s*(' + k + '|' + OPP[k] + ')\\s*(ที่)?สุด').exec(q); return { L, line, say: m ? (m[2] === k ? L[0] : L[L.length - 1]) + m[2] + 'สุด\n' + line : '' };
}
function whole(q, f) { // ผลคำนวณนี้ใช้เลขในโจทย์ครบทุกตัวไหม ไม่ครบแปลว่าโจทย์ยังมีขั้นต่อไป
  const n = s => (digits(s).match(/\d+(?:\.\d+)?/g) || []).map(Number), N = n(q); return /^เริ่ม /.test(f) ? N.length <= 4 : /^ราคา |% ของ /.test(f) ? N.length <= 2 : /^เกิดปี/.test(f) ? N.length <= 1 : N.every(x => n(f).includes(x));
}
function say(f) { // เล่าผลคำนวณเป็นภาษาคน
  let m; if ((m = /^เริ่ม (\d\d):(\d\d) บวก (\d+) นาที = (\d\d:\d\d)$/.exec(f))) return m[4].replace(/^0/, '') + ' น.\n' + +m[1] + ':' + m[2] + ' บวกไป ' + [m[3] >= 60 ? Math.floor(m[3] / 60) + ' ชั่วโมง' : '', m[3] % 60 ? m[3] % 60 + ' นาที' : ''].filter(Boolean).join(' ');
  if ((m = /^ราคา ([\d,.]+) ลด ([\d.]+)% เหลือ ([\d,.]+)$/.exec(f))) return 'เหลือ ' + m[3] + ' บาท\nลดไป ' + num(digits(m[1]) - digits(m[3])) + ' บาท'; return f;
}
root.Tools = { order, whole, say, solve, evaluate, facts, badMath, digits, num };
})(typeof globalThis !== 'undefined' ? globalThis : this);
