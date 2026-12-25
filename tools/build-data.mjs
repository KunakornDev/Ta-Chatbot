// เตรียมข้อมูลไว้ให้บอทตอบได้แม้ค้นสดไม่ได้ รันบน GitHub Actions
//   node tools/build-data.mjs know   บทนำจาก Wikipedia ไทย (เรื่องที่คนเปิดอ่านเยอะ + เรื่องพื้นฐาน + กายวิภาคและโรค)
//   node tools/build-data.mjs news   หัวข้อข่าวล่าสุดจาก Google News
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const UA = 'TaChatbot/1.0 (https://github.com/KunakornDev/Ta-Chatbot)', OUT = new URL('../data/', import.meta.url), PER = 100, MAX = 16000, KNOW_VERSION = 2;
const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function get(u, as = 'json') {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } });
      if (r.status === 404) return null;
      if (r.ok) { const x = as === 'json' ? await r.json() : await r.text(); if (!x.error) return x; if (x.error.code !== 'maxlag') throw new Error(x.error.info); }
      else if (r.status !== 429 && r.status < 500) throw new Error('http ' + r.status + ' ' + u);
    } catch (e) { if (i >= 5) throw e; }
    if (i >= 6) throw new Error('ลองหลายรอบแล้วไม่ได้ ' + u);
    await sleep(1500 * 2 ** i);
  }
}
const api = (l, p) => 'https://' + l + '.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&maxlag=5&action=query&' + new URLSearchParams(p);
export async function* pages(l, p) { let c = {}; do { const r = await get(api(l, { ...p, ...c })); yield r.query || {}; c = r.continue; } while (c); }

