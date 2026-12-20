import { useState } from 'react'
import { flushSync } from 'react-dom'
import { createDemo, steps, type Stage } from './order'
import { Header, Payer } from './components/Header'
import { Summary } from './components/Summary'
import { Invoice } from './components/Invoice'
import { Products, type View } from './components/Products'

function Cabinet({ stage }: { stage: Stage }) {
  const demo = createDemo(stage)
  const [view, setView] = useState<View>('request')
  const [expanded, setExpanded] = useState(['pending'])

  function toggleGroup(key: string) {
    setExpanded(list => list.includes(key) ? list.filter(value => value !== key) : [...list, key])
  }

  function jump(id: number) {
    // Раскрытая группа должна появиться в DOM до переноса фокуса.
    if (view === 'eta' && !expanded.includes('pending')) {
      flushSync(() => toggleGroup('pending'))
    }
    const row = document.getElementById('line-' + id)
    if (!row) return
    row.focus({ preventScroll: true })
    row.scrollIntoView({ block: 'center' })
    row.classList.add('highlight')
    window.setTimeout(() => row.classList.remove('highlight'), 2100)
  }

  return (
    <>
      <div className="panels">
        <Summary demo={demo} onJump={jump} />
        <Invoice demo={demo} />
      </div>
      <Products demo={demo} view={view} onView={setView} expanded={expanded} onExpand={toggleGroup} />
    </>
  )
}

export function App() {
  const [stage, setStage] = useState<Stage>(3)

  function showStage(value: Stage) {
    setStage(value)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <>
      <Header stage={stage} onChange={showStage} />
      <main className="container">
        <Payer />
        <div className="sr-only" role="status">Этап {stage} из {steps.length}. {steps[stage - 1]}.</div>
        <Cabinet key={stage} stage={stage} />
      </main>
    </>
  )
}
