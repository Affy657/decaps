import { clsx } from 'clsx'
import { useId, type ReactNode } from 'react'
import type { BeerColor } from '../../domain/beer'
import { useIsDrawn } from '../../nearby/isDrawn'
import { useBrokenPhoto } from '../../useBrokenPhoto'
import { HardShadow } from '../HardShadow/HardShadow'
import styles from './CrimpedFrame.module.css'

const SQUARE_EDGE =
  'M48.0 4.0Q58.0 -4.0 68.0 4.0Q78.0 -4.0 88.0 4.0Q98.0 -4.0 108.0 4.0Q118.0 -4.0 128.0 4.0Q138.0 -4.0 148.0 4.0Q158.0 -4.0 168.0 4.0Q178.0 -4.0 188.0 4.0Q198.7 -3.9 207.9 5.6Q221.0 2.4 225.3 15.2Q238.5 18.0 236.7 31.4Q247.3 39.7 240.0 51.0Q248.0 61.0 240.0 71.0Q248.0 81.0 240.0 91.0Q248.0 101.0 240.0 111.0Q248.0 121.0 240.0 131.0Q248.0 141.0 240.0 151.0Q248.0 161.0 240.0 171.0Q248.0 181.0 240.0 191.0Q246.9 202.6 235.9 210.4Q237.1 223.9 223.8 226.1Q218.9 238.7 205.9 234.9Q196.5 244.0 186.0 236.0Q176.0 244.0 166.0 236.0Q156.0 244.0 146.0 236.0Q136.0 244.0 126.0 236.0Q116.0 244.0 106.0 236.0Q96.0 244.0 86.0 236.0Q76.0 244.0 66.0 236.0Q56.0 244.0 46.0 236.0Q34.0 242.1 26.9 230.6Q13.4 230.8 12.1 217.4Q-0.2 211.6 4.6 199.0Q-4.0 189.2 4.0 179.0Q-4.0 169.0 4.0 159.0Q-4.0 149.0 4.0 139.0Q-4.0 129.0 4.0 119.0Q-4.0 109.0 4.0 99.0Q-4.0 89.0 4.0 79.0Q-4.0 69.0 4.0 59.0Q-4.0 48.6 4.9 39.0Q0.8 26.2 13.2 21.0Q15.2 7.7 28.7 8.5Q36.3 -2.7 48.0 4.0Z'
const SQUARE_WINDOW =
  'M48.0 13.0Q58.0 5.0 68.0 13.0Q78.0 5.0 88.0 13.0Q98.0 5.0 108.0 13.0Q118.0 5.0 128.0 13.0Q138.0 5.0 148.0 13.0Q158.0 5.0 168.0 13.0Q178.0 5.0 188.0 13.0Q198.9 5.1 208.0 15.1Q221.7 13.5 224.1 27.1Q236.4 33.3 230.9 46.0Q239.0 56.0 231.0 66.0Q239.0 76.0 231.0 86.0Q239.0 96.0 231.0 106.0Q239.0 116.0 231.0 126.0Q239.0 136.0 231.0 146.0Q239.0 156.0 231.0 166.0Q239.0 176.0 231.0 186.0Q238.7 197.2 228.1 205.9Q228.9 219.6 215.2 221.2Q208.3 233.2 196.0 227.0Q186.0 235.0 176.0 227.0Q166.0 235.0 156.0 227.0Q146.0 235.0 136.0 227.0Q126.0 235.0 116.0 227.0Q106.0 235.0 96.0 227.0Q86.0 235.0 76.0 227.0Q66.0 235.0 56.0 227.0Q45.1 234.9 36.0 224.9Q22.3 226.5 19.9 212.9Q7.6 206.7 13.1 194.0Q5.0 184.0 13.0 174.0Q5.0 164.0 13.0 154.0Q5.0 144.0 13.0 134.0Q5.0 124.0 13.0 114.0Q5.0 104.0 13.0 94.0Q5.0 84.0 13.0 74.0Q5.0 64.0 13.0 54.0Q5.3 42.8 15.9 34.1Q15.1 20.4 28.8 18.8Q35.7 6.8 48.0 13.0Z'
