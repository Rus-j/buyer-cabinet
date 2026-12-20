import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import source from '../src/data/order.json'
import { createDemo, groupByEta, money, order, readOrder, totals } from '../src/order'

describe('Заявка покупателя', () => {
  it.each([
    [1, 0, null], [2, 3, 5_018_400], [3, 9, 13_178_600],
  ] as const)('этап %i', (stage, count, total) => {
    const demo = createDemo(stage)
    expect(demo).toMatchObject({ count, total })
    expect(demo.items.map(row => row.id)).toEqual(source.items.map(row => row.id))
    expect(demo.invoice).toEqual(stage === 3 ? source.invoice : null)
    expect(demo.payment).toBe(stage === 3 ? 'unpaid' : null)
    expect(demo.items.slice(0, count)).toEqual(source.items.slice(0, count))
    for (const row of demo.items.slice(count)) {
      expect(row).toMatchObject({
        status: 'pending', supplierName: null, supplierSku: null,
        unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null,
      })
    }
  })

  it('переходы между примерами сохраняют все исходные поля', () => {
    const before = structuredClone(source)
    createDemo(2)
    createDemo(1)
    expect(createDemo(3).items).toEqual(before.items)
    expect(order.payer.inn).toBe('0000000000')
    expect(order.payer.kpp).toBe('000000000')
  })

  it('вычисляет сумму по строкам и обнаруживает расхождения с заявкой', () => {
    const copy = structuredClone(source)
    const first = copy.items[0]
    first.unitPriceKopecks = first.unitPriceKopecks! + 100
    expect(() => readOrder(copy)).toThrow('позиции № 1')
    first.lineTotalKopecks = first.unitPriceKopecks * first.quantity
    expect(() => readOrder(copy)).toThrow('сумма')
    copy.totalKopecks += 800
    expect(createDemo(3, readOrder(copy)).total).toBe(source.totalKopecks + 800)
  })

  it.each(['unitPriceKopecks', 'lineTotalKopecks'] as const)('отклоняет 0 вместо null в %s', field => {
    const copy = structuredClone(source)
    copy.items[9][field] = 0
    expect(() => readOrder(copy)).toThrow('ожидающей позиции № 10')
  })

  it('сохраняет сроки, номера, количество и подытоги', () => {
    const groups = groupByEta(createDemo(3))
    expect(groups.map(g => [g.label, g.rows.map(r => r.id), g.total])).toEqual([
      ['2-3 рабочих дня', [1, 2, 3, 4, 5, 6, 7], 6_584_400],
      ['5-7 рабочих дней', [8, 9], 6_594_200],
      ['Без предложения', [10], null],
    ])
  })

  it('до начала подбора все десять позиций ждут предложения без суммы', () => {
    const groups = groupByEta(createDemo(1))
    expect(groups).toHaveLength(1)
    expect(groups[0]).toMatchObject({ label: 'Ожидают подбора', count: 0, total: null })
    expect(groups[0].rows.map(row => row.id)).toEqual(source.items.map(row => row.id))
  })

  it('из семи позиций без предложения на следующем этапе остаётся тройник', () => {
    const groups = groupByEta(createDemo(2))
    expect(groups.map(g => g.total)).toEqual([5_018_400, null])
    expect(groups[1].rows.map(row => row.id)).toEqual([4, 5, 6, 7, 8, 9, 10])
    const pending = groupByEta(createDemo(3)).find(group => group.key === 'pending')
    expect(pending?.rows.map(row => row.id)).toEqual([10])
  })

  it('различает неизвестный срок отгрузки и отсутствие цены', () => {
    const demo = structuredClone(createDemo(2))
    demo.items[0].shippingEta = null
    const groups = groupByEta(demo)
    expect(groups.find(g => g.key === 'unknown')).toMatchObject({ label: 'Уточняем срок', total: 1_630_400 })
    expect(groups.find(g => g.key === 'pending')).toMatchObject({ label: 'Без предложения', total: null })
    expect(totals(demo.items).total).toBe(5_018_400)
  })

  it('отображает копейки только при необходимости', () => {
    expect(money(13_178_600)).toBe('131 786 ₽')
    expect(money(1250)).toBe('12,50 ₽')
    expect(money(0)).toBe('0 ₽')
  })

  it('сверяет учебный документ побайтно по контрольной сумме', () => {
    const pdf = readFileSync('public/materials/' + order.invoice.filename)
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
    expect(createHash('sha256').update(pdf).digest('hex')).toBe(
      '2ef1a0789df8505bd1e3615409a79b0af3f1978f07ba7931021730a383d8c7fd',
    )
  })
})
