import TokenView, { ViewToggle } from './TokenView.jsx'
import { METRICS, SECONDARY_KEYS } from '../lib/metrics.js'

const PRIMARY_KEYS = ['tokens', 'characters', 'charsPerToken']

export default function ResultPanel({ method, analysis, metrics, view, onViewChange, error }) {
  return (
    <section className="card result">
      <div className="result__head">
        <h2 className="label label--lg">
          <strong>{method}</strong> - Result
        </h2>
        <ViewToggle view={view} onViewChange={onViewChange} />
      </div>

      <div className="result__body">
        {error ? (
          <p className="result__error">{error}</p>
        ) : (
          <TokenView analysis={analysis} view={view} />
        )}
      </div>

      {metrics && (
        <>
          <dl className="stats">
            {PRIMARY_KEYS.map((k, i) => (
              <div className="stats__cell" key={k}>
                <dt>{METRICS[k].label}</dt>
                <dd className={i === 0 ? 'stats__accent' : ''}>{METRICS[k].format(metrics[k])}</dd>
              </div>
            ))}
          </dl>
          <dl className="stats stats--secondary">
            {SECONDARY_KEYS.map((k) => (
              <div className="stats__cell" key={k} title={METRICS[k].hint}>
                <dt>{METRICS[k].label}</dt>
                <dd>{METRICS[k].format(metrics[k])}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  )
}
