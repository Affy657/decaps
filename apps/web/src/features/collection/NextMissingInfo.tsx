import { Droplet, Hop, Percent } from 'lucide-react'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import type { AwaitedField, CollectedBeer } from './collectedBeer'
import { FactQuestion } from './FactQuestion'
import { MissingPhoto } from './MissingPhoto'
import styles from './NextMissingInfo.module.css'
import { PanelButton } from './PanelLink'

const ICONS = { alcoholByVolume: Percent, color: Droplet, style: Hop }

type MissingFactProps = {
  readonly fact: AwaitedField
  readonly onAsk: (fact: AwaitedField) => void
}

function MissingFact({ fact, onAsk }: MissingFactProps) {
  const { missingInfo } = useTexts()
  return (
    <PanelButton
      icon={ICONS[fact]}
      title={missingInfo.alone[fact]}
      detail={missingInfo.hints[fact]}
      onPress={() => onAsk(fact)}
    />
  )
}

type NextMissingInfoProps = {
  readonly beer: CollectedBeer
  readonly format: BeerFormat
}

export function NextMissingInfo({ beer, format }: NextMissingInfoProps) {
  const [fact] = beer.awaitedFields
  return (
    <div className={styles.next}>
      <FactQuestion beerId={beer.id}>
        {(ask, isAnswered) => {
          const isAsked = fact !== undefined && !isAnswered
          return (
            <>
              {isAsked && <MissingFact fact={fact} onAsk={ask} />}
              {!isAsked && beer.missingPhotos.includes(format) && (
                <MissingPhoto beer={beer} format={format} />
              )}
            </>
          )
        }}
      </FactQuestion>
    </div>
  )
}
