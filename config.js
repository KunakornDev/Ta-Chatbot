/* ตั้งค่าที่แก้ได้เองทั้งหมด ห้ามใส่คีย์ลับในไฟล์นี้ เพราะทุกคนที่เปิดเว็บเห็นได้
   อยากใช้โมเดลที่ต้องมีคีย์ ให้ใส่คีย์ไว้ที่ server/ (ดู server/README.md) แล้วเอาที่อยู่มาใส่ใน proxy */
window.CHAT_CONFIG = {
  label: 'Chatbot',
  // ที่อยู่เซิร์ฟเวอร์ของตัวเอง เช่น 'https://ta-chatbot.xxx.workers.dev' ว่างไว้ = ไม่ใช้
  proxy: '',
  // โมเดลออนไลน์ที่ใช้ได้โดยไม่ต้องสมัคร มีโควตาต่อเครือข่าย every = เว้นกี่วินาทีต่อหนึ่งคำตอบ
  free: [
    { id: 'pollinations', name: 'Pollinations', url: 'https://text.pollinations.ai/openai', model: 'openai', every: 46 },
    { id: 'llm7', name: 'LLM7', url: 'https://api.llm7.io/v1/chat/completions', model: 'default', every: 60 },
  ],
  // โมเดลที่โหลดมารันในเครื่องคนแชทเอง (ไฟล์ GGUF ใส่ตัวที่เทรนเองได้)
  local: [
    { id: 'gemma-4-e2b', name: 'Gemma 4 E2B', url: 'https://huggingface.co/ggml-org/gemma-4-E2B-it-GGUF/resolve/main/gemma-4-E2B-it-Q4_0.gguf', mb: 2841, ctx: 4096, note: '(แรม 8 GB ขึ้นไป)' },
    { id: 'gemma-4-e4b', name: 'Gemma 4 E4B ฉลาดกว่า', url: 'https://huggingface.co/unsloth/gemma-4-E4B-it-GGUF/resolve/main/gemma-4-E4B-it-Q4_0.gguf', mb: 4836, ctx: 4096, note: '(คอมที่มีการ์ดจอ แรม 16 GB)' },
  ],
  // ผู้ให้บริการที่ใช้คีย์ของตัวเอง คีย์เก็บในเครื่องนั้นเท่านั้น
  presets: [
    { id: 'ollama', name: 'Ollama ในเครื่อง', url: 'http://localhost:11434/v1/chat/completions', model: 'gemma4:e4b', key: false },
    { id: 'gemini', name: 'Google Gemini', url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', model: 'gemini-flash-latest', key: true, get: 'https://aistudio.google.com/apikey' },
    { id: 'groq', name: 'Groq', url: 'https://api.groq.com/openai/v1/chat/completions', model: 'openai/gpt-oss-120b', key: true, get: 'https://console.groq.com/keys' },
    { id: 'openrouter', name: 'OpenRouter', url: 'https://openrouter.ai/api/v1/chat/completions', model: 'openrouter/auto', key: true, get: 'https://openrouter.ai/keys' },
    { id: 'custom', name: 'อื่นๆ (แบบ OpenAI)', url: '', model: '', key: true },
  ],
};
