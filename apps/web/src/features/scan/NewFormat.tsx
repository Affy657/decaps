import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { BeerWords } from './BeerWords'
import { CountCap } from './CountCap'
import { EarnedExperience } from './EarnedExperience'
import { OutcomeActions } from './OutcomeActions'
import { OutcomeScreen } from './OutcomeScreen'
import styles from './OutcomeScreen.module.css'
import { StagedBeer } from './StagedBeer'
import type { AnswerTo } from './useScan'

type NewFormatProps = {
  readonly answer: AnswerTo<'newFormat'>
  readonly onSeeLevel?: (() => void) | undefined
  readonly onChangeFormat?: (() => void) | undefined
  readonly onScanAgain: () => void
}

export function NewFormat({ answer, ...actions }: NewFormatProps) {
  const texts = useTexts()
  const { beer, format, earnedExperience, progress } = answer
  const other = beer.formats.find((owned) => owned.format !== format)
  return (
    <OutcomeScreen
      title={texts.newFormat.title}
      foamy
      stage={
        <StagedBeer
          beer={beer}
          format={format}
          otherFormat={other?.format}
          cap={<CountCap count={beer.formats.length} noun={texts.newFormat.noun} />}
        />
      }
    >
      <BeerWords beer={beer} />
      <Card className={styles.note}>{texts.newFormat.text}</Card>
      <EarnedExperience experience={earnedExperience} progress={progress} />
      <OutcomeActions beerId={beer.id} {...actions} />
    </OutcomeScreen>
  )
}
