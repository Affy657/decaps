import { Check } from 'lucide-react'
import { useParams } from 'react-router'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { AdditionFacts } from './AdditionFacts'
import styles from './AdminPages.module.css'
import { CorrectionForm } from './CorrectionForm'
import { useReviews } from './useAdmin'

function AlreadyHandled() {
  const { admin } = useTexts()
  return (
    <EmptyPanel
      picture={
        <Cap>
          <Check className={styles.largeIcon} aria-hidden="true" />
        </Cap>
      }
      title={admin.handledTitle}
      text={admin.handledText}
    >
      <ButtonLink to={PATHS.reviews}>{admin.seeReviews}</ButtonLink>
    </EmptyPanel>
  )
}

export function ReviewPage() {
  const { admin } = useTexts()
  const goBack = useGoBack(PATHS.reviews)
  const { additionId } = useParams()
  const reviews = useReviews()
  const addition = reviews.data?.find(({ id }) => id === additionId)
  return (
    <Screen
      title={addition?.kind === 'newCode' ? admin.checkCode : admin.correctBeer}
      onBack={goBack}
    >
      <Loaded query={reviews} loading={<LoadingMembers />}>
        {() =>
          addition === undefined ? (
            <AlreadyHandled />
          ) : (
            <>
              <AdditionFacts addition={addition} readAt={reviews.dataUpdatedAt} />
              <FoamPanel>
                <CorrectionForm addition={addition} onHandled={goBack} />
              </FoamPanel>
            </>
          )
        }
      </Loaded>
    </Screen>
  )
}
