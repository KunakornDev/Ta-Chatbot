# เซิร์ฟเวอร์ (ไม่บังคับ)

ไม่ต้องใช้ก็ได้ เว็บทำงานเองอยู่แล้ว ส่วนนี้มีไว้เมื่ออยากให้ทุกคนที่เปิดเว็บใช้โมเดลตัวใหญ่ได้ทันทีโดยไม่ต้องรอคิวและไม่ต้องโหลดอะไร

ใช้บัญชี Cloudflare ฟรีบัญชีเดียว ค่าเริ่มต้นคือ Gemma 4 26B บน Workers AI โควตาฟรีวันละ 10,000 neurons ประมาณ 400 ถึง 500 คำตอบ ครบแล้วเว็บจะถอยไปใช้วิธีเดิมเอง

## วิธีเปิด (ทำบนมือถือได้)

1. สมัคร [Cloudflare](https://dash.cloudflare.com/sign-up) แผนฟรี แล้วยืนยันอีเมล
2. กดปุ่มนี้ เชื่อม GitHub แล้วกด Deploy ไม่ต้องแก้ค่าอะไร

   [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/KunakornDev/Ta-Chatbot/tree/main/server)

3. ได้ที่อยู่แบบ `https://ta-chatbot.<ชื่อ>.workers.dev` เอาไปใส่ใน `proxy` ของ `config.js` แล้ว push

ปุ่มนี้คัดลอกโฟลเดอร์ `server/` ไปเป็น repo ใหม่ในบัญชี GitHub ของคนกด แก้เซิร์ฟเวอร์ทีหลังต้องแก้ที่ repo นั้น

หรือทำจากคอมในโฟลเดอร์นี้: `npx wrangler login` แล้ว `npx wrangler deploy`

เช็กว่าติด: เปิดที่อยู่นั้นในเบราว์เซอร์ ต้องเห็น `ta-chatbot พร้อมใช้`

อยากใช้เจ้าอื่น (Groq, Gemini, OpenRouter หรืออะไรก็ได้ที่ใช้รูปแบบเดียวกับ OpenAI) ใส่ `API_URL` กับ `API_MODEL` ใน `wrangler.toml` แล้วเก็บคีย์ด้วย `npx wrangler secret put API_KEY` อย่าเขียนคีย์ลงไฟล์ใน repo ลองในเครื่องให้ใส่ `API_KEY=...` ในไฟล์ `server/.dev.vars` ซึ่ง git ไม่เก็บ

สิ่งที่กันไว้: รับเฉพาะเว็บใน `ALLOWED_ORIGINS`, จำกัด 12 ครั้งต่อนาทีต่อ IP, จำกัดความยาว, ไม่เก็บข้อความ ถ้าอยากคุมโควตาแน่นกว่านี้ตั้ง Rate Limiting Rules เพิ่มใน Cloudflare
