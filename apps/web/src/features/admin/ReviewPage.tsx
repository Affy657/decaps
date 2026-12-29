import { useParams } from 'react-router'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import type { AdditionToCheck } from '@/shared/api/client'
import { CorrectionForm } from './CorrectionForm'
import { EnlargeablePhoto } from './EnlargeablePhoto'
import { LookAlikes } from './LookAlikes'
import { ReviewFacts, Source } from './ReviewFacts'
import styles from './ReviewPage.module.css'
import { ReviewScreen } from './ReviewScreen'
import { shownCode } from './shownCode'
import { SideBySide } from './SideBySide'
import { StatusTag } from './StatusTag'
import { useAdminTexts } from './useAdminTexts'

const TITLES = {
  newBeer: 'correctBeer',
  newCode: 'checkCode',
  photo: 'checkPhoto',
} as const satisfies Record<AdditionToCheck['kind'], string>

function Clues({ addition: { similarCode, origin } }: { readonly addition: AdditionToCheck }) {
  const admin = useAdminTexts()
  return (
    <>
      {similarCode !== null && (
        <div className={styles.clue}>
          <StatusTag tone="waiting">{admin.doubtfulCode}</StatusTag>
          <p>{admin.sameEnding(shownCode(similarCode.gtin), similarCode.beer?.name ?? null)}</p>
        </div>
      )}
      {origin !== null && <p>{admin.origin(origin)}</p>}
    </>
  )
}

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
            <>
              <ReviewFacts
                picture={<EnlargeablePhoto photo={addition.photo} beerName={addition.beer.name} />}
                name={addition.beer.name}
              >
                <Source
                  member={addition.member}
                  sentAt={addition.addedAt}
                  readAt={readAt}
                  gtin={addition.gtin}
                >
                  <Clues addition={addition} />
                </Source>
              </ReviewFacts>
              <LookAlikes addition={addition} />
            </>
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
