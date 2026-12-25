# Ta chatbot

แชทบอทที่ตอบด้วยสไตล์การพิมพ์ของต้า เป็นบอท ไม่ใช่ตัวจริง

เปิดเว็บ: https://kunakorndev.github.io/Ta-Chatbot/

## ทำงานยังไง

- คุยเล่นทั่วไป: โมเดลเล็กที่รันในเครื่องคนแชทเอง ไม่ใช้ AI ข้างนอก ไม่ต้องล็อกอิน
- ถามข้อมูล: หาในคลังของเว็บก่อน ถ้าไม่มีค้นสดจาก Wikipedia, Wikidata, Google News, Open-Meteo, ExchangeRate-API, gold-api, CoinGecko แล้วบอกที่มาทุกครั้ง
- แชทเก็บในเครื่องคนแชท คำที่ค้นสดจะถูกส่งไปเว็บเหล่านั้น

## ไฟล์

- `index.html` หน้าแชท
- `engine.js` `replies.js` `model.json` สมองและคำตอบของบอท
- `research.js` ตัวค้นข้อมูล
- `data/` คลังความรู้และข่าว สร้างโดย `tools/build-data.mjs`
- `.github/workflows/site.yml` ดึงข่าวทุก 4 ชั่วโมง ดึงคลังความรู้เดือนละครั้ง แล้วอัปเดตเว็บ

## เปิดใช้ครั้งแรก

Settings → Pages → Source เลือก **GitHub Actions** รอบแรกใช้เวลานานกว่าปกติเพราะดึงคลังความรู้

## ที่มาของข้อมูล

เนื้อหาใน `data/know` มาจาก Wikipedia ภาษาไทย สัญญาอนุญาต [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.th) ทุกคำตอบมีลิงก์กลับไปหน้าต้นทาง หัวข้อข่าวเป็นของสำนักข่าวนั้นๆ
