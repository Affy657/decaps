import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import type { Collection } from '@/features/collection/collectedBeer'
import type { ExperienceGains } from '@/shared/api/client'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { MyFirstTimes } from './MyFirstTimes'
import styles from './MyLevel.module.css'

type MyLevelProps = Pick<Collection, 'progress' | 'firstTimes' | 'experienceGains'>

const GAINS = [
  'newBeer',
  'discoveredBeer',
  'newFormat',
  'newColor',
  'newStyle',
  'newBrand',
  'newCode',
  'correction',
] as const satisfies readonly (keyof ExperienceGains)[]

function LevelDetails({ progress, firstTimes, experienceGains }: MyLevelProps) {
  const { common, levelUp, myLevel, newBeer } = useTexts()
  const { experience, level, levelProgress, remainingExperience } = progress
  return (
    <div className={styles.details}>
      <div className={styles.total}>
        <p className={styles.experience}>{myLevel.total(experience)}</p>
        <ProgressBar ratio={levelProgress} ariaLabel={newBeer.level(level)} />
        <p>{levelUp.next(remainingExperience, level + 1)}</p>
      </div>
      <MyFirstTimes {...firstTimes} />
      <section>
        <InfoBubble ariaLabel={common.about(myLevel.gains)} text={myLevel.rules}>
          <h3 className={styles.title}>{myLevel.gains}</h3>
        </InfoBubble>
        <ul className={styles.gains} aria-label={myLevel.gains}>
          {GAINS.map((gain) => (
            <li key={gain} className={styles.gain}>
              <span>{myLevel[gain]}</span>
              <strong className={styles.earned}>{newBeer.earned(experienceGains[gain])}</strong>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export function MyLevel(props: MyLevelProps) {
  const { common, myLevel, newBeer } = useTexts()
  const [open, setOpen] = useState(false)
  const { experience, level, levelProgress, remainingExperience } = props.progress
  const words = newBeer.level(level)
  const total = myLevel.experience(experience)
  const remaining = newBeer.remaining(remainingExperience)
  const close = () => setOpen(false)
  return (
    <>
      <button
        type="button"
        className={styles.level}
        data-surface="light"
        aria-label={`${words}, ${total}, ${remaining}`}
        onClick={() => setOpen(true)}
      >
        <span className={styles.line}>
          <strong className={styles.number}>{words}</strong>
          <strong className={styles.earned}>{total}</strong>
        </span>
        <ProgressBar ratio={levelProgress} ariaLabel={words} />
        <span className={styles.line}>
          {remaining}
          <ChevronRight className={styles.chevron} aria-hidden="true" />
        </span>
      </button>
      <Sheet open={open} title={words} closeLabel={common.close} onClose={close}>
        <LevelDetails {...props} />
      </Sheet>
    </>
  )
}
