import { clsx } from 'clsx'
import { Ellipsis } from 'lucide-react'
import { useRef, useState, type ReactNode, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { CoveringRadio } from '@/shared/components/CoveringRadio/CoveringRadio'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import {
  CONTAINER_KINDS,
  containerOf,
  FORMAT_KINDS,
  volumeOf,
  type BeerFormat,
  type ContainerKind,
} from '@/shared/domain/format'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import { formatsOf, isUsual, usualVolumesOf, volumesOf } from './formatChoices'
import styles from './FormatPicker.module.css'

const FULL_HEIGHT_VOLUMES: Record<ContainerKind, number> = { bottle: 100, can: 100, keg: 3000 }

const heightOf = (format: BeerFormat) =>
  Math.min(1, Math.cbrt(volumeOf(format) / FULL_HEIGHT_VOLUMES[containerOf(format)]))

type AnswerProps = {
  readonly question: 'container' | 'volume' | 'shape'
  readonly value: string | number
  readonly checked: boolean
  readonly drawing?: BeerFormat | null | undefined
  readonly onChoose: () => void
  readonly children: ReactNode
}

function Answer({ question, value, checked, drawing, onChoose, children }: AnswerProps) {
  const choose = () => {
    vibrate('tap')
    onChoose()
  }
  return (
    <label className={clsx(styles.answer, styles[question])}>
      <CoveringRadio name={question} value={value} checked={checked} onChange={choose} />
      {drawing && (
        <span className={styles.drawing} style={{ '--drawing-ratio': heightOf(drawing) }}>
          <FormatIcon format={drawing} />
        </span>
      )}
      {children}
    </label>
  )
}

type VolumesProps = {
  readonly container: ContainerKind
  readonly format: BeerFormat | null
  readonly readOnly: boolean
  readonly onChoose: (volume: number) => void
}

function Volumes({ container, format, readOnly, onChoose }: VolumesProps) {
  const { beer, whichFormat } = useTexts()
  const listRef = useRef<HTMLFieldSetElement>(null)
  const chosen = format === null ? null : volumeOf(format)
  const [isUnfolded, setIsUnfolded] = useState(chosen !== null && !isUsual(container, chosen))
  const all = volumesOf(container)
  const usual = usualVolumesOf(container)
  const hiddenCount = isUnfolded ? 0 : all.length - usual.length
  const unfold = () => {
    vibrate('tap')
    flushSync(() => setIsUnfolded(true))
    const firstRare = all.find((volume) => !usual.includes(volume))
    listRef.current?.querySelector<HTMLElement>(`[value="${firstRare}"]`)?.focus()
  }
  return (
    <fieldset
      ref={listRef}
      className={styles.volumes}
      aria-label={whichFormat.volume}
      disabled={readOnly}
    >
      {(isUnfolded ? all : usual).map((volume) => (
        <Answer
          key={volume}
          question="volume"
          value={volume}
          checked={volume === chosen}
          drawing={volume === chosen ? format : formatsOf(container, volume)[0]}
          onChoose={() => onChoose(volume)}
        >
          {beer.volume(volume)}
        </Answer>
      ))}
      {hiddenCount > 0 && (
        <button
          type="button"
          className={clsx(styles.answer, styles.others)}
          aria-label={whichFormat.otherVolumes(hiddenCount)}
          onClick={unfold}
        >
          <Ellipsis className={styles.dots} aria-hidden="true" />
          {whichFormat.others}
        </button>
      )}
    </fieldset>
  )
}

type ShapesProps = {
  readonly ref: Ref<HTMLFieldSetElement>
  readonly shapes: readonly BeerFormat[]
  readonly chosen: BeerFormat | null
  readonly readOnly: boolean
  readonly onChoose: (format: BeerFormat) => void
}

function Shapes({ ref, shapes, chosen, readOnly, onChoose }: ShapesProps) {
  const { whichFormat } = useTexts()
  return (
    <fieldset
      ref={ref}
      className={styles.shapes}
      aria-label={whichFormat.shape}
      disabled={readOnly}
    >
      {shapes.map((shape) => (
        <Answer
          key={shape}
          question="shape"
          value={shape}
          checked={shape === chosen}
          drawing={shape}
          onChoose={() => onChoose(shape)}
        >
          {whichFormat.shapes[FORMAT_KINDS[shape]]}
        </Answer>
      ))}
    </fieldset>
  )
}

type FormatPickerProps = {
  readonly format: BeerFormat | null
  readonly startsWith?: ContainerKind
  readonly readOnly?: boolean
  readonly onChange: (format: BeerFormat | null) => void
}

export function FormatPicker({
  format,
  startsWith = 'bottle',
  readOnly = false,
  onChange,
}: FormatPickerProps) {
  const { beer, whichFormat } = useTexts()
  const shapesRef = useRef<HTMLFieldSetElement>(null)
  const [container, setContainer] = useState(format === null ? startsWith : containerOf(format))
  const volume = format === null ? null : volumeOf(format)
  const shapes = volume === null ? [] : formatsOf(container, volume)

  const showContainer = (shown: ContainerKind) => {
    setContainer(shown)
    onChange(null)
  }
  const chooseVolume = (chosen: number) => {
    flushSync(() => onChange(formatsOf(container, chosen)[0] ?? null))
    shapesRef.current?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <div className={styles.picker}>
      <fieldset
        className={styles.containers}
        aria-label={whichFormat.container}
        disabled={readOnly}
      >
        {CONTAINER_KINDS.map((kind) => (
          <Answer
            key={kind}
            question="container"
            value={kind}
            checked={kind === container}
            onChoose={() => showContainer(kind)}
          >
            {beer.formatKinds[kind]}
          </Answer>
        ))}
      </fieldset>
      <Volumes
        key={container}
        container={container}
        format={format}
        readOnly={readOnly}
        onChoose={chooseVolume}
      />
      {shapes.length > 1 && (
        <Shapes
          ref={shapesRef}
          shapes={shapes}
          chosen={format}
          readOnly={readOnly}
          onChoose={onChange}
        />
      )}
    </div>
  )
}
