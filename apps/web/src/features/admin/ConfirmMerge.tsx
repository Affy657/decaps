import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import type { CatalogEntry } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './AdminPages.module.css'
import { mergeOrder } from './mergeOrder'
import { PairFrames, PairNames } from './PairOfBeers'
import { useMerge } from './useAdmin'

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
  const factsOf = ({ memberCount, codeCount }: CatalogEntry) =>
    admin.entryFacts(memberCount, codeCount)

  const confirm = () =>
    merging.mutate(
      { kept: kept.id, duplicate: duplicate.id },
      { onSuccess: () => void navigate(PATHS.reviews, { replace: true }) },
    )

  return (
    <>
      <PairFrames
        left={{ color: kept.color, tone: 'good', tag: admin.kept }}
        right={{ color: duplicate.color, tone: 'bad', tag: admin.removed }}
        direction={ChevronLeft}
      />
      <FoamPanel>
        <div className={styles.details}>
          <PairNames
            left={{ name: kept.name, detail: factsOf(kept) }}
            right={{ name: duplicate.name, detail: factsOf(duplicate) }}
          />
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
