import { MODES } from '../lib/tokenizers.js'
import { SAMPLES, SAMPLE_GROUPS } from '../lib/samples.js'

export default function MethodPanel({ mode, onModeChange, text, onTextChange }) {
  return (
    <section className="card panel">
      <div className="panel__row">
        <h2 className="label label--lg">Method</h2>
        <div className="segmented" role="tablist" aria-label="Tokenization method">
          {MODES.map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={m === mode}
              className={`segmented__item ${m === mode ? 'is-active' : ''}`}
              onClick={() => onModeChange(m)}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="panel__row panel__row--bordered">
        <h2 className="label label--lg">
          <label htmlFor="input-text">Text</label>
        </h2>
        <button className="btn" onClick={() => onTextChange('')}>
          CLEAN
        </button>
      </div>

      <div className="samples" aria-label="Example texts">
        {SAMPLE_GROUPS.map((g) => (
          <div className="samples__row" key={g.key}>
            <span className="samples__label label">{g.label}</span>
            {SAMPLES.filter((s) => s.group === g.key).map((s) => (
              <button
                key={s.id}
                type="button"
                className={`chip ${text === s.text ? 'is-active' : ''}`}
                title={`${s.text.length} characters`}
                onClick={() => onTextChange(s.text)}
              >
                {s.label}
              </button>
            ))}
          </div>
        ))}
      </div>

      <textarea
        id="input-text"
        className="textarea"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder="Type or paste some text…"
        spellCheck={false}
      />
    </section>
  )
}
