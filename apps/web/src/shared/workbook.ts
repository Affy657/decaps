import { strToU8, zipSync } from 'fflate'

export type Cell = string | number | Date | null
export type Row = readonly Cell[]
export type WorkbookSheet = { readonly name: string; readonly rows: readonly Row[] }

export const WORKBOOK_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const PACKAGE = 'http://schemas.openxmlformats.org/package/2006'
const DOCUMENT = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const PART = 'application/vnd.openxmlformats-officedocument.spreadsheetml'

const PLAIN = 0
const HEADING = 1
const DAY = 2

const LETTERS = 26
const FIRST_LETTER = 65
const NARROWEST = 12
const WIDEST = 50
const DAY_WIDTH = 12
const MS_PER_DAY = 86_400_000
const FIRST_DAY = Date.UTC(1899, 11, 30)

const FORBIDDEN_SIGN = /[^\t\n\r\u{20}-\u{D7FF}\u{E000}-\u{FFFD}\u{10000}-\u{10FFFF}]/gu
const ENTITIES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
}

const escaped = (text: string) =>
  text.replaceAll(FORBIDDEN_SIGN, '').replaceAll(/[&<>"]/g, (sign) => ENTITIES[sign] ?? sign)

function columnName(column: number): string {
  const letter = String.fromCodePoint(FIRST_LETTER + (column % LETTERS))
  return column < LETTERS ? letter : `${columnName(Math.floor(column / LETTERS) - 1)}${letter}`
}

const dayNumber = (date: Date) =>
  (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - FIRST_DAY) / MS_PER_DAY

class SharedTexts {
  readonly #places = new Map<string, number>()

  placeOf(text: string): number {
    const place = this.#places.get(text) ?? this.#places.size
    this.#places.set(text, place)
    return place
  }

  toXml(): string {
    const items = [...this.#places.keys()].map(
      (text) => `<si><t xml:space="preserve">${escaped(text)}</t></si>`,
    )
    return `${XML}<sst xmlns="${MAIN}">${items.join('')}</sst>`
  }
}

type Place = { readonly name: string; readonly style: number }

function cellXml(cell: Cell, { name, style }: Place, texts: SharedTexts): string {
  if (cell === null) return ''
  if (typeof cell === 'number') return `<c r="${name}" s="${style}"><v>${cell}</v></c>`
  if (cell instanceof Date) return `<c r="${name}" s="${DAY}"><v>${dayNumber(cell)}</v></c>`
  return `<c r="${name}" s="${style}" t="s"><v>${texts.placeOf(cell)}</v></c>`
}

function rowXml(row: Row, index: number, texts: SharedTexts): string {
  const number = index + 1
  const style = index === 0 ? HEADING : PLAIN
  const cells = row.map((cell, column) =>
    cellXml(cell, { name: `${columnName(column)}${number}`, style }, texts),
  )
  return `<row r="${number}">${cells.join('')}</row>`
}

const lengthOf = (cell: Cell) => (cell instanceof Date ? DAY_WIDTH : String(cell ?? '').length)

function columnsXml([headings = [], ...rows]: readonly Row[]): string {
  const columns = headings.map((heading, column) => {
    const longest = rows.reduce(
      (length, row) => Math.max(length, lengthOf(row[column] ?? null)),
      lengthOf(heading),
    )
    const width = Math.min(WIDEST, Math.max(NARROWEST, longest))
    return `<col min="${column + 1}" max="${column + 1}" width="${width}" customWidth="1"/>`
  })
  return `<cols>${columns.join('')}</cols>`
}

function sheetXml({ rows }: WorkbookSheet, texts: SharedTexts): string {
  const lines = rows.map((row, index) => rowXml(row, index, texts))
  return `${XML}<worksheet xmlns="${MAIN}">${columnsXml(rows)}<sheetData>${lines.join('')}</sheetData></worksheet>`
}

const STYLES = `${XML}<styleSheet xmlns="${MAIN}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`

const relationship = (id: string, type: string, target: string) =>
  `<Relationship Id="${id}" Type="${DOCUMENT}/${type}" Target="${target}"/>`

const relationships = (list: readonly string[]) =>
  `${XML}<Relationships xmlns="${PACKAGE}/relationships">${list.join('')}</Relationships>`

const override = (path: string, type: string) =>
  `<Override PartName="/${path}" ContentType="${PART}.${type}+xml"/>`

export function toWorkbook(sheets: readonly WorkbookSheet[]): Uint8Array<ArrayBuffer> {
  const texts = new SharedTexts()
  const parts = sheets.map((sheet, index) => ({
    name: sheet.name,
    number: index + 1,
    file: `worksheets/sheet${index + 1}.xml`,
    xml: sheetXml(sheet, texts),
  }))
  const files: Record<string, string> = {
    '[Content_Types].xml': `${XML}<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>${[
      override('xl/workbook.xml', 'sheet.main'),
      override('xl/styles.xml', 'styles'),
      override('xl/sharedStrings.xml', 'sharedStrings'),
      ...parts.map(({ file }) => override(`xl/${file}`, 'worksheet')),
    ].join('')}</Types>`,
    '_rels/.rels': relationships([relationship('book', 'officeDocument', 'xl/workbook.xml')]),
    'xl/workbook.xml': `${XML}<workbook xmlns="${MAIN}" xmlns:r="${DOCUMENT}"><sheets>${parts
      .map(
        ({ name, number }) =>
          `<sheet name="${escaped(name)}" sheetId="${number}" r:id="sheet${number}"/>`,
      )
      .join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': relationships([
      ...parts.map(({ number, file }) => relationship(`sheet${number}`, 'worksheet', file)),
      relationship('styles', 'styles', 'styles.xml'),
      relationship('texts', 'sharedStrings', 'sharedStrings.xml'),
    ]),
    'xl/styles.xml': STYLES,
    'xl/sharedStrings.xml': texts.toXml(),
    ...Object.fromEntries(parts.map(({ file, xml }) => [`xl/${file}`, xml])),
  }
  return zipSync(
    Object.fromEntries(Object.entries(files).map(([path, content]) => [path, strToU8(content)])),
  )
}
