import source from './data/order.json'

type SourceLine = (typeof source.items)[number]

interface RequestLine {
  id: number
  clientName: string
  quantity: number
  unit: string
}

export interface Matched extends RequestLine {
  status: 'matched'
  supplierName: string
  supplierSku: string
  unitPriceKopecks: number
  lineTotalKopecks: number
  shippingEta: string | null
}

export interface Pending extends RequestLine {
  status: 'pending'
  supplierName: null
  supplierSku: null
  unitPriceKopecks: null
  lineTotalKopecks: null
  shippingEta: null
}

export type Line = Matched | Pending
export type Stage = 1 | 2 | 3
export const steps = ['Принята', 'В работе', 'Часть подобрана', 'Подбор завершён'] as const

function pending({ id, clientName, quantity, unit }: RequestLine): Pending {
  return {
    id, clientName, quantity, unit, status: 'pending',
    supplierName: null, supplierSku: null, unitPriceKopecks: null,
    lineTotalKopecks: null, shippingEta: null,
  }
}

function readLine(row: SourceLine): Line {
  const { status, supplierName, supplierSku, unitPriceKopecks, lineTotalKopecks, shippingEta } = row
  if (status === 'pending') {
    if ([supplierName, supplierSku, unitPriceKopecks, lineTotalKopecks, shippingEta].some(v => v !== null)) {
      throw new Error('В ожидающей позиции № ' + row.id + ' есть данные предложения')
    }
    return pending(row)
  }
  if (status !== 'matched' || !supplierName?.trim() || !supplierSku?.trim() ||
      unitPriceKopecks == null || !Number.isSafeInteger(unitPriceKopecks) ||
      lineTotalKopecks == null || !Number.isSafeInteger(lineTotalKopecks) ||
      unitPriceKopecks < 0 || row.quantity * unitPriceKopecks !== lineTotalKopecks) {
    throw new Error('Проверьте предложение и расчёт позиции № ' + row.id)
  }
  return { ...row, status, supplierName, supplierSku, unitPriceKopecks, lineTotalKopecks }
}

export function totals(items: Line[]) {
  const priced = items.filter(row => row.status === 'matched')
  return {
    count: priced.length,
    total: priced.length ? priced.reduce((sum, row) => sum + row.lineTotalKopecks, 0) : null,
  }
}

export function readOrder(data: typeof source) {
  const items = data.items.map(readLine)
  const { count, total } = totals(items)
  if (data.processedCount !== count || data.totalCount !== items.length || data.totalKopecks !== total) {
    throw new Error('Количество или сумма не совпадает с заявкой')
  }
  return { ...data, items }
}

export const order = readOrder(source)

export function createDemo(stage: Stage, data = order) {
  const items = data.items.map(row =>
    stage === 3 || (stage === 2 && row.id <= 3) ? row : pending(row),
  )
  return {
    stage, items, ...totals(items),
    invoice: stage === 3 ? data.invoice : null,
    payment: stage === 3 ? data.paymentStatus : null,
  }
}

export type Demo = ReturnType<typeof createDemo>

// Отдельная группа для оценённых товаров без срока сохраняет их стоимость.
export function groupByEta({ items, stage }: Pick<Demo, 'items' | 'stage'>) {
  const pendingLabel = stage === 1 ? 'Ожидают подбора' : 'Без предложения'
  const groups = new Map<string, Line[]>()
  for (const row of items) {
    const key = row.status === 'pending' ? 'pending' : row.shippingEta || 'unknown'
    const list = groups.get(key) ?? []
    list.push(row)
    groups.set(key, list)
  }
  return Array.from(groups, ([key, rows]) => ({
    key, rows,
    label: key === 'pending' ? pendingLabel : rows[0].shippingEta?.replace(/ после оплаты$/, '') || 'Уточняем срок',
    ...totals(rows),
  }))
}

const currency = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: order.currency, minimumFractionDigits: 0, maximumFractionDigits: 2,
})
const fractions = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: order.currency })
const plural = new Intl.PluralRules('ru-RU')

export function money(kopecks: number) {
  return (kopecks % 100 ? fractions : currency).format(kopecks / 100)
}

export function positions(n: number) {
  const form = plural.select(n)
  return n + ' ' + (form === 'one' ? 'позиция' : form === 'few' ? 'позиции' : 'позиций')
}
