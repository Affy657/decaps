import { ChevronLeft, MoveHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Heart } from '@/features/collection/Heart'
import { useNetworkReturn } from '@/shared/api/useNetworkReturn'
import { findNetwork } from '@/shared/api/findNetwork'
import { Button } from '@/shared/components/Button/Button'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './GamePage.module.css'
import { keepRecord, readRecord } from './record'
import { capCountOf, FIRST_CAP, LIVES, type Round } from './round'
import { StackingBoard } from './StackingBoard'

type Ending = {
  readonly tallest: number
  readonly record: number
}

type Waiting = 'ready' | 'paused' | null

const FULL_LIVES = Array.from({ length: LIVES }, (_, place) => place)
const FOAM_TILES = [1, 2, 3, 4, 5]
const NEW_ROUND = { capCount: FIRST_CAP, tallest: FIRST_CAP, lives: LIVES }

function Lives({ lives }: { readonly lives: number }) {
  const { game: texts } = usePageTexts()
  return (
    <span className={styles.lives} role="img" aria-label={texts.lives(lives)}>
      {FULL_LIVES.map((place) => (
        <span key={place} className={styles.life} data-lost={place >= lives || undefined}>
          <Heart />
        </span>
      ))}
    </span>
  )
}

type GameOverProps = Ending & {
  readonly onPlay: () => void
  readonly onLeave: () => void
}

function GameOver({ tallest, record, onPlay, onLeave }: GameOverProps) {
  const { game: texts } = usePageTexts()
  const title = useRef<HTMLHeadingElement>(null)
  const isRecord = tallest > record

  useEffect(() => title.current?.focus(), [])

  return (
    <div className={styles.over}>
      <FoamPanel>
        <h2 ref={title} tabIndex={-1} className={styles.verdict}>
          {isRecord ? texts.newRecord : texts.over}
        </h2>
        <p className={styles.result}>
          {texts.result(tallest)}
          {!isRecord && ` ${texts.record(record)}`}
        </p>
        <div className={styles.actions}>
          <Button fullWidth onClick={onPlay}>
            {texts.again}
          </Button>
          <Button variant="ghost" fullWidth onClick={onLeave}>
            {texts.stop}
          </Button>
        </div>
      </FoamPanel>
    </div>
  )
}

export function GamePage() {
  const { common } = useTexts()
  const { game: texts } = usePageTexts()
  const goBack = useGoBack(PATHS.app)
  const isNetworkBack = useNetworkReturn()
  const [attempt, setAttempt] = useState(0)
  const [waiting, setWaiting] = useState<Waiting>('ready')
  const [record, setRecord] = useState(readRecord)
  const [score, setScore] = useState(NEW_ROUND)
  const [ending, setEnding] = useState<Ending | null>(null)

  const count = (round: Round) => {
    const { tallest, lives } = round
    if (tallest > readRecord()) keepRecord(tallest)
    setScore({ capCount: capCountOf(round), tallest, lives })
  }
  const end = () => {
    setEnding({ tallest: score.tallest, record })
    void findNetwork()
  }
  const playAgain = () => {
    setAttempt(attempt + 1)
    setRecord(readRecord())
    setScore(NEW_ROUND)
    setEnding(null)
  }

  return (
    <main className={styles.game}>
      <Bubbles moving />
      <StackingBoard
        key={attempt}
        record={record}
        startsAtOnce={attempt > 0}
        onStart={() => setWaiting(null)}
        onPause={() => setWaiting('paused')}
        onChange={count}
        onEnd={end}
      />
      <div className={styles.ground}>
        {FOAM_TILES.map((tile) => (
          <div key={tile} className={styles.foam}>
            <FoamEdge />
          </div>
        ))}
        {waiting !== null && <MoveHorizontal className={styles.slide} aria-hidden="true" />}
      </div>
      <div className={styles.top}>
        <PageHeader
          title={texts.capCount(score.capCount)}
          start={
            <IconButton
              icon={ChevronLeft}
              ariaLabel={common.back}
              variant="highlighted"
              onClick={goBack}
            />
          }
        >
          <Lives lives={score.lives} />
        </PageHeader>
        {isNetworkBack && (
          <Button className={styles.network} onClick={goBack}>
            {texts.networkBack}
          </Button>
        )}
      </div>
      {waiting !== null && (
        <div className={styles.ready}>
          <StickerTitle size="lg">{texts[waiting]}</StickerTitle>
          {waiting === 'ready' && record > FIRST_CAP && (
            <p className={styles.goal}>{texts.record(record)}</p>
          )}
        </div>
      )}
      {ending !== null && <GameOver {...ending} onPlay={playAgain} onLeave={goBack} />}
    </main>
  )
}
