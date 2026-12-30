import { Beer, ChevronRight, Factory, Hop, Percent } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { DescribedBeer } from '@/features/beers/beerFacts'
import type { BeerInfo, TasteProfile } from '@/shared/api/client'
import { capitalized } from '@/shared/capitalized'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { alcoholUnitsIn } from '@/shared/domain/alcohol'
import type { BeerFormat } from '@/shared/domain/format'
import { countryName } from '@/shared/i18n/countryName'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { breweryPath, PATHS } from '@/shared/paths'
import styles from './AboutBeer.module.css'
import type { CollectionFilter } from './collectionFilters'
import { filteredCollectionPath } from './collectionView'
import { DoneMark } from './DoneMark'
import type { FormatPlace } from './formatPlaces'
import { GuideButton } from './GuideButton'
import { SeparatedCard } from './SeparatedCard'
import { TasteBars } from './TasteBars'

function AlcoholUnits({ units }: { readonly units: number }) {
  const { beer, common } = useTexts()
  return (
    <InfoBubble
      ariaLabel={common.about(beer.alcoholUnitName)}
      icon={Beer}
      text={beer.alcoholUnitRule}
    >
      <span>{beer.alcoholUnits(units)}</span>
    </InfoBubble>
  )
}

function FormatsFound({ places }: { readonly places: readonly FormatPlace[] }) {
  const { beerPage } = useTexts()
  const found = places.filter(({ isOwned }) => isOwned).length
  const isComplete = found === places.length
  return (
    <p className={styles.formats}>
      {isComplete ? beerPage.everyFormat : beerPage.formatsFound(found, places.length)}
      {isComplete && <DoneMark />}
    </p>
  )
}

type PartLinkProps = {
  readonly to: string
  readonly icon: ReactNode
  readonly children: ReactNode
}

function PartLink({ to, icon, children }: PartLinkProps) {
  return (
    <Link className={styles.link} to={to}>
      {icon}
      <span className={styles.words}>{children}</span>
      <ChevronRight className={styles.icon} aria-hidden="true" />
    </Link>
  )
}

const NO_PLACE: readonly FormatPlace[] = []

type Reader = 'owner' | 'member' | 'visitor'

type GuideRowProps = {
  readonly icon: ReactNode
  readonly name: string
  readonly title?: string
  readonly children: ReactNode
}

function GuideRow({ icon, name, title = name, children }: GuideRowProps) {
  return (
    <li>
      <GuideButton
        className={styles.link}
        title={title}
        label={
          <>
            {icon}
            <span className={styles.words}>{name}</span>
            <ChevronRight className={styles.icon} aria-hidden="true" />
          </>
        }
      >
        {children}
      </GuideButton>
    </li>
  )
}

type OriginGuideProps = {
  readonly guide: { readonly what: string; readonly origin: string }
  readonly mine: CollectionFilter | null
}

function OriginGuide({ guide: { what, origin }, mine }: OriginGuideProps) {
  const { guide } = usePageTexts()
  return (
    <>
      <p>{what}</p>
      <h3>{guide.origin}</h3>
      <p>{origin}</p>
      {mine !== null && (
        <ButtonLink variant="secondary" to={filteredCollectionPath(mine)}>
          {guide.seeInCollection}
        </ButtonLink>
      )}
    </>
  )
}

function StrengthGuide() {
  const { guide, alcoholFacts } = usePageTexts()
  const { what, cause, sugar, without, threshold } = guide.strength
  return (
    <>
      <p>{what}</p>
      <h3>{cause}</h3>
      <p>{sugar}</p>
      <h3>{without}</h3>
      <p>{threshold}</p>
      <ButtonLink variant="secondary" to={PATHS.tools}>
        {alcoholFacts.title}
      </ButtonLink>
    </>
  )
}

type GuidesProps = { readonly beer: DescribedBeer; readonly isOwned: boolean }

function Guides({ beer: { color, style, alcoholByVolume }, isOwned }: GuidesProps) {
  const { beer, beerPage } = useTexts()
  const { guide } = usePageTexts()
  if (color === null && style === null && alcoholByVolume === null) return null
  return (
    <ul className={styles.guides} aria-label={beerPage.traits}>
      {color !== null && (
        <GuideRow
          name={beer.colors[color]}
          icon={<i className={styles.color} style={{ '--beer-color': `var(--beer-${color})` }} />}
        >
          <OriginGuide guide={guide.colors[color]} mine={isOwned ? color : null} />
        </GuideRow>
      )}
      {style !== null && (
        <GuideRow
          name={capitalized(beer.styles[style])}
          icon={<Hop className={styles.icon} aria-hidden="true" />}
        >
          <OriginGuide guide={guide.styles[style]} mine={isOwned ? style : null} />
        </GuideRow>
      )}
      {alcoholByVolume !== null && (
        <GuideRow
          name={guide.strength.share(beer.alcohol(alcoholByVolume))}
          title={guide.strength.title}
          icon={<Percent className={styles.icon} aria-hidden="true" />}
        >
          <StrengthGuide />
        </GuideRow>
      )}
    </ul>
  )
}

type OriginProps = { readonly info: BeerInfo | null }

function Origin({ info }: OriginProps) {
  const texts = useTexts()
  if (info === null) return null
  const { story, brewery } = info
  return (
    <>
      {story !== null && <p className={styles.story}>{texts.story.tell(story)}</p>}
      {brewery !== null && (
        <PartLink
          to={breweryPath(brewery.id)}
          icon={<Factory className={styles.icon} aria-hidden="true" />}
        >
          <span className={styles.name}>{brewery.name}</span>{' '}
          <span className={styles.country}>{countryName(brewery.country, texts)}</span>
        </PartLink>
      )}
    </>
  )
}

type AboutBeerProps = {
  readonly beer: DescribedBeer
  readonly reader: Reader
  readonly format: BeerFormat | undefined
  readonly places?: readonly FormatPlace[]
  readonly tasteProfile: TasteProfile | null
  readonly info?: BeerInfo | null
}

function Figures({
  beer,
  format,
  places = NO_PLACE,
}: Pick<AboutBeerProps, 'beer' | 'format' | 'places'>) {
  const units = format === undefined ? null : alcoholUnitsIn(format, beer.alcoholByVolume)
  const hasOtherFormats = places.length > 1
  if (units === null && !hasOtherFormats) return null
  return (
    <div className={styles.figures}>
      {units !== null && <AlcoholUnits units={units} />}
      {hasOtherFormats && <FormatsFound places={places} />}
    </div>
  )
}

export function AboutBeer({
  beer,
  reader,
  format,
  places,
  tasteProfile,
  info = null,
}: AboutBeerProps) {
  const id = useId()
  const { beerPage } = useTexts()
  const isMember = reader !== 'visitor'
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} className={styles.title}>
        {beerPage.about}
      </h2>
      <SeparatedCard>
        {tasteProfile !== null && <TasteBars profile={tasteProfile} isExplained={isMember} />}
        <Figures beer={beer} format={format} {...(places !== undefined && { places })} />
        {isMember && <Guides beer={beer} isOwned={reader === 'owner'} />}
        <Origin info={info} />
      </SeparatedCard>
    </section>
  )
}
