import { Factory } from 'lucide-react'
import { useReducer } from 'react'
import { useParams } from 'react-router'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './AdminPages.module.css'
import { NEW_BREWERY } from './adminPaths'
import { draftOfBrewery, EMPTY_BREWERY } from './brewery'
import { BreweryForm } from './BreweryForm'
import { ShownLogo } from './ShownLogo'
import { useBreweries } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

type SavedProps = { readonly onSaved: () => void }

function NewBrewery({ onSaved }: SavedProps) {
  const [id] = useReducer(
    (kept: string) => kept,
    null,
    () => crypto.randomUUID(),
  )
  return (
    <FoamPanel>
      <BreweryForm brewery={id} start={EMPTY_BREWERY} onSaved={onSaved} />
    </FoamPanel>
  )
}

function KnownBrewery({ id, onSaved }: SavedProps & { readonly id: string }) {
  const admin = useAdminTexts()
  return (
    <Loaded query={useBreweries()} loading={<LoadingMembers />}>
      {(breweries) => {
        const brewery = breweries.find((known) => known.id === id)
        return brewery === undefined ? (
          <EmptyPanel
            picture={
              <Cap>
                <Factory className={styles.largeIcon} aria-hidden="true" />
              </Cap>
            }
            title={admin.missingBrewery}
          >
            <ButtonLink to={PATHS.knownBreweries}>{admin.seeReviews}</ButtonLink>
          </EmptyPanel>
        ) : (
          <FoamPanel>
            <ShownLogo brewery={brewery} />
            <BreweryForm brewery={id} start={draftOfBrewery(brewery)} onSaved={onSaved} />
          </FoamPanel>
        )
      }}
    </Loaded>
  )
}

export function BreweryEntryPage() {
  const admin = useAdminTexts()
  const { breweryId = '' } = useParams()
  const goBack = useGoBack(PATHS.knownBreweries)
  const isNew = breweryId === NEW_BREWERY
  return (
    <Screen title={isNew ? admin.addBrewery : admin.correctBrewery} onBack={goBack}>
      {isNew ? <NewBrewery onSaved={goBack} /> : <KnownBrewery id={breweryId} onSaved={goBack} />}
    </Screen>
  )
}
