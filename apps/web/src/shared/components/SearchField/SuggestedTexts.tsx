import { useMemo } from 'react'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import { markedParts, suggestTexts } from '@/shared/suggestTexts'
import styles from './SuggestedTexts.module.css'

type SuggestedTextsProps = {
  readonly names: readonly string[]
  readonly typed: string
  readonly onChoose: (text: string) => void
}

export function SuggestedTexts({ names, typed, onChoose }: SuggestedTextsProps) {
  const { common } = useTexts()
  const suggested = useMemo(() => suggestTexts(names, typed), [names, typed])
  if (suggested.length === 0) return null
  const choose = (text: string) => {
    vibrate('tap')
    onChoose(text)
  }
  return (
    <ul className={styles.texts} aria-label={common.suggestions}>
      {suggested.map(({ text, count }) => (
        <li key={text}>
          <button
            type="button"
            className={styles.choice}
            aria-label={`${text}, ${common.results(count)}`}
            onClick={() => choose(text)}
          >
            <span className={styles.text}>
              {markedParts(text, typed).map(({ part, at, isTyped }) =>
                isTyped ? (
                  <b key={at} className={styles.typed}>
                    {part}
                  </b>
                ) : (
                  part
                ),
              )}
            </span>
            <span className={styles.count}>{common.number(count)}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
