import type { Locator, Page } from '@playwright/test'

type Color = readonly [red: number, green: number, blue: number]

type TextColor = readonly [...Color, alpha: number]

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

type Shade = {
  readonly color: Color
  readonly pixels: number
}

type PaintedText = Pick<TextArea, 'text' | 'opacity' | 'minimum'> & {
  readonly color: TextColor
  readonly shadesBehind: readonly Shade[]
  readonly mostMarked: Color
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
const MARK: Color = [255, 0, 255]

const paintTextIn = (color: string) =>
  `*, *::before, *::after { -webkit-text-fill-color: ${color} !important; }`

function readTextAreas(root: string): TextArea[] {
  const LARGE = 24
  const LARGE_BOLD = 18.66
  const BOLD = 700
  const LINE_HEIGHT = 1.5

  const lineHeightOf = ({ fontSize }: CSSStyleDeclaration) =>
    Number.parseFloat(fontSize) * LINE_HEIGHT

  const minimumFor = ({ fontSize, fontWeight }: CSSStyleDeclaration) => {
    const size = Number.parseFloat(fontSize)
    return size >= LARGE || (size >= LARGE_BOLD && Number(fontWeight) >= BOLD) ? 3 : 4.5
  }

  const opacityOf = (element: Element | null): number =>
    element === null
      ? 1
      : Number(getComputedStyle(element).opacity) * opacityOf(element.parentElement)

  const cutBy = (area: DOMRect, element: Element | null): DOMRect => {
    if (element === null) return area
    const { overflowX, overflowY } = getComputedStyle(element)
    if (overflowX === 'visible' && overflowY === 'visible') {
      return cutBy(area, element.parentElement)
    }
    const box = element.getBoundingClientRect()
    const x = Math.max(area.left, box.left)
    const y = Math.max(area.top, box.top)
    const width = Math.max(0, Math.min(area.right, box.right) - x)
    const height = Math.max(0, Math.min(area.bottom, box.bottom) - y)
    return cutBy(new DOMRect(x, y, width, height), element.parentElement)
  }

  const areasIn = (element: Element, text: string, boxes: Iterable<DOMRect>): TextArea[] => {
    if (text.trim() === '' || !element.checkVisibility({ opacityProperty: true })) return []
    const style = getComputedStyle(element)
    return [...boxes]
      .map((box) => ({ area: cutBy(box, element), wholeHeight: box.height }))
      .filter(({ area, wholeHeight }) => area.width > 2 && area.height > wholeHeight / 2)
      .map(({ area }) => area)
      .map(({ x, y, width, height }) => ({
        text: text.trim(),
        x: x + window.scrollX,
        y: y + window.scrollY,
        width,
        height,
        color: style.color,
        opacity: opacityOf(element),
        minimum: minimumFor(style),
      }))
  }

  const container = document.querySelector(root)
  if (container === null) throw new Error(`Nothing matches ${root}`)
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
  const typed = 'input:not([type="range"], [type="radio"], [type="checkbox"])'
  const areas = [...container.querySelectorAll<HTMLInputElement>(typed)].flatMap((input) => {
    const { x, y, width, height } = input.getBoundingClientRect()
    const style = getComputedStyle(input)
    const start = Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.paddingLeft)
    const end = Number.parseFloat(style.borderRightWidth) + Number.parseFloat(style.paddingRight)
    const line = new DOMRect(
      x + start,
      y + (height - lineHeightOf(style)) / 2,
      width - start - end,
      lineHeightOf(style),
    )
    return areasIn(input, input.value, [line])
  })
  while (walker.nextNode()) {
    const { currentNode } = walker
    const range = document.createRange()
    range.selectNodeContents(currentNode)
    if (currentNode.parentElement !== null) {
      areas.push(
        ...areasIn(currentNode.parentElement, currentNode.nodeValue ?? '', range.getClientRects()),
      )
    }
  }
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
  const textColors = areas.map(({ color }): TextColor => {
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = color
    context.fillRect(0, 0, 1, 1)
    const [red = 0, green = 0, blue = 0, alpha = 0] = context.getImageData(0, 0, 1, 1).data
    return [red, green, blue, alpha / 255]
  })
  context.drawImage(markedImage, 0, 0)
  const marks = areas.map(colorsIn)
  context.drawImage(backgroundImage, 0, 0)

  return areas.map((area, index) => {
    const pixels = colorsIn(area)
      .map((behind, pixel) => ({ behind, marked: marks[index]?.[pixel] ?? behind }))
      .map(({ behind, marked: mark }) => ({
        behind,
        marked: mark,
        distance: Math.hypot(mark[0] - behind[0], mark[1] - behind[1], mark[2] - behind[2]),
      }))
      .filter(({ distance }) => distance > 0)
    const shades = new Map<string, Shade>()
    for (const { behind } of pixels) {
      const shade = shades.get(behind.join())
      shades.set(behind.join(), { color: behind, pixels: (shade?.pixels ?? 0) + 1 })
    }
    const [mostMarked] = pixels.toSorted((a, b) => b.distance - a.distance)
    return {
      ...area,
      color: textColors[index] ?? [0, 0, 0, 0],
      shadesBehind: [...shades.values()],
      mostMarked: mostMarked?.marked ?? [0, 0, 0],
    }
  })
}

