import { clsx } from 'clsx'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import { markedParts, type SuggestedText } from '@/shared/suggestTexts'
import textStyles from '@/styles/text.module.css'
import surfaceStyles from '@/styles/surface.module.css'
import styles from './SuggestedTexts.module.css'

type SuggestedTextsProps = {
  readonly texts: readonly SuggestedText[]
  readonly typed: string
  readonly onChoose: (text: string) => void
}

export function SuggestedTexts({ texts, typed, onChoose }: SuggestedTextsProps) {
  const { common } = useTexts()
  const choose = (text: string) => {
    vibrate('tap')
    onChoose(text)
  }
  return (
    <ul className={clsx(surfaceStyles.raised, styles.texts)} aria-label={common.suggestions}>
      {texts.map(({ text, count }) => (
        <li key={text}>
          <button
            type="button"
            className={styles.choice}
            aria-label={`${text}, ${common.results(count)}`}
            onClick={() => choose(text)}
          >
            <span className={clsx(textStyles.clamped, styles.text)}>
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
