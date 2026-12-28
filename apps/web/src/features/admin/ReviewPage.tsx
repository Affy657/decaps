import { useParams } from 'react-router'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import type { AdditionToCheck } from '@/shared/api/client'
import { CorrectionForm } from './CorrectionForm'
import { EnlargeablePhoto } from './EnlargeablePhoto'
import { ReviewFacts, Source } from './ReviewFacts'
import { ReviewScreen } from './ReviewScreen'
import { SideBySide } from './SideBySide'
import { useAdminTexts } from './useAdminTexts'

const TITLES = {
  newBeer: 'correctBeer',
  newCode: 'checkCode',
  photo: 'checkPhoto',
} as const satisfies Record<AdditionToCheck['kind'], string>

export function ReviewPage() {
  const admin = useAdminTexts()
  const { additionId } = useParams()
  return (
    <ReviewScreen<AdditionToCheck>
      titleOf={(addition) => admin[TITLES[addition?.kind ?? 'newBeer']]}
      find={({ additions }) => additions.find(({ id }) => id === additionId)}
    >
      {({ review: addition, readAt, onHandled }) => (
        <SideBySide
          facts={
            <ReviewFacts
              picture={<EnlargeablePhoto photo={addition.photo} beerName={addition.beer.name} />}
              name={addition.beer.name}
            >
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
            <CorrectionForm addition={addition} onHandled={onHandled} />
          </FoamPanel>
        </SideBySide>
      )}
    </ReviewScreen>
  )
}
