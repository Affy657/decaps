import { factsOf, type DescribedBeer } from '@/features/beers/beerFacts'
import { WithInfo, type Explanation } from '@/shared/components/InfoBubble/InfoBubble'
import { fittingWords } from '@/shared/fittingWords'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerTitle.module.css'
import { OwnedBeerFacts } from './OwnedBeerFacts'
import { StyleLink } from './StyleLink'

export type TitledBeer = DescribedBeer & { readonly name: string }

function BeerFacts({ beer }: { readonly beer: DescribedBeer }) {
  const { color } = beer
  const facts = factsOf(beer, useTexts())
  if (facts === '') return null
  return (
    <p className={styles.facts}>
      {color !== null && (
        <i className={styles.color} style={{ '--beer-color': `var(--beer-${color})` }} />
      )}
      {facts}
    </p>
  )
}

function GuidedBeerFacts({ beer }: { readonly beer: DescribedBeer }) {
  const { style } = beer
  if (style === null) return <BeerFacts beer={beer} />
  return (
    <div className={styles.guided}>
      <BeerFacts beer={{ ...beer, style: null }} />
      <StyleLink style={style} />
    </div>
  )
}

const FACTS = { owner: OwnedBeerFacts, member: GuidedBeerFacts, visitor: BeerFacts }

export type BeerTitleProps = {
  readonly beer: TitledBeer
  readonly reader?: keyof typeof FACTS | undefined
  readonly info?: Explanation | undefined
}

export function BeerTitle({ beer, reader = 'member', info }: BeerTitleProps) {
  const { name } = beer
  const Facts = FACTS[reader]
  return (
    <>
      <WithInfo info={info}>
        <h1 ref={focusOnMount} tabIndex={-1} className={styles.name} style={fittingWords(name)}>
          {name}
        </h1>
      </WithInfo>
      <Facts beer={beer} />
    </>
  )
}
