import { type Demo, money, positions } from '../order'
import { Icon } from './Icon'

export function Invoice({ demo }: { demo: Demo }) {
  const { invoice, payment, total, count } = demo
  return (
    <section className="panel invoice" aria-labelledby="invoice-title">
      <div className="invoice-head">
        <h2 id="invoice-title">
          <Icon name="file" size={20} />
          {invoice ? 'Счёт ' + invoice.number : 'Счёт ещё не готов'}
        </h2>
        {payment === 'unpaid' && <span className="unpaid">Не оплачен</span>}
      </div>
      {total === null ? (
        <p className="unknown">Сумма пока неизвестна</p>
      ) : (
        <>
          {!invoice && <p className="estimate">Предварительно</p>}
          <div className="bill">
            <strong className="amount">{money(total)}</strong>
            <span>за {positions(count)}</span>
          </div>
        </>
      )}
      {invoice ? (
        <>
          <p className="disclaimer">Тройник пока не входит в счёт. Когда узнаем цену, сумма заявки может измениться.</p>
          <a className="download" href={import.meta.env.BASE_URL + 'materials/' + invoice.filename}
            download={invoice.filename}>
            Скачать счёт <span>PDF</span> <Icon name="download" size={20} />
          </a>
          {invoice.isTraining && <p className="training">Учебный счёт. Оплачивать не нужно.</p>}
        </>
      ) : (
        <p className="invoice-hint">{total === null
          ? 'Укажем стоимость, когда найдём первые товары. Счёт можно будет скачать здесь.'
          : 'Пока в сумму входят только подобранные товары. От вас сейчас ничего не требуется.'}</p>
      )}
    </section>
  )
}
