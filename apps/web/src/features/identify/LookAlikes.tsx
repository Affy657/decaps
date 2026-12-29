import { factsOf } from '@/features/beers/beerFacts'
import { EntryFrame } from '@/features/beers/EntryFrame'
import type { BeerSuggestion } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './LookAlikes.module.css'
import { SuggestedBeers } from './SuggestedBeer'

function LookAlike({ beer }: { readonly beer: BeerSuggestion }) {
  const facts = factsOf({ ...beer, style: null }, useTexts())
  return (
    <div className={styles.beer}>
      <div className={styles.picture} aria-hidden="true">
        <EntryFrame beer={beer} />
      </div>
      <p className={styles.name}>{beer.name}</p>
      {facts !== '' && <p>{facts}</p>}
    </div>
  )
}

type LookAlikesProps = {
  readonly beers: readonly BeerSuggestion[]
  readonly onChoose: (beer: BeerSuggestion) => void
  readonly onDecline: () => void
  readonly onClose: () => void
  readonly onClosed: () => void
}

export function LookAlikes({ beers, onChoose, onDecline, onClose, onClosed }: LookAlikesProps) {
  const { common, identify } = useTexts()
  const only = beers.length === 1 ? beers[0] : undefined
  const texts = only === undefined ? identify.severalLookAlikes : identify.oneLookAlike
  return (
    <Sheet
      open={beers.length > 0}
      title={texts.question}
      closeLabel={common.close}
      onClose={onClose}
      onClosed={onClosed}
      footer={
        <div className={styles.answers}>
          {only !== undefined && (
            <Button fullWidth onClick={() => onChoose(only)}>
              {identify.oneLookAlike.yes}
            </Button>
          )}
          <Button variant="secondary" fullWidth onClick={onDecline}>
            {texts.no}
          </Button>
        </div>
      }
    >
      {only === undefined ? (
        <SuggestedBeers beers={beers} onChoose={onChoose} />
      ) : (
        <LookAlike beer={only} />
      )}
    </Sheet>
  )
}
