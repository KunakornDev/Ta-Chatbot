/* แสดง Markdown แบบปลอดภัย: สร้าง DOM เองทีละชิ้น ไม่ใช้ innerHTML กับข้อความจากโมเดล */
(function (root) {
'use strict';
const el = (t, x, c) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const link = (u, t) => { const a = el('a', t || u); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }, phone = t => { const a = el('a', t); a.href = 'tel:' + t; return a; };
function inline(p, s, tel) {
  const R = /`([^`\n]+)`|\*\*([^*\n]+)\*\*|__([^_\n]+)__|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>"')\]]+)|(?<![\w*])\*([^*\n]+)\*(?![\w*])|\b(1323|1669|191)\b/g; let i = 0;
  for (const m of s.matchAll(R)) { if (m.index > i) p.append(s.slice(i, m.index)); i = m.index + m[0].length; if (m[1] != null) p.append(el('code', m[1])); else if (m[2] || m[3]) { const b = el('b'); inline(b, m[2] || m[3], tel); p.append(b); } else if (m[4]) p.append(link(m[5], m[4])); else if (m[6]) p.append(link(m[6])); else if (m[7]) { const e = el('i'); inline(e, m[7], tel); p.append(e); } else p.append(tel ? phone(m[8]) : m[8]); }
  if (i < s.length) p.append(s.slice(i)); return p;
}
function code(src, lang) {
  const w = el('div', null, 'pre'), h = el('div'), b = el('button', 'คัดลอก'), pre = el('pre'); b.type = 'button'; b.onclick = async () => { try { await navigator.clipboard.writeText(src); b.textContent = 'คัดลอกแล้ว'; } catch (e) { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'เลือกให้แล้ว'; } setTimeout(() => { b.textContent = 'คัดลอก'; }, 1800); };
  h.append(el('span', lang || 'โค้ด'), b); pre.tabIndex = 0; pre.append(el('code', src)); w.append(h, pre); return w;
}
const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(x => x.trim());
function render(box, text) {
  const L = String(text).replace(/\r/g, '').split('\n'), tel = /โทร|สายด่วน|1323|1669/.test(text); let i = 0, para = []; const flush = () => { if (!para.length) return; const p = el('p'); para.forEach((x, k) => { if (k) p.append(el('br')); inline(p, x, tel); }); box.append(p); para = []; };
  while (i < L.length) { const l = L[i]; let m;
    if ((m = /^\s*```\s*([\w+#.-]*)/.exec(l))) { flush(); const o = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) o.push(L[i++]); i++; box.append(code(o.join('\n'), m[1])); continue; }
    if (!l.trim()) { flush(); i++; continue; }
    if ((m = /^\s{0,3}#{1,6}\s+(.+)/.exec(l))) { flush(); box.append(inline(el('h4'), m[1], tel)); i++; continue; }
    if (/^\s*\|.*\|/.test(l) && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(L[i + 1] || '')) { flush(); const w = el('div', null, 'tw'), t = el('table'), r = el('tr'); cells(l).forEach(c => r.append(inline(el('th'), c, tel))); t.append(r); i += 2; while (i < L.length && /\|/.test(L[i])) { const y = el('tr'); cells(L[i++]).forEach(c => y.append(inline(el('td'), c, tel))); t.append(y); } w.append(t); box.append(w); continue; }
    if ((m = /^\s*(?:[-*•]|(\d+)[.)])\s+(.+)/.exec(l))) { flush(); const o = !!m[1], u = el(o ? 'ol' : 'ul'); if (o && m[1] !== '1') u.start = +m[1]; while (i < L.length && (m = /^\s*(?:[-*•]|(\d+)[.)])\s+(.+)/.exec(L[i])) && !!m[1] === o) { const li = inline(el('li'), m[2], tel); i++; while (i < L.length && /^\s{2,}\S/.test(L[i]) && !/^\s*(?:[-*•]|\d+[.)])\s/.test(L[i]) && !/^\s*```/.test(L[i])) { li.append(el('br')); inline(li, L[i++].trim(), tel); } u.append(li); if (!(L[i] || '').trim() && /^\s*(?:[-*•]|\d+[.)])\s/.test(L[i + 1] || '')) i++; } box.append(u); continue; }
    para.push(l); i++; }
  flush(); return box;
}
root.Markdown = { render };
})(typeof globalThis !== 'undefined' ? globalThis : this);
