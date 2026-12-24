import { useParams } from 'react-router'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import type { AdditionToCheck } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { AdditionPhoto } from './AdditionPhoto'
import { CorrectionForm } from './CorrectionForm'
import { ReviewFacts, Source } from './ReviewFacts'
import { ReviewScreen } from './ReviewScreen'

export function ReviewPage() {
  const { admin } = useTexts()
  const { additionId } = useParams()
  return (
    <ReviewScreen<AdditionToCheck>
      titleOf={(addition) => (addition?.kind === 'newCode' ? admin.checkCode : admin.correctBeer)}
      find={({ additions }) => additions.find(({ id }) => id === additionId)}
    >
      {({ review: addition, readAt, onHandled }) => (
        <>
          <ReviewFacts picture={<AdditionPhoto photo={addition.photo} />} name={addition.beer.name}>
            <Source
              member={addition.member}
              sentAt={addition.addedAt}
              readAt={readAt}
              gtin={addition.gtin}
            />
          </ReviewFacts>
          <FoamPanel>
            <CorrectionForm addition={addition} onHandled={onHandled} />
          </FoamPanel>
        </>
      )}
    </ReviewScreen>
  )
}
