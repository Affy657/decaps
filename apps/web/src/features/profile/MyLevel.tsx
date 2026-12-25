import { useState } from 'react'
import type { Collection } from '@/features/collection/collectedBeer'
import type { ExperienceGains } from '@/shared/api/client'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './MyLevel.module.css'

type MyLevelProps = Pick<Collection, 'progress' | 'experienceGains'>

const GAINS = [
  'newBeer',
  'discoveredBeer',
  'newFormat',
  'newCode',
  'correction',
] as const satisfies readonly (keyof ExperienceGains)[]

function LevelDetails({ progress, experienceGains }: MyLevelProps) {
  const { common, levelUp, myLevel, newBeer } = useTexts()
  const { experience, level, levelProgress, remainingExperience } = progress
  return (
    <div className={styles.details}>
      <div className={styles.total}>
        <p className={styles.experience}>{myLevel.total(experience)}</p>
        <ProgressBar ratio={levelProgress} ariaLabel={newBeer.level(level)} />
        <p>{levelUp.next(remainingExperience, level + 1)}</p>
      </div>
      <section>
        <InfoBubble ariaLabel={common.about(myLevel.gains)} text={myLevel.rules}>
          <h3 className={styles.title}>{myLevel.gains}</h3>
        </InfoBubble>
        <ul className={styles.gains}>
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
  const { common, newBeer } = useTexts()
  const [open, setOpen] = useState(false)
  const { level, levelProgress, remainingExperience } = props.progress
  const words = newBeer.level(level)
  const remaining = newBeer.remaining(remainingExperience)
  const close = () => setOpen(false)
  return (
    <>
      <button
        type="button"
        className={styles.level}
        aria-label={`${words}, ${remaining}`}
        onClick={() => setOpen(true)}
      >
        <strong className={styles.number}>{words}</strong>
        <ProgressBar ratio={levelProgress} ariaLabel={words} />
        <span>{remaining}</span>
      </button>
      <Sheet open={open} title={words} closeLabel={common.close} onClose={close}>
        <LevelDetails {...props} />
      </Sheet>
    </>
  )
}
