# Chatbot

แชทบอทที่ตอบด้วยสไตล์การพิมพ์ของต้า เป็นบอท ไม่ใช่ตัวจริง

เปิดเว็บ: https://kunakorndev.github.io/Ta-Chatbot/

## ตอบยังไง

ลองตามลำดับนี้ อันไหนตอบได้ก่อนใช้อันนั้น แล้วบอกที่มาทุกครั้ง

1. **คุยเล่น** โมเดลเล็กในหน้าเว็บจับว่าคุยเรื่องอะไร (`engine.js` `replies.js` `model.json`)
2. **เรื่องเว็บของต้า** TALAB, Pocket MEQ, Pocket OSCE, Pocket Surgery, Pocket Sabiston, ReefTank, Rubik ทั้งวิธีใช้และเนื้อหาในบท (`guide.js` `mysite.js` `data/site`)
3. **คำตอบที่เตรียมไว้** สรุปจาก Wikipedia ด้วยโมเดลเปิดที่รันบน GitHub Actions ตัวเลขทุกตัวต้องมีในบทความ ไม่อย่างนั้นไม่เก็บ (`brain.js` `data/cards`)
4. **ค้นสด** Wikipedia, Wikidata, Google News, Open-Meteo, ExchangeRate-API, gold-api, CoinGecko ถ้าค้นไม่ได้ใช้คลังที่เก็บไว้ (`research.js` `data/know` `data/news.json`)

`brain.js` จำว่ากำลังคุยเรื่องอะไร คำถามต่อเนื่องอย่าง "ใครสร้าง" "ทำไม" "หมายถึงพีระมิดสิ" จึงไม่หลุดเรื่อง

ความเป็นส่วนตัว: แชทเก็บในเครื่องคนแชท มีแค่คำค้นที่ส่งไปเว็บในข้อ 4

## ข้อมูลที่อัปเดตเอง

| อะไร | เมื่อไร | สร้างโดย |
| --- | --- | --- |
| ข่าว และบทเรียนจากเว็บของต้า | ทุก 4 ชั่วโมง และทุกครั้งที่ push | `tools/build-data.mjs news` `tools/build-site.mjs` |
| คำตอบที่เตรียมไว้ | ทุกคืน จนครบ 5,000 เรื่อง | `tools/build-cards.mjs` |
| คลังบทนำจาก Wikipedia | เดือนละครั้ง | `tools/build-data.mjs know` |

อยากให้เตรียมเรื่องไหนก่อน เพิ่มชื่อใน `tools/topics.txt` หรือเพิ่มคำถามใน `tools/faq.txt` แล้ว push

วิธีใช้ของแต่ละเว็บอยู่ใน `guide.js` ถ้าเพิ่มปุ่มหรือฟีเจอร์ใหม่ให้แก้ที่ไฟล์นี้

## ที่มาของข้อมูล

`data/know` และ `data/cards` มาจาก Wikipedia สัญญาอนุญาต [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.th) ทุกคำตอบมีลิงก์กลับไปหน้าต้นทาง หัวข้อข่าวเป็นของสำนักข่าวนั้นๆ
