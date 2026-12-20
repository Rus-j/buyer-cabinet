import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { groupByEta, money, positions, type Demo, type Line, type Matched } from '../order'
import { Icon } from './Icon'

export type View = 'request' | 'eta'

interface ProductProps {
  demo: Demo
  view: View
  onView: (mode: View) => void
  expanded: string[]
  onExpand: (key: string) => void
}

function productName(name: string) {
  // Число и единица длины переносятся вместе.
  return name.replace(/(\d) (мм|м)$/u, '$1\u00a0$2')
}

function Offer({ row }: { row: Matched }) {
  const eta = row.shippingEta?.replace(' после оплаты', '').replace(/рабочих|рабочие/, 'раб.')
  return (
    <>
      <td className="offer">
        <div className="offer-content">
          <div className="offer-label">
            <span className="card-only">Предложение поставщика</span>
            <span className="sku">{row.supplierSku}</span>
          </div>
          <strong>{productName(row.supplierName)}</strong>
        </div>
      </td>
      <td className="quantity">{row.quantity}&nbsp;{row.unit}</td>
      <td className="unit-price"><span className="card-only">{row.quantity} × </span>{money(row.unitPriceKopecks)}</td>
      <td className="subtotal">{money(row.lineTotalKopecks)}</td>
      <td className="eta">
        <span className="wide-only">{eta || 'Уточняем срок'}</span>
        <span className="card-only">{eta ? 'Отгрузка через ' + eta + ' после\u00a0оплаты' : 'Уточняем срок отгрузки'}</span>
      </td>
    </>
  )
}

function PendingOffer({ demo }: { demo: Demo }) {
  return (
    <td colSpan={5} className="waiting">
      <strong><Icon name="clock" />{demo.stage === 1 ? 'Ожидает подбора' : 'Подбираем товар'}</strong>
      <p>Цена и срок пока неизвестны.{demo.invoice && <> Тройник не входит в счёт и сумму за {positions(demo.count)}.</>}</p>
    </td>
  )
}

function Lines({ rows, demo, label }: { rows: Line[], demo: Demo, label: string }) {
  return (
    <div className="line-list">
      <table aria-label={label}>
        <colgroup>
          <col className="number-col" /><col className="request-col" /><col className="offer-col" />
          <col className="qty-col" /><col className="price-col" /><col className="total-col" /><col />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">№</th><th scope="col">Вы запросили</th><th scope="col">Предложение поставщика</th>
            <th scope="col">Кол-во</th><th scope="col">Цена за шт.</th><th scope="col">Сумма</th>
            <th scope="col">Отгрузка <span>после оплаты</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.id} data-row={row.id} className={row.status + (demo.invoice ? ' billed' : '')}
              tabIndex={-1} id={'line-' + row.id}>
              <th scope="row"><span className="card-only">№ </span>{row.id}<span className="card-only">&emsp;/&emsp;Вы запросили</span></th>
              <td className="requested">
                <span>{productName(row.clientName)}</span>
                {row.status === 'matched' ? <Icon name="forward" size={18} />
                  : <span className="quantity">{row.quantity}&nbsp;{row.unit}</span>}
              </td>
              {row.status === 'matched' ? <Offer row={row} /> : <PendingOffer demo={demo} />}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Shipment({ demo, expanded, onExpand }: Pick<ProductProps, 'demo' | 'expanded' | 'onExpand'>) {
  const pendingNote = demo.stage === 1 ? 'Срок пока неизвестен' : demo.invoice ? 'Вне счёта' : 'В подборе'
  return (
    <div className="shipment">
      <h3>Отгрузка после оплаты</h3>
      <p>{demo.stage === 1
        ? 'Сроки отгрузки появятся вместе с предложениями по товарам.'
        : 'Сроки указаны в рабочих днях. Дата доставки пока неизвестна.'}</p>
      {groupByEta(demo).map(({ key, rows, label, total }, index) => {
        const open = expanded.includes(key)
        const id = 'group-' + index
        return (
          <section className="shipment-group" key={key}>
            <h4>
              <button className={'group-toggle panel' + (demo.stage === 1 ? ' awaiting' : '')} aria-expanded={open}
                aria-controls={id} onClick={() => onExpand(key)}>
                <span>{label}<small>{positions(rows.length)}</small></span>
                <span>{total !== null ? money(total) : pendingNote}</span>
                <Icon name="down" />
              </button>
            </h4>
            <div id={id} hidden={!open}>
              {open && <Lines rows={rows} demo={demo} label={'Отгрузка после оплаты. ' + label} />}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function backToTop() {
  document.getElementById('order-title')?.focus({ preventScroll: true })
  window.scrollTo({ top: 0 })
}

export function Products(props: ProductProps) {
  const { demo, view, onView } = props
  const toolbar = useRef<HTMLDivElement>(null)

  function changeView(next: View, button: HTMLButtonElement) {
    if (view === next) return
    button.focus({ preventScroll: true })
    // После замены списка браузер может сам ограничить прокрутку по новой высоте.
    flushSync(() => onView(next))
    const panel = toolbar.current
    const content = panel?.nextElementSibling
    if (!panel || !content) return
    const offset = content.getBoundingClientRect().top - panel.getBoundingClientRect().bottom
    if (offset < 0) window.scrollBy({ top: Math.floor(offset) })
  }

  return (
    <section className="products" aria-labelledby="product-heading">
      <div className="products-head" ref={toolbar}>
        <h2 id="product-heading">Товары <span>{demo.items.length}</span></h2>
        <div className="switch" role="group" aria-label="Группировка товаров">
          <button aria-pressed={view === 'request'} onClick={e => changeView('request', e.currentTarget)}>По заявке</button>
          <button aria-pressed={view === 'eta'} onClick={e => changeView('eta', e.currentTarget)}>По срокам</button>
        </div>
      </div>
      {view === 'request'
        ? <Lines rows={demo.items} demo={demo} label="Товары по заявке" />
        : <Shipment {...props} />}
      <div className="bottom-total">
        {demo.total === null ? 'Сумма пока неизвестна' : (
          <>
            <span>{demo.invoice ? positions(demo.count) + ' в счёте' : 'Предварительно за ' + positions(demo.count)}</span>
            <strong>{money(demo.total)}</strong>
          </>
        )}
      </div>
      <button className="back" onClick={backToTop}>Вернуться к заявке</button>
    </section>
  )
}
