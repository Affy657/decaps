import { Merge } from 'lucide-react'
import { useId } from 'react'
import { factsOf } from '@/features/beers/beerFacts'
import { EntryFrame } from '@/features/beers/EntryFrame'
import type { AdditionToCheck } from '@/shared/api/client'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AdminPages.module.css'
import { entryPath, mergePath } from './adminPaths'
import { AdminRow } from './AdminRow'
import { useAdminTexts } from './useAdminTexts'

export function LookAlikes({ addition }: { readonly addition: AdditionToCheck }) {
  const texts = useTexts()
  const admin = useAdminTexts()
  const titleId = useId()
  const { beer: newBeer, lookAlikes } = addition
  if (lookAlikes.length === 0) return null
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.heading}>
        {admin.lookAlikes}
      </h2>
      <ul className={styles.list} aria-labelledby={titleId}>
        {lookAlikes.map((beer) => (
          <AdminRow
            key={beer.id}
            picture={<EntryFrame beer={beer} />}
            title={beer.name}
            detail={factsOf({ ...beer, style: null }, texts)}
            to={entryPath(beer.id)}
            actions={
              <ButtonLink
                to={mergePath(newBeer, { start: 'lookAlike', other: beer })}
                variant="ghost"
                ariaLabel={admin.mergeWithBeer(beer.name)}
              >
                <Merge className={styles.icon} aria-hidden="true" />
                {admin.merge}
              </ButtonLink>
            }
          />
        ))}
      </ul>
    </section>
  )
}
