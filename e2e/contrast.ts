import type { Page } from '@playwright/test'

type Color = readonly [red: number, green: number, blue: number]

type Area = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

type TextArea = Area & {
  readonly text: string
  readonly color: string
  readonly opacity: number
  readonly minimum: number
}

type PaintedText = Pick<TextArea, 'text' | 'opacity' | 'minimum'> & {
  readonly color: Color
  readonly behind: readonly Color[]
}

type Pictures = {
  readonly areas: readonly TextArea[]
  readonly background: string
  readonly marked: string
}

type WeakText = Pick<TextArea, 'text' | 'minimum'> & {
  readonly contrast: number
}

const IGNORED_SHARE = 0.05
const FEWEST_PIXELS = 8

const paintTextIn = (color: string) =>
  `*, *::before, *::after { -webkit-text-fill-color: ${color} !important; }`

function readTextAreas(): TextArea[] {
  const LARGE = 24
  const LARGE_BOLD = 18.66
  const BOLD = 700

  const minimumFor = ({ fontSize, fontWeight }: CSSStyleDeclaration) => {
    const size = Number.parseFloat(fontSize)
    return size >= LARGE || (size >= LARGE_BOLD && Number(fontWeight) >= BOLD) ? 3 : 4.5
  }

  const opacityOf = (element: Element | null): number =>
    element === null
      ? 1
      : Number(getComputedStyle(element).opacity) * opacityOf(element.parentElement)

  const areasOf = (node: Node): TextArea[] => {
    const element = node.parentElement
    const text = node.textContent?.trim() ?? ''
    if (element === null || text === '' || !element.checkVisibility()) return []
    const range = document.createRange()
    range.selectNodeContents(node)
    const style = getComputedStyle(element)
    return [...range.getClientRects()]
      .filter(({ width, height }) => width > 2 && height > 2)
      .map(({ x, y, width, height }) => ({
        text,
        x: x + window.scrollX,
        y: y + window.scrollY,
        width,
        height,
        color: style.color,
        opacity: opacityOf(element),
        minimum: minimumFor(style),
      }))
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const areas: TextArea[] = []
  while (walker.nextNode()) areas.push(...areasOf(walker.currentNode))
  return areas
}

async function readColors({ areas, background, marked }: Pictures): Promise<PaintedText[]> {
  const [backgroundImage, markedImage] = [new Image(), new Image()]
  backgroundImage.src = `data:image/png;base64,${background}`
  markedImage.src = `data:image/png;base64,${marked}`
  await Promise.all([backgroundImage.decode(), markedImage.decode()])
  const { width: pageWidth, height: pageHeight } = backgroundImage
  const context = new OffscreenCanvas(pageWidth, pageHeight).getContext('2d', {
    willReadFrequently: true,
  })
  if (context === null) throw new Error('No canvas to read the picture')

  const colorsIn = ({ x, y, width, height }: Area) => {
    const { data } = context.getImageData(x, y, Math.ceil(width), Math.ceil(height))
    return Array.from({ length: data.length / 4 }, (_, pixel): Color => {
      const [red = 0, green = 0, blue = 0] = data.subarray(pixel * 4, pixel * 4 + 3)
      return [red, green, blue]
    })
  }
  const textColors = areas.map(({ color }) => {
    context.fillStyle = color
    context.fillRect(0, 0, 1, 1)
    return colorsIn({ x: 0, y: 0, width: 1, height: 1 })[0] ?? [0, 0, 0]
  })
  context.drawImage(markedImage, 0, 0)
  const marks = areas.map((area) => colorsIn(area).map((color) => color.join()))
  context.drawImage(backgroundImage, 0, 0)

  return areas.map((area, index) => ({
    ...area,
    color: textColors[index] ?? [0, 0, 0],
    behind: colorsIn(area).filter((color, pixel) => color.join() !== marks[index]?.[pixel]),
  }))
}

function channel(value: number): number {
  const share = value / 255
  return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
}

function luminance([red, green, blue]: Color): number {
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
}

function contrastBetween(first: Color, second: Color): number {
  const [dark = 0, light = 0] = [luminance(first), luminance(second)].toSorted((a, b) => a - b)
  return (light + 0.05) / (dark + 0.05)
}

function worstContrast({ color, opacity, behind }: PaintedText): number {
  if (behind.length < FEWEST_PIXELS) return Number.POSITIVE_INFINITY
  const contrasts = behind
    .map((back) => {
      const blend = (position: 0 | 1 | 2) =>
        color[position] * opacity + back[position] * (1 - opacity)
      return contrastBetween([blend(0), blend(1), blend(2)], back)
    })
    .toSorted((a, b) => a - b)
  return contrasts[Math.floor(contrasts.length * IGNORED_SHARE)] ?? 0
}

async function photograph(page: Page, textColor: string): Promise<string> {
  const picture = await page.screenshot({
    fullPage: true,
    scale: 'css',
    animations: 'disabled',
    style: paintTextIn(textColor),
  })
  return picture.toString('base64')
}

export async function showWholePage(page: Page): Promise<void> {
  const { width, height } = await page.evaluate(() => ({
    width: window.innerWidth,
    height: document.documentElement.scrollHeight,
  }))
  await page.setViewportSize({ width, height })
}

export async function findWeakTexts(page: Page): Promise<WeakText[]> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const paintedTexts = await page.evaluate(readColors, {
    areas: await page.evaluate(readTextAreas),
    background: await photograph(page, 'transparent'),
    marked: await photograph(page, 'magenta'),
  })
  return paintedTexts
    .map((painted) => ({
      text: painted.text,
      contrast: Math.round(worstContrast(painted) * 100) / 100,
      minimum: painted.minimum,
    }))
    .filter(({ contrast, minimum }) => contrast < minimum)
}
