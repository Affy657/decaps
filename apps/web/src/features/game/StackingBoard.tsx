import { useEffect, useEffectEvent, useRef } from 'react'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { playRound } from './playRound'
import type { Round } from './round'
import styles from './StackingBoard.module.css'

type StackingBoardProps = {
  readonly onStart: () => void
  readonly onChange: (round: Round) => void
  readonly onEnd: (capCount: number) => void
}

export function StackingBoard(props: StackingBoardProps) {
  const { game: texts } = usePageTexts()
  const canvas = useRef<HTMLCanvasElement>(null)
  const onStart = useEffectEvent(props.onStart)
  const onChange = useEffectEvent(props.onChange)
  const onEnd = useEffectEvent(props.onEnd)
  const { spared } = texts

  useEffect(() => {
    if (canvas.current === null) return undefined
    return playRound(canvas.current, {
      spared,
      onStart: () => onStart(),
      onChange: (round) => onChange(round),
      onEnd: (capCount) => onEnd(capCount),
    })
  }, [spared])

  return (
    <canvas ref={canvas} className={styles.board}>
      {texts.board}
    </canvas>
  )
}
