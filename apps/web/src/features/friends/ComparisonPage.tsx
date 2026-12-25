import { useParams } from 'react-router'
import { useProfile } from '@/features/account/useProfile'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberPath } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { CommonTastes } from './CommonTastes'
import { myStatistics } from './comparison'
import { ComparedStatistics } from './ComparedStatistics'
import { FacingPiles, LoadingPiles } from './FacingPiles'
import { Loaded } from './Loaded'
import { MemberGate } from './MemberGate'
import { Screen } from './Screen'
import { useMemberCollection } from './useFriends'

export function ComparisonPage() {
  const texts = useTexts()
  const { username = '' } = useParams()
  const goBack = useGoBack(memberPath(username))
  const { data: me } = useProfile()
  const collection = useCollectionQuery()
  const memberCollection = useMemberCollection(username)
  if (!me) return null
  return (
    <MemberGate>
      {(member) => (
        <Screen title={texts.comparison.title(member.data?.username ?? username)} onBack={goBack}>
          <Loaded query={member} loading={<LoadingPiles />}>
            {(theirs) => (
              <Loaded query={collection} loading={<LoadingPiles />}>
                {(owned) => {
                  const mine = myStatistics(me, owned)
                  return (
                    <Loaded query={memberCollection} loading={<LoadingPiles />}>
                      {(theirBeers) => (
                        <>
                          <FacingPiles
                            mine={mine}
                            theirs={theirs}
                            commonBeerCount={theirs.commonBeerCount}
                          />
                          <FoamPanel>
                            <CommonTastes
                              mine={owned.beers}
                              theirs={theirBeers}
                              username={theirs.username}
                            />
                            <ComparedStatistics mine={mine} theirs={theirs} />
                          </FoamPanel>
                        </>
                      )}
                    </Loaded>
                  )
                }}
              </Loaded>
            )}
          </Loaded>
        </Screen>
      )}
    </MemberGate>
  )
}