const SKIP = /^(หน้าหลัก|พิเศษ:|วิกิพีเดีย:|แม่แบบ:|หมวดหมู่:|สถานีย่อย:|ไฟล์:|ผู้ใช้:|คุยกับ|Main_Page|Special:|-$)|^รายชื่อ|^\d+$|หนังโป๊|เพศสัมพันธ์|อวัยวะเพศ|ร่วมเพศ|สำเร็จความใคร่|^(หี|ควย|หำ|แตด|จู๋|เงี่ยน|เย็ด)$/, ADULT = /หนังผู้ใหญ่|ภาพยนตร์ลามก|ภาพยนตร์โป๊|เอวีไอดอล|นักแสดงเอวี/;
export async function popular(months = 12) { // หน้าไทยที่คนอ่านเยอะสุดของแต่ละเดือน
  const S = new Map(), d = new Date();
  for (let i = 1; i <= months; i++) {
    const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1)), r = await get('https://wikimedia.org/api/rest_v1/metrics/pageviews/top/th.wikipedia/all-access/' + x.getUTCFullYear() + '/' + String(x.getUTCMonth() + 1).padStart(2, '0') + '/all-days');
    for (const a of (r && r.items[0].articles) || []) { const t = a.article.replace(/_/g, ' '); if (!SKIP.test(a.article) && !SKIP.test(t)) S.set(t, (S.get(t) || 0) + a.views); }
  }
  return S;
}
export async function vital(level) { // เรื่องพื้นฐานที่ทุกภาษาควรมี แล้วเอาชื่อหน้าไทย
  const P = [], S = new Set();
  for (const pre of ['Vital articles/Level ' + level + '/'])
    for await (const q of pages('en', { list: 'allpages', apprefix: pre, apnamespace: 4, apfilterredir: 'nonredirects', aplimit: 500 })) for (const x of q.allpages || []) if (!/removed|archive|alerts|candidates|draft|nav bar|Level 5\/(People|Geography\/Cities)/i.test(x.title)) P.push(x.title);
  if (!P.length) console.log('เตือน: Wikipedia ย้ายหน้ารายการเรื่องพื้นฐาน ต้องแก้ชื่อใน vital()');
  for (const t of new Set(P)) for await (const q of pages('en', { titles: t, generator: 'links', gplnamespace: 0, gpllimit: 500, prop: 'langlinks', lllang: 'th', lllimit: 500 })) for (const x of q.pages || []) if (x.langlinks) S.add(x.langlinks[0].title);
  return S;
}
const CATS = ['แพทยศาสตร์', 'กายวิภาคศาสตร์', 'กายวิภาคศาสตร์ของมนุษย์', 'อวัยวะ', 'ระบบประสาท', 'ระบบสืบพันธุ์', 'โรค', 'โรคติดเชื้อ', 'มะเร็ง', 'อาการ', 'อาการและอาการแสดง', 'ศัลยศาสตร์', 'ศัลยกรรม', 'หัตถการทางการแพทย์', 'ยา', 'การปฐมพยาบาล', 'จิตวิทยา', 'เศรษฐศาสตร์', 'อาหารไทย', 'ขนมไทย', 'เทคโนโลยีสารสนเทศ', 'ปัญญาประดิษฐ์'];
export async function medical(depth = 2) { // หมวดแพทย์และเรื่องใกล้ตัว ไล่ลงไปสองชั้น
  const S = new Set(), seen = new Set(); let L = CATS;
  for (let d = 0; d <= depth && L.length; d++) { const next = []; for (const c of L) { if (seen.has(c)) continue; seen.add(c);
    for await (const q of pages('th', { list: 'categorymembers', cmtitle: 'หมวดหมู่:' + c, cmtype: 'page|subcat', cmlimit: 500 })) for (const x of q.categorymembers || []) if (x.ns === 14) { const n = x.title.replace(/^หมวดหมู่:/, ''); if (!/^(บุคคล|ผู้|แพทย์ชาว|ชาว|นัก|เชฟ|บทความ|โครง|ภาพ|แม่แบบ|เสียชีวิต|องค์การ|บริษัท|คณะ|ผลงาน|โรงเรียน|โรงพยาบาล)|แพทย์$|ในสัตว์|ของพืช|ทางเพศ/.test(n)) next.push(n); } else if (x.ns === 0) S.add(x.title); }
    L = next; }
  return S;
}
const cut = s => { s = s.replace(/\s*\n+\s*/g, '\n').trim(); if (s.length <= 520) return s; const c = s.slice(0, 520), i = Math.max(c.lastIndexOf(' '), c.lastIndexOf('\n')); return i > 200 ? c.slice(0, i) : c; };
export async function intros(titles) { // ครั้งละ 20 เรื่อง พร้อมชื่ออังกฤษและชื่อเรียกอื่น
  const M = new Map();
  for (const q of await collect(titles)) for (const p of q.pages || []) { if (p.missing || p.ns) continue; const m = M.get(p.pageid) || { t: p.title, a: [] }; if (p.extract) m.x = p.extract; if (p.pageprops) { m.q = p.pageprops.wikibase_item; if ('disambiguation' in p.pageprops) m.bad = 1; } if (p.langlinks) m.e = p.langlinks[0].title; if (p.redirects) m.a.push(...p.redirects.map(r => r.title)); M.set(p.pageid, m); }
  return [...M.values()].filter(m => m.x && !m.bad && m.x.length > 40 && !SKIP.test(m.t) && !ADULT.test(m.x)).map(m => ({ ...m, x: cut(m.x) }));
}
async function collect(titles) { const out = []; for await (const q of pages('th', { titles: titles.join('|'), redirects: 1, prop: 'extracts|pageprops|redirects|langlinks', exintro: 1, explaintext: 1, exlimit: 20, ppprop: 'wikibase_item|disambiguation', rdlimit: 500, rdprop: 'title', rdnamespace: 0, lllang: 'en', lllimit: 50 })) out.push(q); return out; }
const line = s => String(s || '').replace(/[\t\n|]+/g, ' ').trim();
export function pack(L) { // ดัชนีหนึ่งไฟล์ เนื้อหาแบ่งไฟล์ละ 100 เรื่อง หน้าเว็บโหลดเฉพาะส่วนที่ใช้
  const files = { 'index.txt': L.map(m => [line(m.t), line(m.e), [...new Set(m.a.map(line))].filter(a => a && a !== m.t).slice(0, 12).join('|')].join('\t')).join('\n') };
  for (let i = 0; i < L.length; i += PER) files[i / PER + '.json'] = JSON.stringify(L.slice(i, i + PER).map(m => [m.q || '', m.x]));
  files['meta.json'] = JSON.stringify({ v: KNOW_VERSION, built: new Date().toISOString(), n: L.length, per: PER, source: 'Wikipedia ภาษาไทย CC BY-SA 4.0' }); return files;
}
async function know() {
  const pop = await popular(); console.log('คนอ่านเยอะ', pop.size); const v4 = await vital(4); console.log('พื้นฐาน', v4.size); const near = await medical(1); console.log('แพทย์และใกล้ตัว', near.size); const v5 = await vital(5); console.log('พื้นฐานเพิ่ม', v5.size);
  const T = [...new Set([...[...pop].sort((a, b) => b[1] - a[1]).map(x => x[0]), ...v4, ...near, ...v5])].filter(t => !SKIP.test(t)).slice(0, MAX * 1.15), L = [], seen = new Set();
  for (let i = 0; i < T.length && L.length < MAX; i += 20) { for (const m of await intros(T.slice(i, i + 20))) if (!seen.has(m.t)) { seen.add(m.t); L.push(m); } if (i % 1000 === 0) console.log(i + '/' + T.length, L.length); }
  if (L.length < 1500) throw new Error('ได้มาแค่ ' + L.length + ' เรื่อง น้อยผิดปกติ ไม่เขียนทับของเดิม');
  const dir = new URL('know/', OUT); await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true }); for (const [f, s] of Object.entries(pack(L))) await writeFile(new URL(f, dir), s); console.log('เสร็จ', L.length, 'เรื่อง');
}
const un = s => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').trim();
export function rss(x) { return [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, b]) => { const g = t => un((new RegExp('<' + t + '[^>]*>([\\s\\S]*?)</' + t + '>').exec(b) || [, ''])[1]), s = g('source'), t = g('title'); return { t: s && t.endsWith(' - ' + s) ? t.slice(0, -s.length - 3) : t, s, u: g('link'), d: Date.parse(g('pubDate')) || 0 }; }).filter(i => i.t && /^https:/.test(i.u)); }
async function news() {
  const Q = 'hl=th&gl=TH&ceid=TH:th', S = new Map(); let ok = 0;
  for (const p of ['', ...['NATION', 'WORLD', 'BUSINESS', 'TECHNOLOGY', 'ENTERTAINMENT', 'SPORTS', 'SCIENCE', 'HEALTH'].map(t => '/headlines/section/topic/' + t)]) { try { for (const i of rss(await get('https://news.google.com/rss' + p + '?' + Q, 'text'))) if (!S.has(i.t) && !/facebook|youtube|tiktok|blockdit|pantip/i.test(i.s)) S.set(i.t, i); ok++; } catch (e) { console.log('ข้าม', p, e.message); } await sleep(800); }
  if (!ok || !S.size) throw new Error('ดึงข่าวไม่ได้เลย'); await mkdir(OUT, { recursive: true }); await writeFile(new URL('news.json', OUT), JSON.stringify([...S.values()].sort((a, b) => b.d - a.d).slice(0, 700))); console.log('ข่าว', S.size);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await ({ know, news }[process.argv[2]] || (() => { throw new Error('ใช้ know หรือ news'); }))();
