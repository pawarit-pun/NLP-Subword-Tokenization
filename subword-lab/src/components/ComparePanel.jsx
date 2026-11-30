import TokenView, { ViewToggle } from './TokenView.jsx'
import { METHODS } from '../lib/tokenizers.js'
import { METRICS, COMPARE_KEYS, bestMethods } from '../lib/metrics.js'

export default function ComparePanel({ results, metricsByMethod, view, onViewChange, error }) {
  const ready = METHODS.every((m) => metricsByMethod[m])

  return (
    <section className="card result">
      <div className="result__head">
        <h2 className="label label--lg">
          <strong>Compare</strong> - Result
        </h2>
        <ViewToggle view={view} onViewChange={onViewChange} />
      </div>

      {error ? (
        <div className="result__body">
          <p className="result__error">{error}</p>
        </div>
      ) : (
        <div className="compare">
          {METHODS.map((m) => (
            <div className="compare__col" key={m}>
              <h3 className="compare__name label">{m}</h3>
              <TokenView analysis={results[m]} view={view} />
            </div>
          ))}
        </div>
      )}

      {ready && (
        <div className="cmp-wrap">
          <table className="cmp">
            <thead>
              <tr>
                <th scope="col">Metric</th>
                {METHODS.map((m) => (
                  <th scope="col" key={m}>{m}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE_KEYS.map((k) => {
                const best = bestMethods(k, metricsByMethod)
                return (
                  <tr key={k} title={METRICS[k].hint}>
                    <th scope="row">{METRICS[k].label}</th>
                    {METHODS.map((m) => (
                      <td key={m} className={best.has(m) ? 'cmp__best' : ''}>
                        {METRICS[k].format(metricsByMethod[m][k])}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="cmp__note">
            ตัวเลขสีเขียว = ดีที่สุดในแถวนั้น (Tokens/Fertility/UNK/Latency ยิ่งน้อยยิ่งดี,
            Chars/Token และ Bytes/Token ยิ่งมากยิ่งดี) · Characters = {metricsByMethod.BPE.characters}
          </p>
        </div>
      )}
    </section>
  )
}
