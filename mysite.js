/* ตอบเรื่องเว็บของต้า (หน้าที่ของแต่ละเว็บ สารบัญ และเนื้อหาในบทเรียน) จาก guide.js กับ data/site/
   บทเรียนเป็นข้อความที่ต้าเขียนไว้เอง จึงใช้ตอบเรื่องแพทย์ก่อนแหล่งอื่น */
(function (root) {
'use strict';
const G = root.Guide, DIR = 'data/site/', HOME = G.HOME, NAME = { meq: 'Pocket MEQ', osce: 'Pocket OSCE', sx: 'Pocket Surgery', sab: 'Pocket Sabiston', rubik: 'Rubik 3×3' }, PATH = { meq: 'PocketMEQ/', osce: 'PocketOSCE/', sx: 'PocketSx/', sab: 'PocketSabiston/', rubik: 'Rubik/' };
/* คำไทยหรือตัวย่อ = คำที่ใช้ในบทเรียน */
const ALIAS = `ไส้ติ่ง=appendicitis appendix
ตับอ่อน=pancreatitis pancreas
ถุงน้ำดี=cholecystitis biliary
ท่อน้ำดี=cholangitis biliary
นิ่วในไต|นิ่วไต|นิ่วทางเดินปัสสาวะ|นิ่วในท่อไต=urolithiasis ureteric calculi
ริดสีดวง=ริดสีดวง hemorrhoid
แผลปริทวาร|แผลที่ก้น=anal fissure
ไส้เลื่อน=hernia
สะดือจุ่น=umbilical hernia
ลำไส้อุดตัน=intestinal obstruction
ลำไส้กลืนกัน=intussusception
กระเพาะทะลุ|แผลทะลุ=perforat peptic
แผลในกระเพาะ|โรคกระเพาะ|กระเพาะอักเสบ=peptic ulcer dyspepsia gastritis
กรดไหลย้อน=gerd
มะเร็งลำไส้=colorectal cancer
มะเร็งเต้านม|ก้อนที่เต้านม|ก้อนเต้านม=breast ca
มะเร็งปากมดลูก=cervix ca
มะเร็งเยื่อบุโพรงมดลูก=endometrium ca
มะเร็งปอด=lung cancer
มะเร็งตับ=hepatocellular carcinoma
มะเร็งกระเพาะปัสสาวะ=bladder ca
มะเร็งเม็ดเลือดขาว|ลูคีเมีย|aml=leukemia
มะเร็งต่อมน้ำเหลือง=lymphoma
ก้อนไทรอยด์=thyroid nodule
ไทรอยด์เป็นพิษ|ไทรอยด์=thyrotoxicosis thyroid hyperthyroidism
ไฟไหม้|น้ำร้อนลวก|แผลไหม้=burn thermal
เนื้อเน่า|แบคทีเรียกินเนื้อ=necrotizing fasciitis
สมองกระทบ|บาดเจ็บที่สมอง|เลือดออกในสมอง=traumatic brain injury
หลอดเลือดสมอง|อัมพาต|อัมพฤกษ์|สโตรก=stroke
ปวดหัวไมเกรน|ไมเกรน=migraine
บ้านหมุน|เวียนหัว|น้ำในหูไม่เท่ากัน=bppv vertigo
เยื่อหุ้มสมองอักเสบ|หูดับ=meningitis
วัณโรค|tb=tuberculosis
ปอดบวม|ปอดอักเสบ=pneumonia
ถุงลมโป่งพอง=copd
หอบหืด|หืด=asthma
ปอดรั่ว|ลมรั่วในปอด=pneumothorax
ลิ่มเลือดอุดปอด|ลิ่มเลือดอุดตันในปอด=pe dvt
กล้ามเนื้อหัวใจตาย|หัวใจขาดเลือด|หัวใจวายเฉียบพลัน|mi=stemi acs
หัวใจล้มเหลว|หัวใจวาย|chf=heart failure
หัวใจเต้นผิดจังหวะ|หัวใจสั่นพลิ้ว|af=atrial fibrillation
เยื่อบุหัวใจอักเสบ=infective endocarditis
เบาหวาน|dm=dm diabetes
ความดันสูง|ความดันโลหิตสูง=ht hypertension
เลือดเป็นกรด=dka
โคม่าเบาหวาน=hhs dka
น้ำตาลต่ำ=hypoglycemia
ไขมันสูง|ไขมันในเลือดสูง=dyslipidemia
โรคอ้วน|ลดความอ้วน=obesity bariatric
ไตวาย|aki=acute kidney injury
กรวยไตอักเสบ=pyelonephritis
ทางเดินปัสสาวะอักเสบ|กระเพาะปัสสาวะอักเสบ=uti
ไตอักเสบ=nephritis
ตับแข็ง=cirrhosis
ไวรัสตับอักเสบเอ|ตับอักเสบเอ=hepatitis a
ไวรัสตับอักเสบบี|ตับอักเสบบี=hepatitis b
ตับอักเสบ=hepatitis
ถ่ายดำ|เลือดออกทางเดินอาหารส่วนบน|อาเจียนเป็นเลือด|ugib=upper gi bleeding melena
ถ่ายเป็นเลือด|lgib=lower gi bleeding hematochezia
แพ้รุนแรง|แพ้เฉียบพลัน=anaphylaxis
งูกัด|พิษงู=snake bite
จมน้ำ=drowning
พาราเกินขนาด|พาราเซตามอลเกินขนาด=paracetamol overdose
ยาฆ่าแมลง|ออร์กาโน=organophosphate
โซเดียมต่ำ=hyponatremia
โพแทสเซียมสูง|โพแทสเซียม=hyperkalemia
แคลเซียมสูง=hypercalcemia
เก๊าต์|เกาต์|เก๊า=gout
หิด=scabies
แพ้ภูมิตัวเอง|พุ่มพวง|ลูปัส=sle lupus
เกล็ดเลือดต่ำ=itp
เลือดจาง|โลหิตจาง|ซีด=anemia ida
ธาลัสซีเมีย=thalassemia
ฮีโมฟีเลีย=hemophilia
ไข้เลือดออก=dengue
ไข้หวัดใหญ่=influenza
เอดส์|เอชไอวี=hiv
ท้องนอกมดลูก|ตั้งครรภ์นอกมดลูก=ectopic pregnancy
ครรภ์เป็นพิษ=preeclampsia
คลอดก่อนกำหนด=preterm labor
น้ำเดินก่อนกำหนด=pprom
ตกเลือดหลังคลอด|pph=ตกเลือดหลังคลอด
เบาหวานขณะตั้งครรภ์|เบาหวานตอนท้อง=gdm
แท้งติดเชื้อ=septic abortion
ยุติการตั้งครรภ์|ทำแท้ง=กฎหมายยุติการตั้งครรภ์
ถุงน้ำรังไข่หลายใบ|ถุงน้ำในรังไข่=pcos
ช็อกโกแลตซีสต์|เยื่อบุโพรงมดลูกเจริญผิดที่=endometriosis
มีบุตรยาก=มีบุตรยาก
อุ้งเชิงกรานอักเสบ=pid
หนองใน=gonorrhea
ซิฟิลิส=syphilis
หูดหงอนไก่=condyloma
เริม=genital herpes
ปัสสาวะเล็ด|กลั้นปัสสาวะไม่อยู่=urinary incontinence
ยาคุมฉุกเฉิน=emergency contraception
คุมกำเนิด|ยาคุม=คุมกำเนิด contraception
ฝากครรภ์|anc=anc
ตกขาว=leukorrhea candidiasis vaginosis
ปวดประจำเดือน|ปวดท้องเมนส์=dysmenorrhea
เลือดออกผิดปกติทางช่องคลอด|ประจำเดือนมาผิดปกติ=abnormal uterine bleeding
ชักจากไข้|ไข้ชัก=febrile seizure
หูน้ำหนวก|หูชั้นกลางอักเสบ=aom
หัด|อีสุกอีใส=measles varicella
มือเท้าปาก=hfmd hand foot mouth
ท้องเสีย|ท้องร่วง|ถ่ายเหลว=gastroenteritis dehydration diarrhea
ตัวเหลืองในทารก|ทารกตัวเหลือง|เด็กตัวเหลือง=neonatal jaundice
ท้องผูก=constipation
นมแม่=นมแม่ breast feeding
วัคซีน=vaccine vaccination epi
ทารุณกรรมเด็ก=child abuse
ปวดหลัง|หมอนรองกระดูก=hnp ปวดหลัง back herniated
กระดูกพรุน=osteoporosis
กระดูกหักแบบเปิด|กระดูกโผล่=open fracture
ข้อมือหัก=colles
สะโพกหัก|กระดูกต้นขาหัก=hip femoral
เชิงกรานหัก=pelvic fracture
แขนหัก|ต้นแขนหัก=humeral
ข้อเข่าเสื่อม|เข่าเสื่อม=oa knee osteoarthritis
ข้อติดเชื้อ=septic arthritis
ข้อเท้าพลิก|ข้อเท้าแพลง=ankle sprain
ไหล่ติด=frozen shoulder
นิ้วล็อก|มือชา|พังผืดทับเส้นประสาท=carpal tunnel de quervain
รูมาตอยด์=rheumatoid
พาร์กินสัน=parkinson
ออฟฟิศซินโดรม=myofascial pain
นอนไม่หลับ=insomnia sleep
ต้อหิน=acute angle closure
เจ็บหน้าอก=chest pain stemi
ปวดท้อง=abdominal pain
แจ้งข่าวร้าย|บอกข่าวร้าย|bbn=spikes gather หลักการ
แผลติดเชื้อ|แผลผ่าตัดติดเชื้อ|ssi=surgical site infection
เตรียมผ่าตัด|ก่อนผ่าตัด=preoperative perioperative
ปลูกถ่ายหัวใจ|เปลี่ยนหัวใจ=heart transplantation
ปลูกถ่าย=transplant
ม้าม=spleen
หลอดอาหาร=esophagus
ต่อมหมวกไต=adrenal
ดมยา|ยาสลบ|ยาชา=anesthesia
อุบัติเหตุหลายระบบ|atls=multiple trauma atls
ส่องกล้อง=endoscopy laparoscopy
ตกค่าสถิติ|สถิติ|ebm=ebm สถิติ`.split('\n').map(l => { const [a, b] = l.split('='); return a.split('|').map(k => [k.replace(/\s+/g, ''), b.split(' ')]); }).flat().sort((a, b) => b[0].length - a[0].length);
const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
const US = s => String(s).toLowerCase().normalize('NFC').replace(/ae/g, 'e').replace(/oe/g, 'e').replace(/our\b/g, 'or').replace(/orrh?oe?a/g, 'orrhea').replace(/ise\b/g, 'ize').replace(/[’']/g, ''); // อังกฤษกับอเมริกันสะกดต่างกัน
const nk = s => US(s).replace(/[\s\-_.,"“”()/:]+/g, '');
/* ---------- คำถามอยากรู้ส่วนไหน ---------- */
const PART = [
  ['kind', /กี่(แบบ|ชนิด|ประเภท|ระยะ|ระดับ|เกรด|ขั้น)|แบ่งเป็น|(ชนิด|ประเภท|แบบ)(ไหน|อะไร)บ้าง/, /ชนิด|แบบ|ประเภท|ระยะ|type|classif|grad|stag|^(kind|brief)/i],
  ['adv', /คำแนะนำ|แนะนำ(คนไข้|ผู้ป่วย|ญาติ)|กลับบ้าน|กับดัก|ข้อควรระวัง|ป้องกัน|ดูแลตัวเอง|advice/i, /^adv|แนะนำ|กับดัก|GATHER|ป้องกัน|advice|prevent/i],
  ['mx', /รักษา|ให้ยา|ยาอะไร|ใช้ยา|ผ่าตัด|จัดการ|ให้(สาร)?น้ำ|ทำยังไง|ทำไง|แก้ยังไง|order|ขนาดยา|โดส|dose|treat|manage|\bmx\b|\brx\b/i, /^mx|รักษา|ผ่าตัด|order|ใบสั่งยา|ยาที่|treat|manage|repair|therapy/i],
  ['ix', /ส่งตรวจ|ตรวจ(อะไร|ยังไง|ไง|เจอ|พบ)|แล็บ|\blab|x-?ray|เอกซเรย์|\bct\b|\bmri\b|ultrasound|อัลตราซาวด์|ผลเลือด|แปลผล|อ่านผล|investigat|\bix\b/i, /^ix|ส่งตรวจ|แปลผล|อ่านผล|investigat|imaging|ภาพถ่าย/i],
  ['pe', /ตรวจร่างกาย|\bpe\b/i, /^(pe|hx|dx)$|ตรวจร่างกาย|exam/i],
  ['hx', /ซัก|ถามคนไข้|ถามอะไร|อาการ|เป็นยังไง|\bhx\b|symptom/i, /^(hx|dx)$|ซักประวัติ|อาการ|คำตอบ SP|present|symptom|sign/i],
  ['dx', /วินิจฉัย|แยกโรค|รู้ได้ยังไง|รู้ได้ไง|เกณฑ์|criteria|diagnos|\bd?dx\b|แบ่งระยะ|staging|ระยะ|ชนิด|ประเภท|กี่(แบบ|อย่าง|ชนิด|ประเภท)/i, /^dx|วินิจฉัย|เขียน Dx|Diagnosis|แยก|ระยะ|ชนิด|classif|grad|stag/i],
  ['cx', /แทรกซ้อน|complication|อันตราย/i, /แทรกซ้อน|complication/i],
  ['q', /สรุป|ทบทวน|จำอะไร|ต้องรู้|must know/i, /^q$|ทบทวน|สรุป|Must know|จำ/i],
  ['why', /คือ(อะไร|ไร)?|หมายถึง|เกิดจาก|สาเหตุ|ทำไม|เพราะ|กลไก|what is|cause/i, /^why|เข้าใจโรค|คืออะไร|เกิด|สาเหตุ|กลไก|patho|cause|บทนี้|ภาพรวม|overview|intro/i],
];
const partOf = q => (PART.find(p => p[1].test(q)) || [/คำนวณ|เท่าไ|กี่ ?(มก|มล|ซีซี|mg|ml|หน่วย|เม็ด)/i.test(q) ? 'mx' : ''])[0];
const DULL = new Set('ที่ ของ และ ใน เป็น คือ มี ได้ ว่า ให้ กับ จาก อะไร ไร ใคร ไหน ยังไง ไง อย่างไร ทำไม เมื่อ ไหร่ เท่าไร เท่าไหร่ กี่ บ้าง ไหม มั้ย หรือ การ ความ ผู้ แล้ว ละ ล่ะ อะ นะ ครับ คับ ค่ะ คะ หน่อย ต้อง ควร ทำ ถ้า คน โรค ภาวะ เรื่อง บท เว็บ ต้า สรุป อธิบาย บอก ขอ รู้ รักษา อาการ สาเหตุ วินิจฉัย ซัก ประวัติ ตรวจ ส่ง ยา ใช้ อัน ไป มา เลย ก็ จะ อยู่ ยัง เกิด หมาย ถึง the a an of in on is are was what who why how when where do does to and for by with it pocket meq osce sx surgery sabiston nl3 nl web'.split(' '));
/* ---------- โหลดดัชนี ---------- */
let D = null, P = null; const files = new Map();
const local = async u => { const B = root.TA_SITE; if (B) return u === 'index.json' ? B.index : B[u]; const r = await fetch(DIR + u); if (!r.ok) throw new Error('http ' + r.status); return r.json(); };
function load() { return P = P || local('index.json').then(d => {
  const T = {}; for (const s in d.toc) for (const g of d.toc[s]) for (const c of g.c) T[s + c[0]] = { s, id: c[0], no: c[1], t: c[2], open: c[3], th: c[4], x: c[5], en: c[6] || '', g: g.g };
  T.rubikcourse = { s: 'rubik', id: 'course', no: '', t: 'รูบิค', open: 1, th: '', x: 0, en: '', g: '' };
  d.R = d.rows.map((r, i) => { const c = T[r[0] + r[1]] || {}; return { i, s: r[0], c, k: r[2], n: r[3], g: r[4], e: r[5], h: US(' ' + c.t + ' ' + c.th + ' ' + c.en + ' '), hg: US(' ' + r[4] + ' '), hn: US(' ' + r[3] + ' ' + r[5] + ' '), hx: US(r[6]) }; }); d.T = T;
  d.names = new Set(); for (const r of d.R) for (const w of (r.h + r.hg).split(/[^a-z0-9ก-๙]+/)) if (w.length > 3 && !/^(และ|with|from|care|management|surgery|adult|pain|mass|acute|chronic|functional|primary|general|principles|surgical|patient|patients|ผู้ใหญ่|เด็ก|ในเด็ก|ออกครั้งเดียว|approach|open|site|sites|overview|advice|cancer|failure|heart|common|cold|muscle|strain|milk|formula|sleep|foot|hand|food|bite|first|positive|smear|storage|feeding|breast|knee|shoulder|back|head|neck|evolving|role|practice|training|quality|control|brief|health|safety|future|directions|education|optimizing|outcomes|infection|infections|enhanced|recovery|after|principle|considerations|response|bleeding)$/.test(w)) d.names.add(w);
  for (const k in T) for (const w of (T[k].t + ' ' + T[k].en).match(/\b[A-Z][A-Z0-9]{1,6}\b/g) || []) d.names.add(US(w));
  return D = d; }).catch(e => { P = null; return null; }); }
const body = async i => { let f = D.cut.findIndex(c => c > i); f = (f < 0 ? D.cut.length : f) - 1; if (!files.has(f)) files.set(f, local(f + '.json').catch(() => { files.delete(f); return []; })); return (await files.get(f))[i - D.cut[f]] || []; };
/* ---------- คำค้น ---------- */
function terms(q) { // [คำ, น้ำหนัก, มาจากชื่อโรคไหม]
  let n = nk(q); const T = [], add = (w, v, d) => { w = US(w); if (w && !T.some(t => t[0] === w)) T.push([w, v, d]); };
  for (const [k, E] of ALIAS) if (/^[a-z]+$/.test(k) ? new RegExp('(^|[^a-z])' + k + '($|[^a-z])', 'i').test(q) : n.includes(nk(k))) { E.forEach((e, i) => add(e, i ? .8 : 1.4, 1)); if (/[ก-๙]/.test(k)) { add(k, .7, 1); n = n.split(nk(k)).join(' '); } }
  for (const w of US(q).match(/[a-z][a-z0-9\-]{1,}/g) || []) if (!DULL.has(w)) add(w, 1.4, D && [...D.names].some(x => x === w || (w.length > 4 && x.startsWith(w.slice(0, 7)))) ? 1 : 0);
  if (SEG) for (const x of SEG.segment(n)) if (x.isWordLike && /[ก-๙]/.test(x.segment) && [...x.segment].length > 2 && !DULL.has(x.segment)) add(x.segment, .7, 0);
  for (const [re, W] of SYN) if (re.test(q)) W.forEach(w => add(w, .5, 0));
  return T;
}
const SYN = [[/ระดับ/, ['ระดับ', 'degree']], [/สารน้ำ|น้ำเกลือ|fluid/i, ['น้ำเกลือ', 'fluid', 'ringer', 'parkland']], [/คำนวณ|สูตร/, ['คำนวณ', 'สูตร', 'คูณ']], [/แบบ|ชนิด|ประเภท/, ['ชนิด', 'แบบ', 'type']], [/ห้ามกิน|กินอะไร|อาหาร/, ['อาหาร', 'งด', 'เลี่ยง', 'กิน']], [/กี่(วัน|เดือน|ปี|ชั่วโมง|สัปดาห์)|นานแค่ไหน|นานเท่าไ/, ['วัน', 'เดือน', 'สัปดาห์', 'ชั่วโมง']], [/ติดต่อ|ติดไหม|แพร่/, ['ติดต่อ', 'แพร่', 'สัมผัส']], [/อันตราย|ตาย|รุนแรง/, ['ตาย', 'อันตราย', 'รุนแรง']], [/หาย(ไหม|เอง|ขาด)/, ['หาย']]];
const has = (h, w) => /^[a-z]/.test(w) ? new RegExp('[^a-z]' + w.slice(0, w.length > 7 ? w.length - 2 : w.length).replace(/[^a-z0-9]/g, '.')).test(' ' + h) : h.includes(w);
const LIKE = { meq: 3, osce: 0, sx: 1.2, sab: .6, rubik: 0 }, SPQ = /osce|\bsp\b|เช็กลิสต์|กรรมการ|order|ใบสั่งยา/i;
function rank(q, only, chap) { // หาหัวข้อที่ตรงที่สุด: ชื่อโรคหนักสุด แล้วส่วนที่ถาม แล้วคำอื่นในคำถาม
  const T = terms(q), p = partOf(q), pr = p && PART.find(x => x[0] === p)[2], df = {}; let R = D.R.filter(r => (!only || r.s === only) && (!chap || (r.s === chap.s && r.c.id === chap.id && (!chap.g || r.g === chap.g))));
  for (const [w] of T) df[w] = R.reduce((a, r) => a + (has(r.h + r.hg + r.hn, w) ? 1 : 0), 0);
  const out = []; for (const r of R) { let s = 0, dis = 0; for (const [w, v, d] of T) { const idf = Math.log(1 + R.length / (1 + df[w])); if (has(r.hg, w)) { s += v * idf * 1.05; dis += v; } else if (has(r.h, w)) { s += v * idf; dis += v; } else if (d && has(r.hn, w)) { s += v * idf * .85; dis += v * .8; } }
    if (!chap && dis < .8) continue; if (/ที่ยังไม่เคยออก|ออกครั้งเดียว/.test(r.c.t)) s -= 1; const part = pr && (pr.test(r.k) || pr.test(r.n) || pr.test(r.e)) ? 1 : 0; let own = 0; for (const [w, v, d] of T) if (!d && has(r.hn, w)) own += v * 2; out.push({ r, dis, part, base: s + (SPQ.test(q) && r.s === 'osce' ? 5 : LIKE[r.s]) * 1.1, s: s + (SPQ.test(q) && r.s === 'osce' ? 5 : LIKE[r.s]) * 1.1 + part * 3 + own, own }); }
  return { L: out.sort((a, b) => b.s - a.s), T, p };
}
/* ---------- เลือกประโยคที่ตอบ ---------- */
const tidy = t => t.replace(/ ๆ/g, 'ๆ').replace(/\s+([,;:])/g, '$1').replace(/ครับ|ค่ะ/g, '').replace(/\s+/g, ' ').trim();
const LEAD = /^(ถ้า|แต่|ส่วน|เพราะ|แล้ว|จึง|ให้|คือ|เมื่อ|ต้อง|อย่า|ตรวจ|ยา|ผ่า|เช่น|พบ|มัก|หลัง|ก่อน|นอกจาก|ระหว่าง|สุดท้าย|อย่าง|ข้อ|ตัว|คน|ผู้|ใน|จาก|ดังนั้น|รวม|ทำ|ใช้|เริ่ม|เคส|บาง|ค่า|ห้าม|ไม่)/;
function trim(t, max) { t = tidy(t); if ([...t].length <= max) return t; const w = t.split(' '); let cur = '', best = ''; for (let i = 0; i < w.length; i++) { const nx = cur ? cur + ' ' + w[i] : w[i]; if ([...nx].length > max) break; cur = nx; if (w[i + 1] && LEAD.test(w[i + 1]) && !/(และ|หรือ|กับ|คือ|เช่น|ของ|ที่|ว่า|,|:|\d)$/.test(cur)) best = cur; } return ([...best].length > max * .45 ? best : cur).replace(/[ ,:]+(และ|หรือ|กับ|คือ|เช่น)?$/, ''); }
const WHAT = { kind: /ชนิด|แบบ|ระยะ|สอง|สาม|สี่|ห้า|direct|type|grade|\d /i, why: /คือ|เกิด|เพราะ|เชื้อ|อุด/, mx: /ให้|ผ่า|รักษา|ยา|mg|มิลลิกรัม|กรัม/, ix: /ส่ง|ตรวจ|CT|ultrasound|x-ray|CBC|ค่า/i, dx: /เกณฑ์|วินิจฉัย|ต้องมี|แยก|criteria/i, hx: /อาการ|ปวด|ไข้|เจ็บ|บวม|คลื่นไส้|อาเจียน|เหนื่อย|หอบ|ซีด|เลือดออก|ผื่น|ซึม|ชัก|มือเท้าเย็น|ใจสั่น|น้ำหนักลด|คัน|เวียน/, pe: /ตรวจ|กด|คลำ|ฟัง/, adv: /กลับ|ห้าม|ระวัง|แนะนำ|งด|อย่า/, cx: /แทรกซ้อน/ };
const CASE = /^(เริ่มจากเคส|ชาย|หญิง|ผู้หญิง|ผู้ชาย|เด็ก|ทารก|คนไข้|คุณยาย|คุณตา|แม่|คน)[^ ]*( [^ ]+)? ?(อายุ ?)?\d|^เริ่มจากเคส|โจทย์|ออกสอบ|ออกมาแล้ว|บทนี้/;
const AMT = /เท่าไ|กี่|ขนาด|โดส/;
function lineScore(row, l, i, T, p, sec) { const x = US(l[1]); let s = (i === 0 ? .8 : 0) - i * .12 + sec; for (const [w, v, d] of T) if (has(x, w)) s += d ? .5 : v * 2.2; if (p && WHAT[p]) s += Math.min(5, (l[1].match(new RegExp(WHAT[p].source, 'gi')) || []).length) * (p === 'hx' ? .55 : .4); if (AMT.test(lineScore.q || '')) s += /\d/.test(l[1]) ? .8 : -1.2; if (/^[hq]$/.test(l[0])) s -= 3; if (/^(โจทย์|V\/S|คำสั่ง|เคยออก|ถาม)\s*:/.test(l[1])) s -= 4; if (CASE.test(l[1].slice(0, 140))) s -= 2.6; if (l[1].length < 25) s -= 1; return s; }
const linesOf = async row => (await body(row.i)).map((l, i) => ({ i, k: l[0], t: l[1] })).filter(l => !/[xt]/.test(l.k));
async function best(L, T, p, skip) { // เทียบทุกประโยคของบทที่ตรงที่สุด ไม่ใช่แค่หัวข้อแรก
  lineScore.q = best.q; const top = L[0], C = L.filter(o => o.base > top.base - (o.part ? 5 : 1.6) && (o.r.c === top.r.c || o.r.s !== top.r.s)).slice(0, 60); let b = null;
  for (const o of C) { const B = await linesOf(o.r); B.forEach((l, i) => { if (skip.has(o.r.i + ':' + l.i)) return; const v = lineScore(o.r, [l.k, l.t], i, T, p, o.part * 3 + Math.min(4, o.own) + (!p && /^why|เข้าใจโรค|คืออะไร/.test(o.r.k + ' ' + o.r.n) ? 1.4 : 0) - (p !== 'q' && /^q$|ทบทวน/.test(o.r.k + o.r.n) ? 1.2 : 0)) + Math.max(-3, (o.base - top.base) * .6); if (!b || v > b.v) b = { v, row: o.r, i, B }; }); }
  return b;
}
function say(row, B, i, max, skip) { const out = [B[i]]; let n = [...B[i].t].length; if (row.s === 'osce' || n < 90) for (const o of B.slice(i + 1)) { if (/[hq]/.test(o.k) || skip.has(row.i + ':' + o.i) || n + [...o.t].length > max) break; out.push(o); n += [...o.t].length; if (n > max * .7) break; } out.forEach(o => skip.add(row.i + ':' + o.i)); return trim(out.map(o => tidy(o.t)).join(' '), max); }
async function next(row, max, skip) { const B = await linesOf(row), i = B.findIndex(l => !skip.has(row.i + ':' + l.i) && !/[hq]/.test(l.k) && l.t.length > 24 && !CASE.test(l.t.slice(0, 140))); return i < 0 ? null : say(row, B, i, max, skip); }
const url = (s, c, k) => HOME + PATH[s] + (s === 'rubik' || !c ? '' : '#' + c + (k ? '-' + k : '')), src = r => ({ t: NAME[r.s] + (r.s === 'rubik' ? '' : ' เรื่อง ' + (r.g && r.s === 'osce' ? r.g : r.c.t)), u: url(r.s, r.c.id, r.k) });
/* ---------- จำว่าคุยเรื่องไหนอยู่ ---------- */
let S = null; // { site, row, chap, T, p, skip }
const siteOf = q => { const hit = ['osce', 'meq', 'sab', 'sx', 'reef', 'rubik', 'talab'].filter(k => G.SITES[k].re.test(q)); return hit; };
const LINK = /ลิ้?งก?ค?์|\blink\b|\burl\b|เข้า(ยังไง|ไง|ตรงไหน|ที่ไหน|เว็บ)|เปิด(ยังไง|ไง|ตรงไหน|ที่ไหน)|ขอเว็บ|อยู่(ไหน|ตรงไหน)/i, WEBW = /เว็บ|เวป|เวบ|web|แอป|pocket/i;
const LIST = /(บท|โรค|เรื่อง|หัวข้อ|อาการ|เนื้อหา|วอร์ด|หมวด|วิชา|เคส).{0,8}(อะไร|ไร|ไหน|บ้าง|กี่)|(กี่|ทั้งหมด).{0,4}(บท|โรค|เรื่อง|หัวข้อ|อาการ|หมวด|วอร์ด)|สารบัญ|เปิด(แล้ว)?(บทไหน|กี่บท|ถึงบท)/;
const WARD = [[/ob|gyn|สูติ|นรีเวช/i, /OB/], [/surg|ศัลย์|sx/i, /Surgery/], [/med|อายุรกรรม|อายุรศาสตร์/i, /Medicine/], [/ped|เด็ก|กุมาร/i, /Pediatrics/], [/ortho|ออร์โธ|กระดูก/i, /Orthopedics/], [/ebm|สถิติ|วิจัย/i, /EBM/], [/bad news|ข่าวร้าย|bbn/i, /Breaking/], [/well baby|wbc|สุขภาพเด็กดี/i, /Well baby/]];
const join = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' แล้วก็ ' + L[L.length - 1] : L[0] || '';
const done = (text, s, link, x = {}) => { S = { ...(S || {}), site: s, ...x }; return { text, src: [{ t: G.SITES[s].name, u: link || G.SITES[s].url }], site: true }; };
function listing(q, s) {
  const toc = D && D.toc[s]; if (!toc) return null; const no = /บท(?:ที่)?\s*(\d+(?:\.\d+)?|a\b)/i.exec(q);
  if (no) { const C = toc.flatMap(g => g.c.map(c => [c, g])), hit = C.find(([c]) => c[1] === no[1]) || C.find(([c]) => { const m = /^(\d+)\s*[–-]\s*(\d+)/.exec(c[1]); return m && +no[1] >= +m[1] && +no[1] <= +m[2]; }); if (hit) { const [c, g] = hit; return done('บท ' + c[1] + ' คือ ' + c[2] + (c[3] ? '' : ' แต่ยังไม่เปิด') + (s === 'meq' ? ' อยู่ในวอร์ด ' + g.g : ''), s, c[3] ? url(s, c[0]) : undefined, c[3] ? { chap: { s, id: c[0] } } : {}); } return done('ไม่มีบทนั้นอะ', s); }
  if (!LIST.test(q) && !/มีอะไรบ้าง|มีไรบ้าง/.test(q)) return null;
  const w = WARD.filter(x => x[0].test(q.replace(G.SITES[s].re, ''))).map(x => x[1]), g = w.length && toc.filter(g => w.some(r => r.test(g.g)));
  if (g && g.length) { const C = g.flatMap(g => g.c.filter(c => c[3])); const N = C.map(c => (s === 'osce' && c[4] ? c[4] : c[2])); return done(g[0].g + ' มี ' + C.length + ' ' + (s === 'osce' ? 'อาการ' : 'บท') + ' คือ ' + (N.length > 14 ? N.slice(0, 14).join(', ') + ' แล้วก็อีก ' + (N.length - 14) + ' เรื่อง' : join(N)), s, null, { ward: g[0].g }); }
  if (s === 'meq' && /ออกบ่อย|บ่อยสุด|เน้น/.test(q)) return freq(q, s);
  const open = toc.map(g => [g.g, g.c.filter(c => c[3]).length]).filter(x => x[1]);
  if (s === 'sab') return done('ตอนนี้เปิดแล้วบท ' + toc.flatMap(g => g.c.filter(c => c[3]).map(c => c[1])).join(', ').replace(/19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30/, '19 ถึง 30').replace(/1[-–]18/, '1 ถึง 18 (รวมเป็นบทเดียว)') + ' ที่เหลือทยอยทำอยู่', s);
  return done('มี ' + open.reduce((a, x) => a + x[1], 0) + ' ' + (s === 'osce' ? 'อาการ' : 'บท') + ' แบ่งเป็น ' + join(open.map(x => x[0] + ' ' + x[1])), s);
}
function freq(q, s) { const C = D.toc.meq.flatMap(g => g.c.map(c => [c, g.g])).filter(x => x[0][5] > 0 && (x[1] !== 'EBM' || /ebm/i.test(q))), w = WARD.filter(x => x[0].test(q.replace(/meq/i, ''))).map(x => x[1]), L = C.filter(x => !w.length || w.some(r => r.test(x[1]))).sort((a, b) => b[0][5] - a[0][5]).slice(0, 6); return done('ที่ออกบ่อยสุดคือ ' + join(L.map(([c]) => c[2] + ' (' + c[5] + ' ครั้ง)')), 'meq'); }
/* ---------- คำถามนี้เกี่ยวกับเว็บหรือบทเรียนไหม (ให้ engine ใช้ตัดสินใจ) ---------- */
const PERSONAL = /(เรา|ผม|ฉัน|กู|หนู|แม่|พ่อ|ลูก|แฟน|เพื่อน|ยาย|ตา|น้อง|พี่)(?!แพทย์).{0,14}(เป็น|ปวด|เจ็บ|ไข้|กิน|ปรึกษา|ควร|ต้อง)/;
function hit(raw, inSite) {
  const q = String(raw), s = siteOf(q); if (s.some(k => k !== 'rubik' && k !== 'reef')) return 'guide'; if (s.length && (WEBW.test(q) || G.SITES[s[0]].items.some(i => i[0].test(q)) || /คือ|เล่น|แก้|สอน|ทำ/.test(q))) return 'guide';
  if (/^(ช่วย)?(แนะนำ|มี).{0,8}เว็บ.{0,16}(สอบ|เรียน|หมอ|แพทย์|ศัลย์)|เว็บ(อ่าน|เรียน|ติว|สอบ)|(อ่าน|เตรียม|ติว).{0,8}(nl ?3|ใบประกอบ|สอบหมอ)/i.test(q)) return 'guide';
  if (/หุ่น.{0,14}(เว็บ|ชุด|แกล้ง|มิติ|เปลี่ยน)|เว็บ.{0,14}หุ่น|บนโต๊ะ.{0,8}(อะไร|ไร|บ้าง)/.test(q)) return 'guide';
  if (inSite && S && S.site && [...q].length < 60 && (G.FUNC.test(q) || LINK.test(q) || LIST.test(q) || G.SITES[S.site].items.some(i => i[0].test(q)) || /ฟรี|ไทย|อังกฤษ|เสียง|pdf|ใครทำ/i.test(q))) return 'guide?';
  if (!D) return ''; const T = terms(q).filter(t => t[2]); if (T.length) return PERSONAL.test(q) ? '' : 'lesson';
  return inSite && S && S.row && [...q].length < 46 && (partOf(q) || /เท่าไ|กี่|ยังไง|อะไร|ทำไม|ไหม|มั้ย|ไหน|เมื่อไ/.test(q)) ? 'lesson?' : '';
}
async function guide(q) {
  await load(); const all = siteOf(q); let s = all[0];
  if (all.length > 1 && all[1] === 'talab') { } else if (all.length > 1 && /ต่าง|กับ|หรือ|เลือก/.test(q)) { S = { site: s }; return { text: all.slice(0, 2).map(k => G.SITES[k].about.split(' พร้อม')[0]).join('\n'), src: all.slice(0, 2).map(k => ({ t: G.SITES[k].name, u: G.SITES[k].url })), site: true }; }
  if (!s && /nl ?3|ใบประกอบ/i.test(q)) return done('สอบ NL3 ใช้ Pocket MEQ กับ Pocket OSCE เลย MEQ มี 126 บท 6 วอร์ด ส่วน OSCE แยกตามอาการ 62 เรื่อง ทั้งสองอันมีเสียงอ่านกับข้อสอบให้ลองทำ', 'meq');
  if (!s && /ศัลย์/.test(q)) return done('ศัลย์ใช้ Pocket Surgery ก่อน ครบทุกบทแล้ว ถ้าอยากลงลึกค่อยไป Pocket Sabiston', 'sx');
  if (!s && /เรียน|สอบ|หมอ|แพทย์|ติว/.test(q) && !(S && S.site)) return done('อ่านสอบ NL3 ใช้ Pocket MEQ กับ Pocket OSCE ส่วนศัลย์ใช้ Pocket Surgery เข้าได้จากหน้า TALAB หมดเลย', 'talab');
  if (!s) s = (S && S.site) || 'talab'; const g = G.SITES[s], r = q.replace(new RegExp(g.re.source, 'ig'), ' ');
  if (NAME[s] && s !== 'rubik' && D) { // ถามถึงเนื้อหาในเว็บนั้น
    const T = terms(r).filter(t => t[2]), l = listing(q, s); if (T.length) { const a = await lesson(r, s); if (a) return a; if (!l) return done('ใน ' + g.name + ' ยังไม่มีเรื่องนี้อะ', s); } if (l) return l; if (/ออก(บ่อย|สอบ)/.test(q) && s === 'meq' && /อะไร|ไหน|บ้าง/.test(q)) return freq(q, s); }
  if (LINK.test(q) && !/อยู่(ไหน|ตรงไหน)/.test(q.replace(LINK, m => /อยู่/.test(m) && g.items.some(i => i[0].test(r)) ? m : ''))) return done('เข้าได้จากลิงก์ข้างล่างเลย' + (s === 'talab' ? '' : ' หรือเข้าจากหน้า TALAB ก็ได้'), s);
  if (s === 'rubik' && D && /ทำ|หมุน|แก้|ขั้นที่|ขั้นตอน|สูตร|ยังไง/.test(r) && !g.items.slice(0, 1).some(i => i[0].test(r))) { const x = await cube(r); if (x) return x; }
  for (const [re, a, u] of g.items) if (re.test(r)) return done(a, s, u);
  if (s !== 'talab') for (const [re, a, u] of G.SITES.talab.items) if (/ใครทำ/.test(q) && re.test(r)) return done(a, 'talab', u);
  if (all.length || /คือ|เกี่ยวกับ|ทำอะไร|มีไว้|อะไร/.test(q)) return done(g.about, s);
  return null;
}
async function cube(q) { // บทเรียนรูบิค: เทียบคำในคำถามกับคำบรรยาย
  const T = terms(q).filter(t => !/รูบิค|ทำ|หมุน|แก้|ยังไง/.test(t[0])); if (!T.length) return null; let b = null; for (const r of D.R.filter(r => r.s === 'rubik')) { const B = await linesOf(r); B.forEach((l, i) => { const k = T.filter(t => has(US(l.t), t[0])).length / T.length + (T.filter(t => has(r.hn, t[0])).length / T.length) * 1.5 - i * .02; if (!b || k > b.k) b = { k, r, i, B }; }); }
  if (!b || b.k < .8) return null; const skip = new Set(), t = b.B.slice(b.i, b.i + 5).map(l => l.t).join(' '); b.B.slice(b.i, b.i + 5).forEach(l => skip.add(b.r.i + ':' + l.i)); S = { site: 'rubik', row: b.r, T, p: '', skip }; return { text: trim(t.replace(/^ขั้นที่ \d+ /, ''), 300), src: [src(b.r)], site: true, lesson: true };
}
async function lesson(q, only) {
  if (!await load()) return null; const fresh = terms(q).some(t => t[2]), chap = !fresh && S && S.row ? { s: S.row.s, id: S.row.c.id, g: S.row.g } : null; if (!fresh && !chap) return null;
  const { L, T, p } = rank(q, only, chap); if (!L.length) return null;
  if (/มี.{0,30}(ไหม|มั้ย|ปะ|ป่าว|เปล่า)|อยู่(บท|เว็บ)ไหน|(อ่าน|หา|เรียน|ดู).{0,20}(ได้ที่ไหน|ที่ไหน|เว็บไหน|บทไหน)|ออก(สอบ)?(กี่|บ่อย)/.test(q)) { // มีเรื่องนี้ไหม อยู่ตรงไหน ออกกี่ครั้ง
    const seen = new Set(), top = L.filter(o => o.dis >= L[0].dis * .6 && o.s > L[0].s * .45 && !seen.has(o.r.s) && seen.add(o.r.s)).slice(0, 3), m = top.find(o => o.r.s === 'meq'); S = { site: top[0].r.s, row: top[0].r, T, p, skip: new Set() };
    if (/ออก/.test(q)) return { text: m && m.r.c.x ? m.r.c.t + ' ใน MEQ เคยออกสอบ ' + m.r.c.x + ' ครั้ง' : 'ในเว็บไม่ได้จดไว้ว่าเคยออกกี่ครั้ง', src: [src((m || top[0]).r)].map(x => ({ ...x, u: x.u.replace(/(#\w[\w-]*?)-[a-z]+\d*$/, '$1') })), site: true };
    return { text: 'มี อยู่ใน ' + join(top.map(o => NAME[o.r.s] + ' เรื่อง ' + (o.r.g && o.r.s === 'osce' ? o.r.g : o.r.c.t))), src: top.map(o => src(o.r)), site: true }; }
  const skip = chap && S.skip ? S.skip : new Set(), f = await (best.q = q, best(L, T, p, skip)); if (!f) return null; const extra = T.filter(t => !t[2]); if (chap && !p && !extra.some(t => has(US(f.B[f.i].t), t[0]))) return null; // ถามต่อแต่ในบทไม่ได้พูดถึง
  const b = f.row, t = say(b, f.B, f.i, 300, skip); S = { site: b.s, row: b, T, p, skip, q };
  return { text: t + dose(t), src: [src(b)], site: true, lesson: true };
}
let warned = 0; const dose = t => /\d ?(mg|mcg|µg|มิลลิกรัม|ไมโครกรัม|กรัม|มก|เม็ด|unit|ยูนิต)/i.test(t) && !warned++ ? '\nอันนี้เนื้อหาสำหรับหมอนะ อย่าเอาไปกินเอง' : '';
async function more() { // ขอเพิ่มจากหัวข้อเดิม แล้วไปหัวข้อถัดไป
  if (!S || !S.row) return null; let r = S.row, t = await next(r, 300, S.skip); if (!t) { const n = D.R[r.i + 1]; if (!n || n.c !== r.c) return { text: 'ในบทนี้มีแค่นี้ละ ที่เหลือเปิดอ่านเองได้', src: [src(r)], site: true }; r = n; t = await next(r, 300, S.skip); } if (!t) return null; S.row = r; return { text: t, src: [src(r)], site: true, lesson: true };
}
async function answer(raw, kind) { const q = String(raw).normalize('NFC').trim(); return kind === 'lesson' ? (await lesson(q)) : (await guide(q)); }
root.Site = { load, hit, answer, lesson, guide, more, terms, rank, partOf, get ctx() { return S; }, reset() { S = null; warned = 0; }, get ready() { return !!D; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
