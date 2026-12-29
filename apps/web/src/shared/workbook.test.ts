import { strFromU8, unzipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { toWorkbook, type Cell } from './workbook'

function partsOf(rows: readonly (readonly Cell[])[]) {
  const parts = unzipSync(toWorkbook([{ name: 'Collection', rows }]))
  return (path: string) => {
    const content = parts[path]
    if (content === undefined) throw new Error(`The workbook has no ${path}.`)
    return new DOMParser().parseFromString(strFromU8(content), 'application/xml')
  }
}

function cellsOf(rows: readonly (readonly Cell[])[]) {
  const part = partsOf(rows)
  const texts = [...part('xl/sharedStrings.xml').querySelectorAll('t')].map((t) => t.textContent)
  return [...part('xl/worksheets/sheet1.xml').querySelectorAll('c')].map((cell) => {
    const value = Number(cell.querySelector('v')?.textContent)
    return {
      place: cell.getAttribute('r'),
      value: cell.getAttribute('t') === 's' ? texts[value] : value,
      style: cell.getAttribute('s'),
    }
  })
}

const HEADINGS = ['Nom', 'Note']

describe('a workbook', () => {
  it('names each sheet', () => {
    const parts = unzipSync(
      toWorkbook([
        { name: 'Profil', rows: [['Pseudo']] },
        { name: 'Goûts & notes', rows: [['Nom']] },
      ]),
    )
    const book = new DOMParser().parseFromString(
      strFromU8(parts['xl/workbook.xml'] ?? new Uint8Array()),
      'application/xml',
    )
    const names = [...book.querySelectorAll('sheet')].map((sheet) => sheet.getAttribute('name'))
    expect(names).toEqual(['Profil', 'Goûts & notes'])
    expect(Object.keys(parts)).toContain('xl/worksheets/sheet2.xml')
  })

  it('keeps texts and numbers in their place, and leaves out an empty cell', () => {
    const cells = cellsOf([HEADINGS, ['Songe Creux', 4.5], [null, 3]])
    expect(cells.map(({ place, value }) => [place, value])).toEqual([
      ['A1', 'Nom'],
      ['B1', 'Note'],
      ['A2', 'Songe Creux'],
      ['B2', 4.5],
      ['B3', 3],
    ])
  })

  it('goes past the twenty-sixth column', () => {
    const cells = cellsOf([Array.from({ length: 28 }, (_, place) => place)])
    expect(cells.slice(25).map(({ place }) => place)).toEqual(['Z1', 'AA1', 'AB1'])
  })

  it('keeps every sign of a text, and drops the ones that a file cannot hold', () => {
    const text = ' <b>"L’été" & =1+1</b> ]]>\nÀ la\u0000 mousse\u000B 🍺 '
    const [cell] = cellsOf([[text]])
    expect(cell?.value).toBe(' <b>"L’été" & =1+1</b> ]]>\nÀ la mousse 🍺 ')
  })

  it('gives a day as a date of the calendar, even late in the evening', () => {
    const cells = cellsOf([['Jour'], [new Date(2026, 11, 28, 23, 59)], [new Date(2026, 11, 28)]])
    expect(cells.slice(1).map(({ value }) => value)).toEqual([46_384, 46_384])
    const styles = new Set(cells.map(({ style }) => style))
    expect(styles.size).toBe(2)
  })

  it('gives a column the width of its longest text, up to a limit', () => {
    const sheet = partsOf([
      ['Nom', 'Note'],
      ['x'.repeat(200), 4],
    ])('xl/worksheets/sheet1.xml')
    const widths = [...sheet.querySelectorAll('col')].map((column) => column.getAttribute('width'))
    expect(widths).toEqual(['50', '12'])
  })
})
