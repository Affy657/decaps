import { clsx } from 'clsx'
import { Check, ChevronLeft, CircleAlert, Delete } from 'lucide-react'
import { useId, useState } from 'react'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import type { Gtin } from '@/shared/domain/gtin'
import {
  LONGEST_CODE,
  onlyDigits,
  readTypedCode,
  type TypingProblem,
} from '@/shared/domain/typedCode'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { foamAtTop } from '@/shared/topOfScreen'
import layoutStyles from '@/styles/layout.module.css'
import surfaceStyles from '@/styles/surface.module.css'
import { Bars } from './Bars'
import styles from './TypeCode.module.css'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
const PLACES = Array.from({ length: LONGEST_CODE }, (_, place) => place)

type TypeCodeProps = {
  readonly sending?: boolean
  readonly onCode: (gtin: Gtin) => void
  readonly onBack: () => void
}

export function TypeCode({ sending = false, onCode, onBack }: TypeCodeProps) {
  const { common, typeCode } = useTexts()
  const messageId = useId()
  const [digits, setDigits] = useState('')
  const [problem, setProblem] = useState<TypingProblem | null>(null)

  const type = (typed: string) => {
    setDigits(onlyDigits(typed))
    setProblem(null)
  }
  const press = (typed: string) => {
    vibrate('tap')
    type(typed)
  }
  const confirm = () => {
    if (sending) return
    const code = readTypedCode(digits)
    if ('gtin' in code) onCode(code.gtin)
    else {
      vibrate('refused')
      setProblem(code.problem)
    }
  }

  return (
    <div className={layoutStyles.pageOnFoam}>
      <PageHeader
        title={typeCode.title}
        titleRef={arriveAtTop}
        info={{ title: typeCode.title, text: typeCode.hint }}
        start={
          <IconButton
            icon={ChevronLeft}
            ariaLabel={common.back}
            variant="highlighted"
            onClick={onBack}
          />
        }
      />
      <div className={styles.code}>
        <div className={clsx(surfaceStyles.raised, styles.card)}>
          <Bars />
          <div className={styles.digits}>
            <input
              className={styles.input}
              aria-label={typeCode.digits}
              aria-describedby={messageId}
              aria-invalid={problem !== null || undefined}
              autoComplete="off"
              inputMode="none"
              value={digits}
              onChange={(event) => type(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && confirm()}
            />
            {PLACES.map((place) => (
              <span
                key={place}
                aria-hidden="true"
                className={clsx(
                  styles.digit,
                  place >= digits.length && styles.empty,
                  problem !== null && styles.wrong,
                )}
              >
                {digits[place]}
              </span>
            ))}
          </div>
          <p
            id={messageId}
            role={problem === null ? undefined : 'alert'}
            className={clsx(styles.message, problem !== null && styles.problem)}
          >
            {problem !== null && <CircleAlert className={styles.messageIcon} aria-hidden="true" />}
            {problem === null ? typeCode.count(digits.length, LONGEST_CODE) : typeCode[problem]}
          </p>
        </div>
      </div>
      <div ref={foamAtTop} className={layoutStyles.foamToBottom} data-surface="light">
        <FoamEdge />
        <div className={styles.keys}>
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className={styles.key}
              onClick={() => press(digits + key)}
            >
              {key}
            </button>
          ))}
          <button
            type="button"
            className={clsx(styles.key, styles.erase)}
            aria-label={typeCode.erase}
            onClick={() => press(digits.slice(0, -1))}
          >
            <Delete aria-hidden="true" />
          </button>
          <button type="button" className={styles.key} onClick={() => press(`${digits}0`)}>
            {0}
          </button>
          <button
            type="button"
            className={clsx(styles.key, styles.confirm)}
            aria-label={typeCode.confirm}
            aria-busy={sending || undefined}
            onClick={confirm}
          >
            <Check aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
