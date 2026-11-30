# Subword Tokenizer API (FastAPI)

ห่อ `subword/` ให้หน้าเว็บ `subword-lab/` เรียกผ่าน HTTP ใช้โมเดลที่เทรนจริงใน `tokenizers/`
และคำนวณเมตริกด้วย `analyze()` ตัวเดียวกับ `evaluate.py` (นิยามใน `STANDARD.md`)

## รัน

จาก root ของรีโป:

```bash
pip install -r requirements.txt
uvicorn server.main:app --reload --port 8000
```

เอกสาร API: http://localhost:8000/docs

## Endpoint

| Method | Path | ทำอะไร |
|---|---|---|
| GET | `/health` | สถานะ (`ok` / `degraded`) และโมเดลที่โหลดได้ |
| GET | `/methods` | รายการวิธี + vocab size + เหตุผลถ้าโหลดไม่ได้ |
| POST | `/analyze` | `{ "method": "bpe" \| "wordpiece" \| "unigram", "text": "..." }` → ผลของ `analyze(text)` |

- ข้อความยาวสุด 20,000 ตัวอักษร (เกินจะได้ 422)
- ชื่อวิธีไม่ถูกต้อง → 404, โมเดลของวิธีนั้นโหลดไม่ได้ → 503 (วิธีอื่นยังใช้ได้)

```bash
curl -s localhost:8000/health
curl -s -X POST localhost:8000/analyze -H 'Content-Type: application/json' \
  -d '{"method":"bpe","text":"Tokenization isn'"'"'t magic."}'
```

## ตั้งค่า

| ตัวแปร | ค่าเริ่มต้น | ความหมาย |
|---|---|---|
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | origin ที่เรียก API ได้ (คั่นด้วยจุลภาค) |

ที่อยู่ไฟล์โมเดลแก้ได้ใน `subword/registry.py`

## เชื่อมกับหน้าเว็บ

ใน `subword-lab/.env`:

```
VITE_API_URL=http://localhost:8000
```

แล้วรีสตาร์ต `npm run dev` (Vite อ่าน `.env` ตอนเริ่มเท่านั้น)
