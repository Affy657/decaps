import { clsx } from 'clsx'
import { Beer, Plus } from 'lucide-react'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { SearchedList } from '@/features/friends/SearchedList'
import type { CatalogEntry } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { useListInSteps } from '@/shared/useListInSteps'
import styles from './AdminPages.module.css'
import { entryPath, NEW_ENTRY_PATH } from './adminPaths'
import { EntryRow } from './EntryRow'
import { useCatalog } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

const STEP = 60

function AddBeer() {
  const admin = useAdminTexts()
  return (
    <div className={styles.firstAction}>
      <ButtonLink to={NEW_ENTRY_PATH} variant="secondary">
        <Plus className={styles.icon} aria-hidden="true" />
        {admin.addBeer}
      </ButtonLink>
    </div>
  )
}

function BeerList({ beers }: { readonly beers: readonly CatalogEntry[] }) {
  const admin = useAdminTexts()
  const { listRef, shown, nextCount, showNext } = useListInSteps(beers, STEP)
  return (
    <>
      <div className={styles.section}>
        <p className={styles.text}>{admin.beerCount(beers.length)}</p>
        <ul ref={listRef} className={clsx(styles.list, styles.wideList)} aria-label={admin.beers}>
          {shown.map((entry) => (
            <EntryRow key={entry.id} entry={entry} to={entryPath(entry.id)} />
          ))}
        </ul>
      </div>
      {nextCount > 0 && (
        <div className={styles.actions}>
          <Button variant="ghost" onClick={showNext}>
            {admin.nextOnes(nextCount)}
          </Button>
        </div>
      )}
    </>
  )
}

export function CatalogPage() {
  const admin = useAdminTexts()
  return (
    <Screen title={admin.beers} onBack={useGoBack(PATHS.reviews)}>
      <AddBeer />
      <Loaded query={useCatalog()} loading={<LoadingMembers />}>
        {(beers) =>
          beers.length > 0 ? (
            <SearchedList
              items={beers}
              nameOf={({ name }) => name}
              label={admin.searchBeer}
              nothing={admin.noBeerTitle}
              isSuggesting
            >
              {(found) => <BeerList beers={found} />}
            </SearchedList>
          ) : (
            <EmptyPanel
              picture={
                <Cap>
                  <Beer className={styles.largeIcon} aria-hidden="true" />
                </Cap>
              }
              title={admin.noBeer}
            />
          )
        }
      </Loaded>
    </Screen>
  )
}
