import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import type { BeerFormat } from '@/shared/domain/format'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPhotoPath } from '@/shared/paths'
import type { AwaitedField, CollectedBeer } from './collectedBeer'
import { FactQuestion } from './FactQuestion'
import styles from './MissingInfo.module.css'

type Missing = {
  readonly name: string
  readonly alone: string
} & ({ readonly field: AwaitedField } | { readonly photoPath: string })

function missingPhotoOf(beer: CollectedBeer, format: BeerFormat, texts: Texts): Missing {
  const { missingInfo, beerPage } = texts
  const photoPath = beerPhotoPath(beer.id, format)
  return beer.formats.length > 1
    ? { name: missingInfo.formatPhoto, alone: beerPage.formatPhotoMissing, photoPath }
    : { name: missingInfo.photo, alone: beerPage.photoMissing, photoPath }
}

function missingOf(
  beer: CollectedBeer,
  shownFormat: BeerFormat | undefined,
  texts: Texts,
): readonly Missing[] {
  const { fields, alone } = texts.missingInfo
  const facts = beer.awaitedFields.map((field) => ({
    name: fields[field],
    alone: alone[field],
    field,
  }))
  const photo = beer.missingPhotos.find((format) => format === shownFormat)
  return photo === undefined ? facts : [...facts, missingPhotoOf(beer, photo, texts)]
}

type AskProps = { readonly onAsk: (field: AwaitedField) => void }

function MissingChoice({ missing, onAsk }: AskProps & { readonly missing: Missing }) {
  const icon = <Plus className={styles.icon} aria-hidden="true" />
  return 'field' in missing ? (
    <Button variant="ghost" onClick={() => onAsk(missing.field)}>
      {icon}
      {missing.name}
    </Button>
  ) : (
    <ButtonLink variant="ghost" to={missing.photoPath}>
      {icon}
      {missing.name}
    </ButtonLink>
  )
}

function OnlyMissing({ missing, onAsk }: AskProps & { readonly missing: Missing }) {
  const content = (
    <>
      <Plus className={styles.icon} aria-hidden="true" />
      {missing.alone}
    </>
  )
  return 'field' in missing ? (
    <button type="button" className={styles.line} onClick={() => onAsk(missing.field)}>
      {content}
    </button>
  ) : (
    <Link className={styles.line} to={missing.photoPath}>
      {content}
    </Link>
  )
}

type MissingListProps = AskProps & { readonly list: readonly Missing[] }

function MissingList({ list, onAsk }: MissingListProps) {
  const { missingInfo, common } = useTexts()
  const [isOpen, setIsOpen] = useState(false)
  const [first, ...others] = list
  if (first === undefined) return null
  const isAlone = others.length === 0
  return (
    <Card className={styles.card}>
      <InfoBubble ariaLabel={common.about(missingInfo.title)} text={missingInfo.info}>
        {isAlone ? (
          <OnlyMissing missing={first} onAsk={onAsk} />
        ) : (
          <button
            type="button"
            className={styles.line}
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          >
            <Plus className={styles.icon} aria-hidden="true" />
            {missingInfo.several(list.map(({ name }) => name))}
          </button>
        )}
      </InfoBubble>
      {isOpen && !isAlone && (
        <ul className={styles.list} aria-label={missingInfo.title}>
          {list.map((missing) => (
            <li key={missing.name}>
              <MissingChoice missing={missing} onAsk={onAsk} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

type MissingInfoProps = {
  readonly beer: CollectedBeer
  readonly shownFormat: BeerFormat | undefined
}

export function MissingInfo({ beer, shownFormat }: MissingInfoProps) {
  const texts = useTexts()
  return (
    <div className={styles.missing}>
      <FactQuestion beerId={beer.id}>
        {(ask) => <MissingList list={missingOf(beer, shownFormat, texts)} onAsk={ask} />}
      </FactQuestion>
    </div>
  )
}
