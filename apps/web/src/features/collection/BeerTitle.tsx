import { factsOf, type DescribedBeer } from '@/features/beers/beerFacts'
import { capitalized } from '@/shared/capitalized'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import type { Explanation } from '@/shared/components/WithInfo/explanation'
import { WithInfo } from '@/shared/components/WithInfo/WithInfo'
import { fittingWords } from '@/shared/fittingWords'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerTitle.module.css'
import { formatInSentence } from './formatName'
import type { ShownFormat } from './shownFormats'

function BeerFacts({ beer }: { readonly beer: DescribedBeer }) {
  const { color } = beer
  const facts = factsOf(beer, useTexts())
  if (facts === '') return null
  return (
    <p className={styles.facts}>
      {color !== null && (
        <i className={styles.color} style={{ '--beer-color': `var(--beer-${color})` }} />
      )}
      <span>{capitalized(facts)}</span>
    </p>
  )
}

function Scanned({ shown: { format, addedAt, correctionPath } }: { readonly shown: ShownFormat }) {
  const texts = useTexts()
  return (
    <>
      {addedAt !== undefined && (
        <p className={styles.scanned}>{texts.beerPage.scannedOn(new Date(addedAt))}</p>
      )}
      {correctionPath !== undefined && (
        <ButtonLink
          variant="ghost"
          to={correctionPath}
          ariaLabel={texts.rightFormat.changeOf(formatInSentence(format, texts))}
        >
          {texts.rightFormat.change}
        </ButtonLink>
      )}
    </>
  )
}

export type TitledBeer = DescribedBeer & { readonly name: string }

type BeerTitleProps = {
  readonly beer: TitledBeer
  readonly shown?: ShownFormat | undefined
  readonly info?: Explanation | undefined
}

export function BeerTitle({ beer, shown, info }: BeerTitleProps) {
  const { name } = beer
  return (
    <div className={styles.words}>
      <WithInfo info={info}>
        <h1 ref={focusOnMount} tabIndex={-1} className={styles.name} style={fittingWords(name)}>
          {name}
        </h1>
      </WithInfo>
      <BeerFacts beer={beer} />
      {shown !== undefined && <Scanned shown={shown} />}
    </div>
  )
}
