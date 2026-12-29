import { clsx } from 'clsx'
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

const DRAWN_FORMATS: Record<ContainerKind, BeerFormat> = {
  bottle: 'bottle33',
  can: 'can33',
  keg: 'keg500',
}

type AnswerProps = {
  readonly question: 'container' | 'volume' | 'shape'
  readonly value: string | number
  readonly checked: boolean
  readonly drawing?: BeerFormat | undefined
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
      {drawing !== undefined && (
        <span className={styles.drawing}>
          <FormatIcon format={drawing} />
        </span>
      )}
      {children}
    </label>
  )
}

type StageProps = {
  readonly format: BeerFormat | null
  readonly drawing: BeerFormat
}

function Stage({ format, drawing }: StageProps) {
  const { beer } = useTexts()
  return (
    <div className={styles.stage}>
      <span key={drawing} className={styles.large}>
        <FormatIcon format={drawing} />
      </span>
      {format !== null && (
        <p className={styles.name}>
          <strong>{beer.volume(volumeOf(format))}</strong>
          {beer.formatKinds[FORMAT_KINDS[format]]}
        </p>
      )}
    </div>
  )
}

type VolumesProps = {
  readonly container: ContainerKind
  readonly chosen: number | null
  readonly readOnly: boolean
  readonly onChoose: (volume: number) => void
}

function Volumes({ container, chosen, readOnly, onChoose }: VolumesProps) {
  const { beer, whichFormat } = useTexts()
  const listRef = useRef<HTMLFieldSetElement>(null)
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
  readonly staged?: boolean
  readonly readOnly?: boolean
  readonly onChange: (format: BeerFormat | null) => void
}

export function FormatPicker({
  format,
  startsWith = 'bottle',
  staged = false,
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
      {staged && <Stage format={format} drawing={format ?? DRAWN_FORMATS[container]} />}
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
            drawing={staged ? undefined : DRAWN_FORMATS[kind]}
            onChoose={() => showContainer(kind)}
          >
            {beer.formatKinds[kind]}
          </Answer>
        ))}
      </fieldset>
      <Volumes
        key={container}
        container={container}
        chosen={volume}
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
