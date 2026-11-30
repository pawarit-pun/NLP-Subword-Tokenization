import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import MethodPanel from './components/MethodPanel.jsx'
import ResultPanel from './components/ResultPanel.jsx'
import ComparePanel from './components/ComparePanel.jsx'
import { analyze, METHODS, COMPARE } from './lib/tokenizers.js'
import { computeMetrics } from './lib/metrics.js'
import { MODEL_INFO } from './lib/models.js'

const DEFAULT_TEXT =
  "Tokenization isn't magic: unbelievably rare words get split into subwords."

export default function App() {
  const [mode, setMode] = useState('BPE') // 'BPE' | 'WordPiece' | 'Unigram' | 'Compare'
  const [text, setText] = useState(DEFAULT_TEXT)
  const [view, setView] = useState('text') // 'text' | 'ids' (ใช้ร่วมกันทั้ง single และ compare)
  const [results, setResults] = useState({}) // { [method]: ผล analyze() + input_text }
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    const methods = mode === COMPARE ? METHODS : [mode]
    const timer = setTimeout(async () => {
      try {
        const entries = await Promise.all(methods.map(async (m) => [m, await analyze(m, text)]))
        if (!cancelled) {
          setResults(Object.fromEntries(entries))
          setError(null)
        }
      } catch (e) {
        if (!cancelled) setError(e.message)
      }
    }, 120)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [mode, text])

  const metricsByMethod = useMemo(() => {
    const out = {}
    for (const m of METHODS) if (results[m]) out[m] = computeMetrics(results[m])
    return out
  }, [results])

  return (
    <>
      <Header />
      <main className="container">
        <Hero mode={mode} modelInfo={MODEL_INFO} />
        <MethodPanel
          mode={mode}
          onModeChange={setMode}
          text={text}
          onTextChange={setText}
        />
        {mode === COMPARE ? (
          <ComparePanel
            results={results}
            metricsByMethod={metricsByMethod}
            view={view}
            onViewChange={setView}
            error={error}
          />
        ) : (
          <ResultPanel
            method={mode}
            analysis={results[mode]}
            metrics={metricsByMethod[mode]}
            view={view}
            onViewChange={setView}
            error={error}
          />
        )}
      </main>
    </>
  )
}