const PORTRAIT_EDGE =
  'M28.6 2.6Q34.7 -2.6 40.8 2.6Q47.9 -2.6 54.0 2.6Q61.1 -2.6 67.1 2.6Q73.2 -2.6 80.3 2.6Q86.9 -2.6 93.4 3.9Q101.8 2.1 104.5 11.0Q112.6 13.4 110.4 21.5Q116.6 28.2 111.4 34.7Q116.6 41.7 111.4 47.8Q116.6 54.9 111.4 60.9Q116.6 67.0 111.4 74.1Q116.6 80.1 111.4 87.2Q116.6 93.3 111.4 100.3Q116.6 106.8 110.4 112.5Q112.1 121.6 103.8 123.8Q100.7 132.6 92.5 130.4Q85.8 136.6 79.3 131.4Q73.2 136.6 66.1 131.4Q60.0 136.6 52.9 131.4Q46.9 136.6 40.8 131.4Q33.7 136.6 27.6 131.4Q19.1 135.1 15.0 127.6Q5.8 126.7 5.9 118.1Q-1.5 113.8 2.6 105.4Q-2.6 99.3 2.6 92.3Q-2.6 86.2 2.6 79.1Q-2.6 73.1 2.6 67.0Q-2.6 59.9 2.6 53.9Q-2.6 46.8 2.6 40.7Q-2.6 33.6 2.6 27.6Q-1.4 20.0 6.4 15.0Q6.6 6.5 15.9 5.9Q20.2 -1.5 28.6 2.6Z'
const PORTRAIT_WINDOW =
  'M28.6 7.6Q34.7 2.4 41.8 7.6Q47.9 2.4 55.0 7.6Q61.1 2.4 68.2 7.6Q74.2 2.4 81.3 7.6Q88.3 2.6 94.4 9.6Q103.1 9.3 103.9 18.7Q111.1 23.5 106.4 31.6Q111.6 38.7 106.4 44.8Q111.6 51.8 106.4 57.9Q111.6 65.0 106.4 71.0Q111.6 78.1 106.4 84.2Q111.6 91.3 106.4 97.3Q111.6 104.6 105.8 110.5Q107.3 119.8 98.7 121.6Q94.2 130.1 85.4 126.4Q79.3 131.6 72.2 126.4Q66.1 131.6 59.0 126.4Q52.9 131.6 45.8 126.4Q39.8 131.6 32.7 126.4Q25.7 131.4 19.6 124.4Q10.9 124.7 10.1 115.3Q2.9 110.5 7.6 102.4Q2.4 95.3 7.6 89.2Q2.4 82.2 7.6 76.1Q2.4 69.0 7.6 63.0Q2.4 55.9 7.6 49.8Q2.4 42.7 7.6 36.7Q2.4 29.4 8.2 23.5Q6.7 14.2 15.3 12.4Q19.8 3.9 28.6 7.6Z'

const SHAPES = {
  square: { width: 244, height: 240, edge: SQUARE_EDGE, opening: SQUARE_WINDOW },
  portrait: { width: 114, height: 134, edge: PORTRAIT_EDGE, opening: PORTRAIT_WINDOW },
}
const POUR_FOAM_SHADE = 'M-10 20V-4Q4 -14 18 -5Q34 -15 50 -4Q68 -14 84 -5Q100 -13 126 -4V20Z'
const POUR_FOAM =
  'M-10 14V2Q6 -7 22 3Q40 -6 58 3Q74 -5 90 3Q106 -5 126 2V14Q104 19 84 14Q62 20 40 14Q14 20 -10 14Z'
const STANDING_MARGIN = 0.07
const FRAMES_BEHIND = [
  { scale: 0.8, rise: 0.105 },
  { scale: 0.9, rise: 0.055 },
]

type FrameShape = keyof typeof SHAPES

type CrimpedFrameProps = {
  readonly shape?: FrameShape
  readonly photo?: string | undefined
  readonly cutOut?: boolean
  readonly beerColor?: BeerColor | undefined
  readonly muted?: boolean
  readonly fallback?: ReactNode
  readonly framesBehind?: number
  readonly look?: 'photo' | 'ghost' | 'strongGhost' | 'filling'
  readonly children?: ReactNode
}

type PhotoProps = {
  readonly shape: FrameShape
  readonly source: string | undefined
  readonly watch: (photo: Element | null) => (() => void) | undefined
  readonly cutOut: boolean
}

