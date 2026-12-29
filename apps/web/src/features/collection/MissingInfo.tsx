import { Plus } from 'lucide-react'
import { useId } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { WithInfo } from '@/shared/components/InfoBubble/InfoBubble'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPhotoPath } from '@/shared/paths'
import type { AwaitedField, CollectedBeer } from './collectedBeer'
import { FactQuestion } from './FactQuestion'
import styles from './MissingInfo.module.css'
import { useCollection } from './useCollection'

type MissingListProps = {
  readonly beer: CollectedBeer
  readonly onAsk: (field: AwaitedField) => void
}

function MissingList({ beer, onAsk }: MissingListProps) {
  const id = useId()
  const { missingInfo, common } = useTexts()
  const { collection } = useCollection()
  const experience = collection?.experienceGains.correction
  const { awaitedFields, awaitsPhoto } = beer
  if (awaitedFields.length === 0 && !awaitsPhoto) return null
  return (
    <section>
      <div className={styles.heading}>
        <WithInfo
          info={
            experience === undefined
              ? undefined
              : {
                  ariaLabel: common.about(missingInfo.title),
                  text: missingInfo.info(experience),
                }
          }
        >
          <h2 id={id} className={styles.title}>
            {missingInfo.title}
          </h2>
        </WithInfo>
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
        {awaitsPhoto && (
          <li>
            <ButtonLink variant="ghost" to={beerPhotoPath(beer.id)}>
              <Plus className={styles.icon} aria-hidden="true" />
              {missingInfo.photo}
            </ButtonLink>
          </li>
        )}
      </ul>
    </section>
  )
}

export function MissingInfo({ beer }: { readonly beer: CollectedBeer }) {
  return (
    <div className={styles.missing}>
      <FactQuestion beerId={beer.id}>
        {(ask) => <MissingList beer={beer} onAsk={ask} />}
      </FactQuestion>
    </div>
  )
}
