# subword*lab — Tokenizer Playground (React + Vite)

## ติดตั้งและรัน

```bash
npm install
npm run dev      # เปิด http://localhost:5173
npm run build    # build สำหรับ production
```

ต้องใช้ Node.js 20.19+ (หรือ 22+)

## เชื่อมกับ Backend จริง

สร้างไฟล์ `.env`:

```
VITE_API_URL=http://localhost:8000
```

หน้าเว็บจะเรียก `POST {VITE_API_URL}/analyze` ด้วย `{ "method": "bpe" | "wordpiece" | "unigram", "text": "..." }`
และคาดหวังผลลัพธ์เป็นผลของ `analyze(text)` ใน `subword/base.py` ตาม `STANDARD.md` ทุก field
(ที่หน้าเว็บใช้: `token_ids`, `tokens`, `offsets`, `is_unk`, `token_count`, `character_count`,
`chars_per_token`, `fertility`, `unk_rate_pct`, `vocab_size`, `encode_ms`)

> Server อยู่ที่ `server/` ในรีโป (FastAPI) ดูวิธีรันใน `server/README.md` — ต้องรัน server ก่อน แล้วค่อย `npm run dev`
> (Vite อ่าน `.env` ตอนเริ่มเท่านั้น ถ้าแก้ `.env` ต้องรีสตาร์ต)

ถ้าไม่ตั้งค่านี้ จะใช้ mock tokenizer ใน `src/lib/tokenizers.js` (ใช้ดู UI เท่านั้น ไม่ใช่ผลจากโมเดลจริง)

ข้อมูลโมเดลใน Hero (dataset, vocab size, พารามิเตอร์ที่เทรน) อยู่ใน `src/lib/models.js` ซึ่งอ้างอิงจากไฟล์เทรนจริงของโปรเจกต์

## โครงสร้าง

- `src/App.jsx` — state หลัก (method, text, tokens)
- `src/components/` — Header, Hero, MethodPanel, ResultPanel
- `src/components/ComparePanel.jsx` — โหมด Compare (3 วิธีข้างกัน + ตารางเมตริก)
- `src/lib/tokenizers.js` — adapter เรียก API / mock
- `src/lib/metrics.js` — นิยามและการคำนวณเมตริก
- `src/lib/models.js` — ข้อมูลโมเดลที่เทรนจริง (แก้ที่นี่ถ้าเทรนใหม่)
- `src/index.css` — สไตล์ทั้งหมด