function Photo({ shape, source, watch, cutOut }: PhotoProps) {
  if (source === undefined) return null
  const { width, height } = SHAPES[shape]
  const margin = cutOut ? height * STANDING_MARGIN : 0
  return (
    <image
      ref={watch}
      href={source}
      y={margin}
      width={width}
      height={height - 2 * margin}
      preserveAspectRatio={cutOut ? 'xMidYMid meet' : 'xMidYMid slice'}
    />
  )
}

function Pour({ shape }: { readonly shape: FrameShape }) {
  const { width, height } = SHAPES[shape]
  return (
    <g className={styles.pour}>
      <rect className={styles.beer} y="12" width={width} height={height} />
      <path className={styles.foamShade} d={POUR_FOAM_SHADE} />
      <path className={styles.foam} d={POUR_FOAM} />
    </g>
  )
}

type WindowProps = {
  readonly opening: string
  readonly beerColor: BeerColor | undefined
  readonly filled: boolean
}

function FrameWindow({ opening, beerColor, filled }: WindowProps) {
  const color = beerColor && { '--frame-color': `var(--frame-${beerColor})` }
  return <path className={clsx(styles.window, filled && styles.filled)} d={opening} style={color} />
}

function placesBehind(shape: FrameShape, count: number): readonly string[] {
  const { width, height } = SHAPES[shape]
  return FRAMES_BEHIND.slice(Math.max(0, FRAMES_BEHIND.length - count)).map(
    ({ scale, rise }) =>
      `translate(${(width * (1 - scale)) / 2} ${-height * rise}) scale(${scale})`,
  )
}

type FramesBehindProps = Pick<WindowProps, 'beerColor'> & {
  readonly shape: FrameShape
  readonly count: number
}

function FramesBehind({ shape, beerColor, count }: FramesBehindProps) {
  const { edge, opening } = SHAPES[shape]
  return placesBehind(shape, count).map((place) => (
    <g key={place} className={styles.behind} transform={place}>
      <path className={styles.edge} d={edge} />
      <FrameWindow opening={opening} beerColor={beerColor} filled />
    </g>
  ))
}

type FrameShadowProps = Pick<FramesBehindProps, 'shape' | 'count'> & {
  readonly box: string
}

function FrameShadow({ shape, count, box }: FrameShadowProps) {
  const { edge } = SHAPES[shape]
  return (
    <HardShadow className={styles.shadow}>
      <svg className={styles.shape} viewBox={box} aria-hidden="true">
        {placesBehind(shape, count).map((place) => (
          <path key={place} d={edge} transform={place} />
        ))}
        <path d={edge} />
      </svg>
    </HardShadow>
  )
}

type DrawnFrameProps = CrimpedFrameProps & Required<Pick<CrimpedFrameProps, 'shape' | 'look'>>

function DrawnFrame({
  shape,
  photo,
  cutOut = false,
  beerColor,
  muted = false,
  fallback,
  framesBehind = 0,
  look,
  children,
}: DrawnFrameProps) {
  const windowId = useId()
  const { isBroken, watch } = useBrokenPhoto(photo)
  const source = isBroken ? undefined : photo
  const { width, height, edge, opening } = SHAPES[shape]
  const box = `0 0 ${width} ${height}`
  return (
    <>
      <FrameShadow shape={shape} count={framesBehind} box={box} />
      <svg className={clsx(styles.shape, muted && styles.muted)} viewBox={box} aria-hidden="true">
        <clipPath id={windowId}>
          <path d={opening} />
        </clipPath>
        <FramesBehind shape={shape} beerColor={beerColor} count={framesBehind} />
        <path className={styles.edge} d={edge} />
        <FrameWindow
          opening={opening}
          beerColor={beerColor}
          filled={(source ?? beerColor) !== undefined}
        />
        <g clipPath={`url(#${windowId})`}>
          {look === 'filling' && <Pour shape={shape} />}
          <Photo shape={shape} source={source} watch={watch} cutOut={cutOut} />
        </g>
      </svg>
      {source === undefined && fallback}
      {children}
    </>
  )
}

export function CrimpedFrame({ shape = 'square', look = 'photo', ...drawing }: CrimpedFrameProps) {
  const isDrawn = useIsDrawn()
  return (
    <span className={clsx(styles.frame, styles[shape], styles[look])}>
      {isDrawn && <DrawnFrame shape={shape} look={look} {...drawing} />}
    </span>
  )
}
