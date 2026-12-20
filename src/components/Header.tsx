import { useState } from 'react'
import { order, steps, type Stage } from '../order'
import { Icon } from './Icon'

export function Header({ stage, onChange }: { stage: Stage, onChange: (value: Stage) => void }) {
  return (
    <header className="top">
      <div className="container top-inner">
        <div className="brand">
          <img width="32" height="32" src={import.meta.env.BASE_URL + 'mark.svg'} alt="" />
          Комплект
        </div>
        <span className="caption">Кабинет покупателя</span>
        <label className="picker">
          <span>Демо<span className="picker-extra"> этапов</span></span>
          <span className="picker-value" aria-hidden="true">{steps[stage - 1]}</span>
          <Icon name="down" />
          <select aria-label="Демо, этап обработки заявки" value={stage}
            onChange={event => onChange(Number(event.target.value) as Stage)}>
            {steps.slice(0, 3).map((label, index) =>
              <option key={label} value={index + 1}>{label}</option>,
            )}
          </select>
        </label>
      </div>
    </header>
  )
}

export function Payer() {
  const [open, setOpen] = useState(false)
  const { payer, number } = order
  return (
    <section className="identity" aria-labelledby="order-title">
      <div className="identity-top">
        <h1 id="order-title" tabIndex={-1}>Заявка №&nbsp;{number}</h1>
        <div className="payer">
          <span><span className="sr-only">Плательщик </span>{payer.name}</span>
          <button aria-expanded={open} aria-controls="details" onClick={() => setOpen(!open)}>
            Реквизиты <Icon name="down" />
          </button>
        </div>
      </div>
      <div className="details panel" id="details" hidden={!open}>
        <dl>
          <div><dt>ИНН</dt><dd>{payer.inn}</dd></div>
          <div><dt>КПП</dt><dd>{payer.kpp}</dd></div>
          <div><dt>Адрес</dt><dd>{payer.address}</dd></div>
          <div><dt>Электронная почта</dt><dd>{payer.email}</dd></div>
        </dl>
        <p>{payer.note}</p>
      </div>
    </section>
  )
}
