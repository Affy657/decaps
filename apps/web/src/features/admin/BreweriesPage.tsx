import { clsx } from 'clsx'
import { Factory, Plus } from 'lucide-react'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { SearchedList } from '@/features/friends/SearchedList'
import type { BreweryEntry } from '@/shared/api/client'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { breweryPlace } from '@/shared/i18n/countryName'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './AdminPages.module.css'
import { knownBreweryPath, NEW_BREWERY_PATH } from './adminPaths'
import { AdminRow } from './AdminRow'
import { useBreweries } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

function AddBrewery() {
  const admin = useAdminTexts()
  return (
    <ButtonLink to={NEW_BREWERY_PATH}>
      <Plus className={styles.icon} aria-hidden="true" />
      {admin.addBrewery}
    </ButtonLink>
  )
}

function BreweryList({ breweries }: { readonly breweries: readonly BreweryEntry[] }) {
  const texts = useTexts()
  const admin = useAdminTexts()
  return (
    <>
      <SearchedList
        items={breweries}
        nameOf={({ name }) => name}
        label={admin.searchBrewery}
        nothing={admin.noBreweryFound}
        isSuggesting
      >
        {(found) => (
          <div className={styles.section}>
            <ul className={clsx(styles.list, styles.wideList)} aria-label={texts.admin.breweries}>
              {found.map((brewery) => (
                <AdminRow
                  key={brewery.id}
                  picture={
                    <Cap>
                      <Factory className={styles.icon} />
                    </Cap>
                  }
                  title={brewery.name}
                  detail={breweryPlace(brewery, texts)}
                  to={knownBreweryPath(brewery.id)}
                />
              ))}
            </ul>
          </div>
        )}
      </SearchedList>
      <div className={styles.actions}>
        <AddBrewery />
      </div>
    </>
  )
}

export function BreweriesPage() {
  const admin = useAdminTexts()
  return (
    <Screen title={admin.breweries} onBack={useGoBack(PATHS.reviews)}>
      <Loaded query={useBreweries()} loading={<LoadingMembers />}>
        {(breweries) =>
          breweries.length > 0 ? (
            <BreweryList breweries={breweries} />
          ) : (
            <EmptyPanel
              picture={
                <Cap>
                  <Factory className={styles.largeIcon} aria-hidden="true" />
                </Cap>
              }
              title={admin.noBrewery}
            >
              <AddBrewery />
            </EmptyPanel>
          )
        }
      </Loaded>
    </Screen>
  )
}
