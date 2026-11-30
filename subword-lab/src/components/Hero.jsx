import { COMPARE, METHODS } from '../lib/tokenizers.js'
import { METRICS } from '../lib/metrics.js'

const fmtVocab = METRICS.vocabSize.format

export default function Hero({ mode, modelInfo }) {
  const isCompare = mode === COMPARE
  const model = isCompare ? null : modelInfo.models?.[mode]

  return (
    <section className="hero" id="playground">
      <h1 className="hero__title">
        Tokenizer
        <br />
        Playground<span className="hero__dot">.</span>
      </h1>

      <dl className="hero__meta">
        <div className="hero__row">
          <dt className="label">Dataset</dt>
          <dd className="mono">{modelInfo.dataset}</dd>
        </div>

        {isCompare ? (
          METHODS.map((m) => (
            <div className="hero__row" key={m}>
              <dt className="label">{m}</dt>
              <dd className="mono">vocab {fmtVocab(modelInfo.models?.[m]?.vocabSize)}</dd>
            </div>
          ))
        ) : (
          <>
            <div className="hero__row">
              <dt className="label">Vocab size</dt>
              <dd className="mono">{fmtVocab(model?.vocabSize)}</dd>
            </div>
            {Object.entries(model?.params ?? {}).map(([k, v]) => (
              <div className="hero__row hero__row--param" key={k}>
                <dt className="label">{k.replace(/_/g, ' ')}</dt>
                <dd className="mono">{String(v)}</dd>
              </div>
            ))}
          </>
        )}
      </dl>
    </section>
  )
}
