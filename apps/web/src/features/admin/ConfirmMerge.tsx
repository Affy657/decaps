import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import type { CatalogEntry } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './ConfirmMerge.module.css'
import { EntryFrame } from './EntryFrame'
import { mergeOrder } from './mergeOrder'
import { StatusTag } from './StatusTag'
import { useMerge } from './useAdmin'

function EntryWords({ entry }: { readonly entry: CatalogEntry }) {
  const { admin } = useTexts()
  return (
    <div className={styles.words}>
      <h2 className={styles.name}>{entry.name}</h2>
      <p>{admin.entryFacts(entry.memberCount, entry.codeCount)}</p>
    </div>
  )
}

type ConfirmMergeProps = {
  readonly first: CatalogEntry
  readonly second: CatalogEntry
}

export function ConfirmMerge({ first, second }: ConfirmMergeProps) {
  const { admin } = useTexts()
  const navigate = useNavigate()
  const merging = useMerge()
  const [order, setOrder] = useState(() => mergeOrder(first, second))
  const { kept, duplicate } = order

  const confirm = () =>
    merging.mutate(
      { kept: kept.id, duplicate: duplicate.id },
      { onSuccess: () => void navigate(PATHS.reviews, { replace: true }) },
    )

  return (
    <>
      <div className={styles.frames}>
        <div className={styles.entry}>
          <EntryFrame color={kept.color} />
          <StatusTag tone="good">{admin.kept}</StatusTag>
        </div>
        <span className={styles.direction}>
          <Cap>
            <ChevronLeft className={styles.icon} aria-hidden="true" />
          </Cap>
        </span>
        <div className={styles.entry}>
          <EntryFrame color={duplicate.color} />
          <StatusTag tone="bad">{admin.removed}</StatusTag>
        </div>
      </div>
      <FoamPanel>
        <div className={styles.details}>
          <div className={styles.pair}>
            <EntryWords entry={kept} />
            <EntryWords entry={duplicate} />
          </div>
          <Card>
            <p className={styles.text}>{admin.mergeText}</p>
          </Card>
          <Problem error={merging.error} />
          <Button fullWidth loading={merging.isPending} onClick={confirm}>
            {admin.confirmMerge}
          </Button>
          {!duplicate.toCheck && (
            <Button
              variant="secondary"
              fullWidth
              disabled={merging.isPending}
              onClick={() => setOrder({ kept: duplicate, duplicate: kept })}
            >
              {admin.swap}
            </Button>
          )}
        </div>
      </FoamPanel>
    </>
  )
}
