import type { ReactNode } from 'react'
import { filteredMemberCollectionPath } from '@/features/collection/collectionView'
import { CollectionFigures } from '@/features/profile/CollectionFigures'
import type { MemberProfile } from '@/shared/api/client'
import { memberCollectionPath, memberExtrasPath } from '@/shared/paths'
import { useMemberCollection, useMemberExtras } from './useFriends'

type MemberFiguresProps = {
  readonly member: MemberProfile
  readonly seriesFigure: ReactNode
}

export function MemberFigures({ member, seriesFigure }: MemberFiguresProps) {
  const { username, beerCount, formatCount, extraCount } = member
  const { data: beers } = useMemberCollection(username)
  const { data: cans } = useMemberExtras(username)
  if (beerCount === 0 && extraCount === 0) return null
  return (
    <CollectionFigures
      beerCount={beerCount}
      formatCount={formatCount}
      extraCount={extraCount}
      beers={beers}
      cans={cans}
      paths={{
        beers: memberCollectionPath(username),
        extras: memberExtrasPath(username),
        format: (format) => filteredMemberCollectionPath(username, format),
      }}
      seriesFigure={seriesFigure}
    />
  )
}
