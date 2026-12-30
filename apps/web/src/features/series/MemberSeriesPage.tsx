import { useParams } from 'react-router'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { EmptyCrate } from '@/features/friends/EmptyPictures'
import { MemberGate } from '@/features/friends/MemberGate'
import { Screen } from '@/features/friends/Screen'
import type { Series } from '@/shared/api/client'
import { focusOnMount } from '@/shared/focusOnMount'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { memberPath } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { CategoryPage } from './CategoryPage'
import { GhostShelves } from './GhostShelves'
import { LoadedMemberSeries } from './LoadedMemberSeries'
import { SeriesShelves } from './SeriesShelves'
import { useArrangement } from './useArrangement'
import { useCrates } from './useCrates'

type StartedSeriesProps = {
  readonly username: string
  readonly series: readonly Series[]
  readonly collection: readonly CollectedBeer[]
}

function StartedSeries({ username, series, collection }: StartedSeriesProps) {
  const { memberSeries } = usePageTexts()
  const crates = useCrates(series, collection, username).filter(
    ({ category }) => category !== 'formats',
  )
  if (crates.length === 0) {
    return (
      <EmptyPanel
        picture={<EmptyCrate />}
        title={memberSeries.emptyTitle}
        text={memberSeries.emptyText}
      />
    )
  }
  return <SeriesShelves username={username} crates={crates} />
}

function MemberShelves({ username }: { readonly username: string }) {
  const { memberSeries } = usePageTexts()
  const { category } = useArrangement()
  const goBack = useGoBack(memberPath(username))
  if (category !== null && category !== 'formats') {
    return <CategoryPage category={category} username={username} />
  }
  return (
    <Screen title={memberSeries.title(username)} titleRef={focusOnMount} onBack={goBack}>
      <LoadedMemberSeries username={username} loading={<GhostShelves />}>
        {(series, collection) => <StartedSeries {...{ username, series, collection }} />}
      </LoadedMemberSeries>
    </Screen>
  )
}

export function MemberSeriesPage() {
  const { username = '' } = useParams()
  return (
    <MemberGate>
      {({ data: member }) => <MemberShelves username={member?.username ?? username} />}
    </MemberGate>
  )
}
