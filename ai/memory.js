/* ความจำ: หลายห้องแชท + เรื่องที่เพื่อนสั่งให้จำ ทุกอย่างอยู่ในเครื่องคนแชทเท่านั้น */
(function (root) {
'use strict';
const KEY = 'tachat.v2', LS = (() => { try { const s = root.localStorage; s.setItem('tachat.t', '1'); s.removeItem('tachat.t'); return s; } catch (e) { return null; } })();
const blank = () => ({ chats: [], cur: '', facts: [], name: '', asked: false, set: { brain: 'auto' } }); let D = blank(), timer = 0;
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function load() {
  try { D = Object.assign(blank(), JSON.parse((LS && LS.getItem(KEY)) || 'null') || {}); } catch (e) { D = blank(); }
  try { const old = LS && JSON.parse(LS.getItem('tachat.v1') || 'null'); if (old && Array.isArray(old.msgs) && !D.chats.length) { const m = old.msgs.filter(x => x && typeof x.t === 'string'); if (m.length) D.chats.push({ id: id(), title: title(m), at: Date.now(), msgs: m }); D.name = old.name || ''; } if (LS) LS.removeItem('tachat.v1'); } catch (e) {} // ย้ายแชทจากรุ่นก่อน
  D.chats = (Array.isArray(D.chats) ? D.chats : []).filter(c => c && Array.isArray(c.msgs)); D.facts = (Array.isArray(D.facts) ? D.facts : []).filter(f => typeof f === 'string').slice(0, 40); if (!D.set || typeof D.set !== 'object') D.set = { brain: 'auto' }; return D;
}
function flush() { if (!LS) return false; for (let k = 0; k < 6; k++) try { LS.setItem(KEY, JSON.stringify(D)); return true; } catch (e) { const o = D.chats.filter(c => c.id !== D.cur).sort((a, b) => a.at - b.at)[0]; if (!o) return false; D.chats = D.chats.filter(c => c !== o); } return false; } // พื้นที่เต็ม: ทิ้งห้องเก่าสุดก่อน
const save = () => { clearTimeout(timer); timer = setTimeout(flush, 150); };
const title = m => { const f = m.find(x => x.w === 'me'); return f ? [...f.t.replace(/\s+/g, ' ')].slice(0, 42).join('') : 'แชทใหม่'; };
const chat = () => D.chats.find(c => c.id === D.cur);
function start() { D.chats = D.chats.filter(c => c.msgs.length); const c = { id: id(), title: '', at: Date.now(), msgs: [] }; D.chats.unshift(c); D.chats = D.chats.slice(0, 60); D.cur = c.id; save(); return c; }
function open(k) { const c = D.chats.find(c => c.id === k); if (!c) return start(); D.cur = k; D.chats = D.chats.filter(c => c.msgs.length || c.id === k); save(); return c; }
function add(m) { const c = chat() || start(); c.msgs.push(m); if (c.msgs.length > 400) c.msgs = c.msgs.slice(-400); c.at = Date.now(); if (!c.title && m.w === 'me') c.title = title(c.msgs); save(); return c; }
function remove(k) { D.chats = D.chats.filter(c => c.id !== k); if (D.cur === k) D.cur = ''; save(); }
/* "จำไว้ว่า..." "ลืมเรื่อง..." เก็บเฉพาะที่สั่ง ไม่แอบจำเอง และไม่เก็บเลขบัตร รหัส เบอร์ */
const SECRET = /\d[\d\- ]{8,}\d|รหัส(ผ่าน)?|password|pin\b|otp/i;
function command(q) {
  let m = /^(?:ช่วย)?(?:จำ(?:ไว้|ได้)?(?:ด้วย|หน่อย|นะ)*\s*ว่า|remember(?: that)?)\s*(.{3,200})$/i.exec(q.trim()); if (m) { const f = m[1].replace(/\s*(นะ|ด้วย|ครับ|คับ|ค่ะ|คะ)+$/, '').trim(); if (SECRET.test(f)) return { say: 'อันนี้ไม่จำให้นะ เลขหรือรหัสอย่าพิมพ์ไว้ในแชท' }; D.facts = [...D.facts.filter(x => x !== f), f].slice(-40); save(); return { say: 'Ok จำไว้ละ' }; }
  if (/^(ลืม|ลบ)(เรื่อง)?(ทุกอย่าง|ทั้งหมด|ที่จำไว้|ความจำ)/.test(q.trim())) { D.facts = []; D.name = ''; save(); return { say: 'ลืมหมดละ', clear: true }; }
  if ((m = /^ลืม(?:เรื่อง|ว่า|ไปว่า)?\s*(.{2,120})$/.exec(q.trim()))) { const k = m[1].replace(/\s*(ไปเลย|ไป|นะ|ด้วย)+$/, ''), n = D.facts.length; D.facts = D.facts.filter(f => !f.includes(k)); save(); if (D.facts.length < n) return { say: 'ลืมละ' }; }
  if (/(จำ|รู้).{0,8}(อะไร|ไร).{0,10}(เกี่ยวกับ|เรื่อง)(เรา|ผม|ฉัน|กู|หนู)|จำอะไรไว้(บ้าง|มั่ง)?/.test(q)) return { say: D.facts.length ? 'จำไว้ว่า ' + D.facts.join(', ') : 'ยังไม่ได้ให้จำอะไรเลย พิมพ์ว่า จำไว้ว่า แล้วตามด้วยเรื่องนั้นได้' }; return null;
}
root.Memory = { get data() { return D; }, load, save, flush, chat, start, open, add, remove, command, wipe() { const s = D.set; D = blank(); D.set = s; save(); }, title };
})(typeof globalThis !== 'undefined' ? globalThis : this);
