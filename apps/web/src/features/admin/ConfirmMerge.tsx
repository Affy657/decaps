import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { Problem } from '@/features/account/Problem'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import type { CatalogEntry } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { PATHS } from '@/shared/paths'
import { useLeaveScreens } from '@/shared/useGoBack'
import styles from './AdminPages.module.css'
import type { MergeStart } from './adminPaths'
import { mergeOrder, screensToLeave } from './mergeOrder'
import { PairFrames, PairNames } from './PairOfBeers'
import { SideBySide } from './SideBySide'
import { useMerge } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

type ConfirmMergeProps = {
  readonly first: CatalogEntry
  readonly second: CatalogEntry
  readonly start: MergeStart
}

export function ConfirmMerge({ first, second, start }: ConfirmMergeProps) {
  const admin = useAdminTexts()
  const leaveScreens = useLeaveScreens(PATHS.reviews)
  const merging = useMerge()
  const [order, setOrder] = useState(() => mergeOrder(first, second))
  const { kept, duplicate } = order
  const factsOf = ({ memberCount, codeCount }: CatalogEntry) =>
    admin.entryFacts(memberCount, codeCount)

  const confirm = () =>
    merging.mutate(
      { kept: kept.id, duplicate: duplicate.id },
      {
        onSuccess: () =>
          leaveScreens(screensToLeave({ start, isFirstGone: duplicate.id === first.id })),
      },
    )

  return (
    <SideBySide
      facts={
        <PairFrames
          left={{ beer: kept, tone: 'good', tag: admin.kept }}
          right={{ beer: duplicate, tone: 'bad', tag: admin.removed }}
          direction={ChevronLeft}
        />
      }
    >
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
    </SideBySide>
  )
}
