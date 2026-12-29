import { Plus } from 'lucide-react'
import { useId } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPhotoPath } from '@/shared/paths'
import type { AwaitedField, CollectedBeer } from './collectedBeer'
import { FactQuestion } from './FactQuestion'
import styles from './MissingInfo.module.css'

type MissingInfoProps = {
  readonly beer: CollectedBeer
  readonly shownFormat: BeerFormat | undefined
}

type MissingListProps = MissingInfoProps & {
  readonly onAsk: (field: AwaitedField) => void
}

function MissingList({ beer, shownFormat, onAsk }: MissingListProps) {
  const id = useId()
  const { missingInfo, common } = useTexts()
  const { awaitedFields, formats, missingPhotos } = beer
  const missingPhoto = missingPhotos.find((format) => format === shownFormat)
  if (awaitedFields.length === 0 && missingPhoto === undefined) return null
  return (
    <section>
      <div className={styles.heading}>
        <InfoBubble ariaLabel={common.about(missingInfo.title)} text={missingInfo.info}>
          <h2 id={id} className={styles.title}>
            {missingInfo.title}
          </h2>
        </InfoBubble>
      </div>
      <ul className={styles.list} aria-labelledby={id}>
        {awaitedFields.map((field) => (
          <li key={field}>
            <Button variant="ghost" onClick={() => onAsk(field)}>
              <Plus className={styles.icon} aria-hidden="true" />
              {missingInfo.fields[field]}
            </Button>
          </li>
        ))}
        {missingPhoto !== undefined && (
          <li>
            <ButtonLink variant="ghost" to={beerPhotoPath(beer.id, missingPhoto)}>
              <Plus className={styles.icon} aria-hidden="true" />
              {formats.length > 1 ? missingInfo.formatPhoto : missingInfo.photo}
            </ButtonLink>
          </li>
        )}
      </ul>
    </section>
  )
}

export function MissingInfo({ beer, shownFormat }: MissingInfoProps) {
  return (
    <div className={styles.missing}>
      <FactQuestion beerId={beer.id}>
        {(ask) => <MissingList beer={beer} shownFormat={shownFormat} onAsk={ask} />}
      </FactQuestion>
    </div>
  )
}
