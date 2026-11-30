const COLORS = ['green', 'lilac', 'gray', 'peach', 'blue']

export function ViewToggle({ view, onViewChange }) {
  return (
    <div className="toggle">
      <button
        className={`toggle__item ${view === 'text' ? 'is-active' : ''}`}
        onClick={() => onViewChange('text')}
      >
        Text
      </button>
      <button
        className={`toggle__item ${view === 'ids' ? 'is-active' : ''}`}
        onClick={() => onViewChange('ids')}
      >
        Token IDs
      </button>
    </div>
  )
}

// แบ่งข้อความต้นฉบับตาม offsets ของแต่ละโทเคน
// ช่วงที่ไม่มีโทเคนครอบ (เช่น ช่องว่างที่โมเดลตัดทิ้ง) แสดงเป็นข้อความธรรมดา ไม่ไฮไลต์
function toSegments(analysis) {
  const text = analysis.input_text
  const segs = []
  let pos = 0
  analysis.offsets.forEach(([start, end], i) => {
    if (start > pos) segs.push({ gap: true, text: text.slice(pos, start) })
    segs.push({ gap: false, i, text: text.slice(start, end) })
    pos = Math.max(pos, end)
  })
  if (pos < text.length) segs.push({ gap: true, text: text.slice(pos) })
  return segs
}

export default function TokenView({ analysis, view }) {
  if (!analysis) return <p className="tokens" />

  if (view === 'ids') {
    return (
      <p className="tokens tokens--ids mono">
        {analysis.token_ids.map((id, i) => (
          <span
            key={i}
            className={`tok tok--${COLORS[i % COLORS.length]}`}
            title={analysis.tokens[i]}
          >
            {id}
          </span>
        ))}
      </p>
    )
  }

  return (
    <p className="tokens">
      {toSegments(analysis).map((s, k) =>
        s.gap ? (
          <span key={k}>{s.text}</span>
        ) : (
          <span
            key={k}
            className={`tok tok--${COLORS[s.i % COLORS.length]}`}
            title={`${analysis.tokens[s.i]} · id ${analysis.token_ids[s.i]}${analysis.is_unk[s.i] ? ' (UNK)' : ''}`}
          >
            {s.text}
          </span>
        ),
      )}
    </p>
  )
}
