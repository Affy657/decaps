import { clsx } from 'clsx'
import { X } from 'lucide-react'
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type AnimationEvent,
  type SyntheticEvent,
} from 'react'
import type { Recap } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { CapBurst } from '@/shared/components/CapBurst/CapBurst'
import { CountingNumber } from '@/shared/components/CountingNumber/CountingNumber'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { fittingInCap, fittingWords } from '@/shared/fittingWords'
import { useMoments } from '@/shared/feedback/useMoments'
import { vibrate } from '@/shared/feedback/vibrations'
import type { PageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { CAP_LEAVING, TOTAL_REACHED } from './moments'
import { RecapRows } from './RecapRows'
import styles from './RecapWindow.module.css'
import { RisenLevel } from './RisenLevel'

type Stage = 'closed' | 'pressed' | 'open' | 'leaving'

type RecapProps = {
  readonly recap: Recap
  readonly texts: PageTexts
}

type ClosedCapProps = RecapProps & {
  readonly titleId: string
  readonly isPressed: boolean
  readonly onPress: () => void
  readonly onPutOff: () => void
  readonly onAnimationEnd: (event: AnimationEvent) => void
}

function ClosedCap({
  recap,
  texts,
  titleId,
  isPressed,
  onPress,
  onPutOff,
  onAnimationEnd,
}: ClosedCapProps) {
  const { common } = useTexts()
  const count = recap.notifications.length
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => title.current?.focus(), [])
  return (
    <div className={styles.closed}>
      <h2 ref={title} id={titleId} tabIndex={-1} className={styles.sticker}>
        {texts.recap.title}
      </h2>
      <button type="button" className={styles.opener} aria-disabled={isPressed} onClick={onPress}>
        <span
          className={clsx(styles.cap, isPressed && styles.pressed)}
          onAnimationEnd={onAnimationEnd}
        >
          <Cap>
            <span className={styles.waiting}>
              <span className={styles.count} style={fittingInCap(String(count))}>
                {count}
              </span>{' '}
              <span className={styles.word} style={fittingInCap(texts.recap.waiting(count))}>
                {texts.recap.waiting(count)}
              </span>
            </span>
          </Cap>
        </span>{' '}
        <span className={styles.hint}>{texts.recap.open}</span>
      </button>
      <div className={styles.putOff}>
        <IconButton icon={X} ariaLabel={common.close} variant="raised" onClick={onPutOff} />
      </div>
    </div>
  )
}

function LeavingCap() {
  const leave = useMoments(CAP_LEAVING)
  return (
    <span className={styles.leavingCap} aria-hidden="true">
      <span className={styles.flying}>
        <Cap />
      </span>
      <CapBurst onAnimationStart={leave} />
    </span>
  )
}

type PouredProps = RecapProps & {
  readonly titleId: string
  readonly isLeaving: boolean
  readonly onTake: () => void
  readonly onAnimationEnd: (event: AnimationEvent) => void
}

function Poured({ recap, texts, titleId, isLeaving, onTake, onAnimationEnd }: PouredProps) {
  const { newBeer } = useTexts()
  const title = useRef<HTMLHeadingElement>(null)
  const reach = useMoments(TOTAL_REACHED)
  const { earnedExperience } = recap
  const hasGained = earnedExperience > 0
  useEffect(() => title.current?.focus(), [])
  return (
    <div
      className={clsx(styles.glass, isLeaving && styles.emptied)}
      data-surface="light"
      onAnimationEnd={onAnimationEnd}
    >
      <FoamEdge />
      <div className={styles.content}>
        <h2
          ref={title}
          id={titleId}
          tabIndex={-1}
          className={clsx(styles.total, hasGained && styles.onOneLine)}
          style={fittingWords(hasGained ? newBeer.earned(earnedExperience) : texts.recap.friends)}
          onAnimationStart={hasGained ? reach : undefined}
        >
          {hasGained ? (
            <CountingNumber from={0} to={earnedExperience} write={newBeer.earned} />
          ) : (
            texts.recap.friends
          )}
        </h2>
        {hasGained && <RisenLevel recap={recap} />}
        <RecapRows recap={recap} texts={texts} />
      </div>
      <div className={styles.footer}>
        <Button fullWidth onClick={onTake}>
          {hasGained ? texts.recap.take : texts.recap.great}
        </Button>
      </div>
    </div>
  )
}

const whenOver =
  (act: () => void) =>
  ({ target, currentTarget }: AnimationEvent) => {
    if (target === currentTarget) act()
  }

type RecapWindowProps = RecapProps & {
  readonly onUncap: () => void
  readonly onClose: () => void
}

export function RecapWindow({ recap, texts, onUncap, onClose }: RecapWindowProps) {
  const titleId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const [stage, setStage] = useState<Stage>('closed')
  const isOpen = stage === 'open' || stage === 'leaving'

  useLayoutEffect(() => {
    const shown = dialog.current
    shown?.showModal()
    return () => shown?.close()
  }, [])

  const press = () => {
    if (stage !== 'closed') return
    vibrate('tap')
    onUncap()
    setStage('pressed')
  }
  const putOff = () => {
    if (stage === 'closed') onClose()
  }
  const leave = (event: SyntheticEvent) => {
    event.preventDefault()
    if (stage === 'open') setStage('leaving')
    putOff()
  }
  const reportBrowserClose = () => {
    if (dialog.current?.open === false) onClose()
  }

  return (
    <dialog
      ref={dialog}
      className={clsx(styles.window, stage === 'leaving' && styles.leaving)}
      aria-labelledby={titleId}
      onCancel={leave}
      onClose={reportBrowserClose}
    >
      <span className={styles.dark} />
      {isOpen ? (
        <>
          <LeavingCap />
          <Poured
            recap={recap}
            texts={texts}
            titleId={titleId}
            isLeaving={stage === 'leaving'}
            onTake={() => setStage('leaving')}
            onAnimationEnd={whenOver(() => stage === 'leaving' && onClose())}
          />
        </>
      ) : (
        <ClosedCap
          recap={recap}
          texts={texts}
          titleId={titleId}
          isPressed={stage === 'pressed'}
          onPress={press}
          onPutOff={putOff}
          onAnimationEnd={whenOver(() => stage === 'pressed' && setStage('open'))}
        />
      )}
    </dialog>
  )
}
