// อ่านบทเรียนจากเว็บของต้าเองทุกเว็บ แล้วทำเป็นดัชนีให้บอทค้น
//   node tools/build-site.mjs <โฟลเดอร์ที่ clone repo ไว้>
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
const SRC = process.argv[2] || 'sites', OUT = new URL('../data/site/', import.meta.url).pathname, HOME = 'https://kunakorndev.github.io/';
const SITES = [['meq', 'PocketMEQ', 'chapters'], ['osce', 'PocketOSCE', 'ch'], ['sx', 'PocketSx', 'chapters'], ['sab', 'PocketSabiston', 'chapters']];
// ไฟล์บทเรียนมีโค้ดวาดภาพปนอยู่ ใช้ตัวแทนเปล่าๆ แทนส่วนวาด เอาแต่ข้อความ
const blank = () => { const f = function () { return blank(); }; return new Proxy(f, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : k === 'toString' ? () => '' : k === 'length' ? 0 : k === 'then' ? undefined : blank(), apply: () => blank(), construct: () => blank(), has: () => true }); };
const some = o => new Proxy(o, { get: (t, k) => k in t ? t[k] : blank() });
function run(files, en) {
  const out = { parts: [], ch: {} }, BI = Object.assign((a, b) => en ? b : a, { l: (a, b) => en ? b : a });
  const base = { Book: some({ list: x => out.parts.push(...x), add: (id, d) => { out.ch[id] = Object.assign(out.ch[id] || {}, d); } }), Draw: some({ r2: x => x, addOn: x => x }), BI, Lang: some({ en, th: !en }), Math, JSON, Object, Array, String, Number, RegExp, Set, Map, Date, Symbol, parseInt, parseFloat, isNaN, Infinity, NaN, undefined };
  const box = new Proxy(base, { has: () => true, get: (t, k) => k === Symbol.unscopables ? undefined : k in t ? t[k] : blank(), set: (t, k, v) => { t[k] = v; return true; } });
  for (const f of files) try { new Function('__s', 'with(__s){' + readFileSync(f, 'utf8') + '\n}')(box); } catch (e) { console.log('ข้าม', f, e.message.slice(0, 100)); }
  return out;
}
const clean = s => String(s).replace(/<q>\|<\/q>/g, ' ').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\{[^{}]*\}/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[★]/g, '').replace(/\s+/g, ' ').trim();
const js = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? js(p) : /\.js$/.test(f) ? [p] : []; });
const line = l => { const k = String(l[0]).slice(0, 1); if (/[fcov]/.test(k)) return null; let t = clean(k === 'r' ? String(l[1]).replace(/,(?=\S)/g, ' / ') : l[1]).replace(/undefined/g, '').replace(/ๆ ๆ/g, 'ๆ'); return t.length < 4 || /\[ต้องเช็ก\]/.test(t) ? null : [k, t]; };
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const rows = [], bodies = [], toc = {}, ok = x => x && x !== 'undefined' ? clean(x) : '';
for (const [s, repo, dir] of SITES) {
  const root = join(SRC, repo, dir); if (!existsSync(root)) { console.log('ไม่มี', repo); continue; }
  const files = js(root).sort((a, b) => /list\.js$/.test(b) - /list\.js$/.test(a)), th = run(files, false), en = /sx|sab/.test(s) ? run(files, true) : null, enT = {}, was = rows.length;
  if (en) for (const p of en.parts) for (const c of p.chapters) { enT[c.id] = c.title; for (const x of c.sections || []) enT[c.id + '-' + x[0]] = x[1]; }
  toc[s] = th.parts.map(p => ({ g: ok(p.part || p.name), c: p.chapters.map(c => [c.id, ok(c.no), ok(c.title || c.cc), c.sections || c.groups ? 1 : 0, ok(c.th), c.x || 0, ok(enT[c.id])]) }));
  for (const p of th.parts) for (const c of p.chapters) {
    const T = (th.ch[c.id] || {}).topics || th.ch[c.id]; if (!T) continue; const secs = c.sections ? c.sections.map(x => [x[0], x[1], '']) : (c.groups || []).flatMap(g => g.s.map(x => [x[0], x[1], g.t])), N = Object.fromEntries(secs.map(x => [x[0], [ok(x[1]), ok(x[2])]]));
    for (const k in T) { const L = T[k] && T[k].text; if (!Array.isArray(L)) continue; const B = L.map(line).filter(Boolean); if (!B.length) continue; const n = N[k] || ['', '']; rows.push([s, c.id, k, n[0], n[1], ok(enT[c.id + '-' + k]), B.map(l => l[1]).join(' ').slice(0, 90)]); bodies.push(B); }
  }
  console.log(repo, rows.length - was, 'หัวข้อ'); if (rows.length - was < 100) throw new Error(repo + ' อ่านได้น้อยผิดปกติ ไม่เขียนทับของเดิม');
}
const rb = join(SRC, 'Rubik/index.html');
if (existsSync(rb)) { const m = /<script id="course" type="application\/json">([\s\S]*?)<\/script>/.exec(readFileSync(rb, 'utf8')); if (m) { const C = JSON.parse(m[1]).th, N = { kata: 'ท่าพื้นฐาน' }; let n = 0; for (const k in C) { if (!Array.isArray(C[k])) continue; const L = C[k].filter(x => x && x.s).map(x => ['b', clean(x.s.replace(/\|/g, ' ')).replace(/นะคะ|ค่ะ/g, '').trim()]); if (!L.length) continue; n++; rows.push(['rubik', 'course', k, N[k] || L[0][1].slice(0, 50), 'รูบิค', '', L.map(l => l[1]).join(' ').slice(0, 90)]); bodies.push(L); } console.log('Rubik', n, 'บท'); } }
const cut = [0]; let size = 0, from = 0; const put = to => { writeFileSync(OUT + (cut.length - 1) + '.json', JSON.stringify(bodies.slice(from, to))); from = to; size = 0; }; // แบ่งไฟล์ละราว 150 KB หน้าเว็บโหลดเฉพาะส่วนที่ใช้
bodies.forEach((b, i) => { size += JSON.stringify(b).length; if (size > 60000 && i + 1 < bodies.length && rows[i][1] !== rows[i + 1][1]) { put(i + 1); cut.push(i + 1); } }); put(bodies.length);
writeFileSync(OUT + 'index.json', JSON.stringify({ built: new Date().toISOString(), home: HOME, toc, cut, rows })); console.log('รวม', rows.length, 'หัวข้อ', cut.length, 'ไฟล์');