function channel(value: number): number {
  const share = value / 255
  return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
}

function luminance([red, green, blue]: Color): number {
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
}

export function contrastBetween(first: Color, second: Color): number {
  const [dark = 0, light = 0] = [luminance(first), luminance(second)].toSorted((a, b) => a - b)
  return (light + 0.05) / (dark + 0.05)
}

function mix(first: Color, second: Color, share: number): Color {
  const at = (position: 0 | 1 | 2) => first[position] * share + second[position] * (1 - share)
  return [at(0), at(1), at(2)]
}

function colorInFadedGroup({ color, opacity, mostMarked }: PaintedText): Color {
  const at = (position: 0 | 1 | 2) =>
    Math.min(Math.max(mostMarked[position] + opacity * (color[position] - MARK[position]), 0), 255)
  return [at(0), at(1), at(2)]
}

function worstContrast(painted: PaintedText): number {
  const { color, opacity, shadesBehind } = painted
  const pixels = shadesBehind.reduce((total, shade) => total + shade.pixels, 0)
  if (pixels < FEWEST_PIXELS) return 0
  const [red, green, blue, alpha] = color
  const text: Color = opacity === 1 ? [red, green, blue] : colorInFadedGroup(painted)
  const contrasts = shadesBehind
    .map((shade) => ({
      contrast: contrastBetween(mix(text, shade.color, alpha), shade.color),
      pixels: shade.pixels,
    }))
    .toSorted((a, b) => a.contrast - b.contrast)
  let ignored = Math.floor(pixels * IGNORED_SHARE)
  const worst = contrasts.find((shade) => {
    ignored -= shade.pixels
    return ignored < 0
  })
  return worst?.contrast ?? 0
}

async function photograph(page: Page, textColor: string): Promise<string> {
  const paint = await page.addStyleTag({ content: paintTextIn(textColor) })
  await waitForPaint(page)
  const picture = await page.screenshot({ fullPage: true, scale: 'css', animations: 'disabled' })
  await paint.evaluate((style) => {
    if (style instanceof Element) style.remove()
  })
  return picture.toString('base64')
}

async function waitForPaint(page: Page): Promise<void> {
  await page.evaluate(async () => {
    for (let frame = 0; frame < 2; frame += 1) {
      await new Promise((resolve) => requestAnimationFrame(resolve))
    }
  })
}

export async function backgroundOf(element: Locator): Promise<Color> {
  const [red = 0, green = 0, blue = 0] = await element.evaluate((painted) => {
    const layers: string[] = []
    for (let layer: Element | null = painted; layer !== null; layer = layer.parentElement) {
      layers.unshift(getComputedStyle(layer).backgroundColor)
    }
    const context = new OffscreenCanvas(1, 1).getContext('2d')
    if (context === null) throw new Error('No canvas to read the color')
    for (const color of layers) {
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
    }
    return [...context.getImageData(0, 0, 1, 1).data]
  })
  return [red, green, blue]
}

const MOST_GROWTHS = 3

export async function showWholePage(page: Page, growths = MOST_GROWTHS): Promise<void> {
  const { width, height } = await page.evaluate(() => ({
    width: window.innerWidth,
    height: document.documentElement.scrollHeight,
  }))
  await page.setViewportSize({ width, height })
  await page.waitForFunction((expected) => window.innerHeight === expected, height)
  await waitForStillLayout(page)
  const isCut = await page.evaluate(
    () => document.documentElement.scrollHeight > window.innerHeight,
  )
  if (isCut && growths > 1) await showWholePage(page, growths - 1)
}

async function waitForStillLayout(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready
    let [before, after] = ['', '']
    do {
      before = after
      await new Promise((resolve) => requestAnimationFrame(resolve))
      after = [...document.querySelectorAll('body *')]
        .map((element) => element.getBoundingClientRect())
        .map(({ x, y, width, height }) => [x, y, width, height].join(' '))
        .join()
    } while (before !== after)
  })
}

export async function findWeakTexts(page: Page, root = 'body'): Promise<WeakText[]> {
  await waitForStillLayout(page)
  const background = await photograph(page, 'transparent')
  const marked = await photograph(page, `rgb(${MARK.join()})`)
  const areas = await page.evaluate(readTextAreas, root)
  const paintedTexts = await page.evaluate(readColors, { areas, background, marked })
  return paintedTexts
    .map((painted) => ({
      text: painted.text,
      contrast: Math.round(worstContrast(painted) * 100) / 100,
      minimum: painted.minimum,
    }))
    .filter(({ contrast, minimum }) => contrast < minimum)
}
