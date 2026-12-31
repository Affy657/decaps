import { useParams } from 'react-router'
import type { ExtraToCheck } from '@/shared/api/client'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { EnlargeablePhoto } from './EnlargeablePhoto'
import { ExtraForm } from './ExtraForm'
import { ReviewFacts, Source } from './ReviewFacts'
import { ReviewScreen } from './ReviewScreen'
import { SideBySide } from './SideBySide'
import { useAdminTexts } from './useAdminTexts'

export function ExtraReviewPage() {
  const admin = useAdminTexts()
  const { extraAdditionId } = useParams()
  return (
    <ReviewScreen<ExtraToCheck>
      titleOf={() => admin.checkExtra}
      find={({ extras }) => extras.find(({ id }) => id === extraAdditionId)}
    >
      {({ review: addition, readAt, onHandled }) => (
        <SideBySide
          facts={
            <ReviewFacts
              picture={<EnlargeablePhoto photo={addition.photo} name={addition.extra.name} />}
              name={addition.extra.name}
            >
              {addition.typedName !== null && <p>{admin.typedCanName(addition.typedName)}</p>}
              <Source
                member={addition.member}
                sentAt={addition.addedAt}
                readAt={readAt}
                gtin={addition.gtin}
              />
            </ReviewFacts>
          }
        >
          <FoamPanel>
            <ExtraForm addition={addition} onHandled={onHandled} />
          </FoamPanel>
        </SideBySide>
      )}
    </ReviewScreen>
  )
}
