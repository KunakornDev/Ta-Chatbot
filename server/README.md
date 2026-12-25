# เซิร์ฟเวอร์ (ไม่บังคับ)

ไม่ต้องใช้ก็ได้ เว็บทำงานเองอยู่แล้ว ส่วนนี้มีไว้เมื่ออยากให้ทุกคนที่เปิดเว็บใช้โมเดลตัวใหญ่ได้ทันทีโดยไม่ต้องรอคิวและไม่ต้องโหลดอะไร

ใช้บัญชี Cloudflare ฟรีบัญชีเดียว ค่าเริ่มต้นคือ Gemma 4 26B บน Workers AI โควตาฟรีวันละ 10,000 neurons ประมาณ 400 ถึง 500 คำตอบ ครบแล้วเว็บจะถอยไปใช้วิธีเดิมเอง

```bash
cd server
npx wrangler login
npx wrangler deploy
```

ได้ที่อยู่แบบ `https://ta-chatbot.<ชื่อ>.workers.dev` เอาไปใส่ใน `proxy` ของ `config.js` แล้ว push

อยากใช้เจ้าอื่น (Groq, Gemini, OpenRouter หรืออะไรก็ได้ที่ใช้รูปแบบเดียวกับ OpenAI) ใส่ `API_URL` กับ `API_MODEL` ใน `wrangler.toml` แล้วเก็บคีย์ด้วย `npx wrangler secret put API_KEY` อย่าเขียนคีย์ลงไฟล์ใน repo

สิ่งที่กันไว้: รับเฉพาะเว็บใน `ALLOWED_ORIGINS`, จำกัด 12 ครั้งต่อนาทีต่อ IP, จำกัดความยาว, ไม่เก็บข้อความ ถ้าอยากคุมโควตาแน่นกว่านี้ตั้ง Rate Limiting Rules เพิ่มใน Cloudflare
