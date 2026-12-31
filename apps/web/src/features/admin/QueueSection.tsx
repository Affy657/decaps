import { ListChecks } from 'lucide-react'
import { useId } from 'react'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import styles from './AdminPages.module.css'
import { queuePath } from './adminPaths'
import { CountCap } from './CountCap'
import { waitsForMembers, type Queue } from './queues'
import sectionStyles from './QueueSection.module.css'
import { useAdminTexts } from './useAdminTexts'

const SHOWN_ROWS = 5

export function QueueSection({ queue: { id, count, rows } }: { readonly queue: Queue }) {
  const admin = useAdminTexts()
  const titleId = useId()
  if (count === 0) return null
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className={sectionStyles.head}>
        <h2 id={titleId} className={styles.heading}>
          {admin.queues[id]}
        </h2>
        <CountCap count={count} quiet={waitsForMembers(id)} />
      </div>
      <ul className={styles.list} aria-labelledby={titleId}>
        {rows.slice(0, SHOWN_ROWS)}
      </ul>
      {count > SHOWN_ROWS && (
        <div className={styles.more}>
          <ButtonLink to={queuePath(id)} variant="ghost">
            <ListChecks aria-hidden="true" />
            {admin.seeAll(count)}
          </ButtonLink>
        </div>
      )}
    </section>
  )
}
