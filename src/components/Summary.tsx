import { useState } from 'react'
import { positions, steps, type Demo, type Stage } from '../order'
import tee from '../assets/tee.svg'
import { Icon } from './Icon'

function Steps({ stage }: { stage: Stage }) {
  const [open, setOpen] = useState(false)
  const state = (index: number) => index + 1 < stage ? 'done' : index + 1 === stage ? 'current' : 'future'
  return (
    <div className="progress">
      <button className="step-toggle" aria-expanded={open} aria-controls="stage-list"
        onClick={() => setOpen(!open)}>
        <span className="bars" aria-hidden="true">
          {steps.map((label, index) => <span key={label} className={state(index)} />)}
        </span>
        <span>Этап {stage} из {steps.length}&nbsp; ·&nbsp; {steps[stage - 1]}</span>
        <Icon name="down" />
      </button>
      <ol id="stage-list" className={'steps' + (open ? ' expanded' : '')} aria-label="Этапы обработки">
        {steps.map((label, index) => {
          const status = state(index)
          return (
            <li className={status} key={label} aria-current={status === 'current' ? 'step' : undefined}>
              <span className="dot" aria-hidden="true">
                {status === 'done' && <Icon name="check" size={13} />}
              </span>
              <span className="sr-only">{status === 'done' ? 'Пройдено. ' : status === 'future' ? 'Впереди. ' : ''}</span>
              {label}
            </li>
          )
        })}
      </ol>
      {open && <p className="future-note">Когда подберём последний товар, можно будет сверить обновлённое предложение.</p>}
    </div>
  )
}

export function Summary({ demo, onJump }: { demo: Demo, onJump: (id: number) => void }) {
  const { stage, count, items } = demo
  const remaining = items.length - count
  const exception = stage === 3 && items.find(row => row.status === 'pending')
  return (
    <section className="panel summary" aria-labelledby="progress-title">
      <Steps stage={stage} />
      <div className="summary-body">
        <div className="summary-text">
          <h2 id="progress-title">Подобрано {count} из {positions(items.length)}</h2>
          {stage === 1 && <p>Заявку получили. Дальше проверим список и начнём подбор. От вас пока ничего не требуется.</p>}
          {stage === 2 && <p>Подбираем ещё {positions(remaining)}. Когда подготовим счёт, он появится здесь.</p>}
          {stage === 3 && (
            <p><span className="desktop-intro">Можно сверить товары со счётом. </span>По тройнику уточняем цену и срок. <span className="no-action">Пока ничего делать не&nbsp;нужно.</span></p>
          )}
        </div>
        {exception ? (
          <>
            <div className="exception">
              <strong>{exception.clientName}<span className="exception-qty">&nbsp; ·&nbsp; {exception.quantity}&nbsp;{exception.unit}</span></strong>
              <button onClick={() => onJump(exception.id)}>К позиции {exception.id} <Icon name="jump" /></button>
            </div>
            <div className="drawing" aria-hidden="true"><img src={tee} alt="" /></div>
          </>
        ) : (
          <p className="next">{stage === 1
            ? 'В списке ниже можно проверить названия и количество товаров.'
            : 'Уже можно сверить первые предложения с вашей заявкой.'}</p>
        )}
      </div>
    </section>
  )
}
