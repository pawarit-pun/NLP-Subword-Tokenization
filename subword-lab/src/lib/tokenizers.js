// ---------------------------------------------------------------------------
// Tokenizer adapter
//
// หน้าเว็บเรียกผ่าน analyze(method, text) เท่านั้น ผลลัพธ์เป็นรูปแบบเดียวกับ
// SubwordTokenizer.analyze() ใน subword/base.py (ดู STANDARD.md):
//   method, tokens, token_texts, token_ids, offsets, is_unk, token_count,
//   character_count, word_count, chars_per_token, fertility, unk_count,
//   unk_rate_pct, vocab_size, encode_ms, decoded_text
//
//  - ถ้าตั้ง VITE_API_URL (ใน .env) จะเรียก backend จริง:
//        POST {VITE_API_URL}/analyze   body: { method: "bpe" | "wordpiece" | "unigram", text }
//        response: ผลของ analyze(text) ตามด้านบน
//  - ถ้าไม่ตั้ง จะใช้ MOCK ด้านล่าง (ใช้ดู UI เท่านั้น ไม่ใช่ผลจากโมเดลที่เทรนจริง)
// ---------------------------------------------------------------------------

export const METHODS = ['BPE', 'WordPiece', 'Unigram']
export const COMPARE = 'Compare'
export const MODES = [...METHODS, COMPARE]

const API_URL = import.meta.env.VITE_API_URL

// คืนผล analyze() + input_text (ข้อความที่ใช้วิเคราะห์ ณ ตอนนั้น เพื่อให้ offsets ตรงเสมอ)
export async function analyze(method, text) {
  const analysis = API_URL ? await fetchAnalysis(method, text) : mockAnalyze(method, text)
  return { ...analysis, input_text: text }
}

async function fetchAnalysis(method, text) {
  const res = await fetch(`${API_URL}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ method: method.toLowerCase(), text }),
  })
  if (!res.ok) {
    // FastAPI ส่งสาเหตุมาใน { detail: "..." } (422 จะเป็น array จึงใช้ข้อความทั่วไปแทน)
    const detail = await res.json().then((d) => d.detail).catch(() => null)
    throw new Error(typeof detail === 'string' ? detail : `Analyze API error: ${res.status}`)
  }
  return res.json()
}

// ---------------------------- MOCK -----------------------------------------
const MOCK_VOCAB = { BPE: 32000, WordPiece: 32000, Unigram: 32000 }
const SUFFIXES = ['ization', 'ation', 'ably', 'ing', 'ness', 'ment', 'ed', 'ly', 's']
const WORDPIECE_VOCAB = ['token', 'un', 'believ', 'sub', 'words', 'split', 'magic', 'ization', 'able', 'ly']

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h) % 30000 + 1
}

function splitWord(method, word) {
  const lower = word.toLowerCase()
  if (word.length <= 5) return [word]

  if (method === 'BPE') {
    const suf = SUFFIXES.find((s) => lower.endsWith(s) && word.length - s.length >= 3)
    return suf ? [word.slice(0, -suf.length), word.slice(-suf.length)] : [word]
  }

  if (method === 'WordPiece') {
    const out = []
    let i = 0
    while (i < word.length) {
      let end = word.length
      let found = null
      while (end > i) {
        const piece = lower.slice(i, end)
        if (WORDPIECE_VOCAB.includes(piece)) {
          found = piece
          break
        }
        end--
      }
      if (!found) end = Math.min(i + 3, word.length)
      out.push(word.slice(i, end))
      i = end
    }
    return out
  }

  // Unigram
  if (word.length > 8) {
    const mid = Math.ceil(word.length / 2)
    return [word.slice(0, mid), word.slice(mid)]
  }
  return [word]
}

function mockAnalyze(method, text) {
  const t0 = performance.now()
  const spans = [] // { start, end }
  for (const m of text.matchAll(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu)) {
    const body = m[0]
    const base = m.index
    if (/^[\p{L}\p{N}]+$/u.test(body)) {
      let pos = base
      for (const piece of splitWord(method, body)) {
        spans.push({ start: pos, end: pos + piece.length })
        pos += piece.length
      }
    } else {
      spans.push({ start: base, end: base + body.length })
    }
  }

  const token_texts = spans.map((s) => text.slice(s.start, s.end))
  // mock: ตัวอักษรนอกชุด Latin ถือเป็น UNK (ใช้ทดสอบการแสดง UNK rate)
  const is_unk = token_texts.map((t) => /[^\u0000-ɏ]/.test(t))
  const token_ids = token_texts.map((t, i) => (is_unk[i] ? 0 : hash(method + t.toLowerCase())))

  const n_tokens = spans.length
  const n_chars = [...text].length
  const n_words = text.split(/\s+/).filter(Boolean).length
  const unk_count = is_unk.filter(Boolean).length

  return {
    method,
    tokens: token_texts.map((t, i) => (is_unk[i] ? '[UNK]' : t)),
    token_texts,
    token_ids,
    offsets: spans.map((s) => [s.start, s.end]),
    is_unk,
    token_count: n_tokens,
    character_count: n_chars,
    word_count: n_words,
    chars_per_token: n_tokens ? n_chars / n_tokens : 0,
    fertility: n_words ? n_tokens / n_words : 0,
    unk_count,
    unk_rate_pct: n_tokens ? (100 * unk_count) / n_tokens : 0,
    vocab_size: MOCK_VOCAB[method],
    encode_ms: performance.now() - t0,
    decoded_text: token_texts.join(' '),
  }
}
