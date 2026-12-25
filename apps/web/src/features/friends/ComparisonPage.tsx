import { useParams } from 'react-router'
import { useProfile } from '@/features/account/useProfile'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberPath } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { myStatistics } from './comparison'
import { ComparedStatistics } from './ComparedStatistics'
import { FacingPiles, LoadingPiles } from './FacingPiles'
import { Loaded } from './Loaded'
import { MemberGate } from './MemberGate'
import { Screen } from './Screen'

export function ComparisonPage() {
  const texts = useTexts()
  const { username = '' } = useParams()
  const goBack = useGoBack(memberPath(username))
  const { data: me } = useProfile()
  const collection = useCollectionQuery()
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
                    <>
                      <FacingPiles
                        mine={mine}
                        theirs={theirs}
                        commonBeerCount={theirs.commonBeerCount}
                      />
                      <ComparedStatistics mine={mine} theirs={theirs} />
                    </>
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
