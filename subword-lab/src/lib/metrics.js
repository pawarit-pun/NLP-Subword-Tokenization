// นิยามเมตริก + การแปลงผล analyze() เป็นค่าที่ UI ใช้
//  - ค่าส่วนใหญ่มาจาก backend ตรงๆ (ตามนิยามกลางใน STANDARD.md)
//  - bytesPerToken ไม่อยู่ใน STANDARD.md คำนวณฝั่งหน้าเว็บ = UTF-8 bytes / token_count
//  better: 'low' = ยิ่งน้อยยิ่งดี, 'high' = ยิ่งมากยิ่งดี, null = ไม่ตัดสินว่าดี/แย่ (ใช้ในโหมด Compare)

const encoder = new TextEncoder()

export function computeMetrics(a) {
  const bytes = encoder.encode(a.input_text ?? '').length
  return {
    tokens: a.token_count,
    characters: a.character_count,
    charsPerToken: a.chars_per_token,
    fertility: a.fertility,
    unkRate: a.unk_rate_pct,
    bytesPerToken: a.token_count ? bytes / a.token_count : 0,
    latencyMs: a.encode_ms,
    vocabSize: a.vocab_size,
  }
}

const fmtFixed = (d) => (v) => v.toFixed(d)

export const METRICS = {
  tokens: { label: 'Tokens', format: (v) => String(v), better: 'low' },
  characters: { label: 'Characters', format: (v) => String(v), better: null },
  charsPerToken: { label: 'Chars / Token', format: fmtFixed(2), better: 'high' },
  fertility: { label: 'Fertility', format: fmtFixed(2), better: 'low', hint: 'tokens ต่อคำ' },
  unkRate: { label: 'UNK rate', format: (v) => `${v.toFixed(1)}%`, better: 'low' },
  bytesPerToken: { label: 'Bytes / Token', format: fmtFixed(2), better: 'high', hint: 'UTF-8 bytes ต่อโทเคน' },
  latencyMs: { label: 'Latency', format: (v) => `${v.toFixed(1)} ms`, better: 'low', hint: 'encode_ms จาก backend' },
  vocabSize: { label: 'Vocab size', format: (v) => (v == null ? '—' : v.toLocaleString('en-US')), better: null },
}

// ใช้ใน single mode: แถวรองใต้แถบดำ
export const SECONDARY_KEYS = ['fertility', 'unkRate', 'bytesPerToken', 'latencyMs', 'vocabSize']

// ใช้ใน compare mode: แถวของตารางเปรียบเทียบ (ไม่ใส่ characters เพราะทุกวิธีเท่ากัน)
export const COMPARE_KEYS = [
  'tokens',
  'charsPerToken',
  'fertility',
  'unkRate',
  'bytesPerToken',
  'latencyMs',
  'vocabSize',
]

// คืน Set ของชื่อวิธีที่ "ดีที่สุด" ในเมตริกนั้น (เสมอกันหมดไม่ไฮไลต์)
export function bestMethods(key, metricsByMethod) {
  const { better } = METRICS[key]
  if (!better) return new Set()
  const entries = Object.entries(metricsByMethod).filter(([, m]) => m.tokens > 0)
  if (entries.length < 2) return new Set()
  const values = entries.map(([, m]) => m[key])
  const target = better === 'low' ? Math.min(...values) : Math.max(...values)
  if (values.every((v) => v === target)) return new Set()
  return new Set(entries.filter(([, m]) => m[key] === target).map(([name]) => name))
}
