import { useEffect, useEffectEvent, useRef } from 'react'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { playRound } from './playRound'
import type { Round } from './round'
import styles from './StackingBoard.module.css'

type StackingBoardProps = {
  readonly record: number
  readonly startsAtOnce: boolean
  readonly onStart: () => void
  readonly onPause: () => void
  readonly onChange: (round: Round) => void
  readonly onEnd: () => void
}

export function StackingBoard({ record, startsAtOnce, ...props }: StackingBoardProps) {
  const { game: texts } = usePageTexts()
  const canvas = useRef<HTMLCanvasElement>(null)
  const onStart = useEffectEvent(props.onStart)
  const onPause = useEffectEvent(props.onPause)
  const onChange = useEffectEvent(props.onChange)
  const onEnd = useEffectEvent(props.onEnd)

  useEffect(() => {
    if (canvas.current === null) return undefined
    return playRound(canvas.current, {
      words: {
        spared: texts.spared,
        beaten: texts.beaten,
        record: texts.recordLine(record),
        ...texts.surprises,
      },
      record,
      startsAtOnce,
      onStart: () => onStart(),
      onPause: () => onPause(),
      onChange: (round) => onChange(round),
      onEnd: () => onEnd(),
    })
  }, [texts, record, startsAtOnce])

  return (
    <canvas ref={canvas} className={styles.board}>
      {texts.board}
    </canvas>
  )
}
