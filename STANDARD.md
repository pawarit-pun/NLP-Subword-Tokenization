# มาตรฐานกลางของทั้ง 3 วิธี

โค้ดอยู่ใน `subword/` ทุกวิธีทำแค่ `encode / decode / vocab_size` ส่วน `analyze()` และ `evaluate()` ใช้ร่วมกัน

## นิยามที่ใช้เหมือนกันทุกวิธี
| ค่า | นิยาม |
|---|---|
| words | `len(line.split())` (แยกตามช่องว่าง) |
| chars | `len(line)` |
| tokens | จำนวน token ที่ encode ทีละบรรทัด ไม่มี special token ([CLS] ฯลฯ) |
| fertility | tokens / words (ยิ่งต่ำยิ่งดี) |
| chars_per_token | chars / tokens (ยิ่งสูงยิ่งดี) |
| unk_rate_pct | จำนวน `[UNK]` / tokens × 100 |

บรรทัดว่างถูกข้าม ตัวเลขนี้จึงต่างจากที่แต่ละ notebook รายงานเอง (เช่น BPE เดิมนับเครื่องหมายวรรคตอนเป็น "คำ")

## Response ของ `analyze(text)` (ให้เว็บใช้)
`method, tokens, token_texts, token_ids, offsets, is_unk, token_count, character_count, word_count,
chars_per_token, fertility, unk_count, unk_rate_pct, vocab_size, encode_ms, decoded_text`

## ที่อยู่โมเดล (แก้ได้ใน `subword/registry.py`)
- BPE: `tokenizers/bpe/tokenizer/`
- WordPiece: `tokenizers/wordpiece/wordpiece1_tokenizer.json` (ยังไม่มีในรีโป)
- Unigram: `tokenizers/unigram/unigram_tokenizer.json`

## ใช้งาน
```bash
pip install -r requirements.txt
python evaluate.py --demo
python evaluate.py --data data/test.txt --split test      # เขียน results/comparison.csv
```
