import { useSearchParams } from 'react-router'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { chosenBeer, isChosenHere, mergePath } from './adminPaths'
import { ChooseEntry, NoEntry } from './ChooseEntry'
import { ConfirmMerge } from './ConfirmMerge'
import { useChosenEntries, type ChosenBeer } from './useAdmin'

type BothChosenProps = {
  readonly beer: ChosenBeer
  readonly other: ChosenBeer
  readonly isFromHere: boolean
}

function BothChosen({ beer, other, isFromHere }: BothChosenProps) {
  const search = useChosenEntries([beer, other])
  return (
    <Loaded query={search} loading={<LoadingMembers />}>
      {([first, second]) =>
        first === undefined || second === undefined ? (
          <NoEntry />
        ) : (
          <ConfirmMerge first={first} second={second} isFromHere={isFromHere} />
        )
      }
    </Loaded>
  )
}

export function MergePage() {
  const { admin } = useTexts()
  const goBack = useGoBack(PATHS.reviews)
  const [address] = useSearchParams()
  const beer = chosenBeer(address.get('beer'), address.get('name'))
  const isFromHere = isChosenHere(address)
  const other = chosenBeer(address.get('other'), address.get('otherName'))

  if (beer === null) {
    return (
      <Screen title={admin.mergeTwo} onBack={goBack}>
        <ChooseEntry except={null} pathOf={(entry) => mergePath(entry, { isFromHere: true })} />
      </Screen>
    )
  }
  if (other === null) {
    return (
      <Screen key={beer.id} title={admin.mergeWith} onBack={goBack}>
        <ChooseEntry
          except={beer.id}
          pathOf={(entry) => mergePath(beer, { isFromHere, other: entry })}
        />
      </Screen>
    )
  }
  return (
    <Screen title={admin.merge} onBack={goBack}>
      <BothChosen beer={beer} other={other} isFromHere={isFromHere} />
    </Screen>
  )
}
