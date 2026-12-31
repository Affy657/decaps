import { useParams } from 'react-router'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { factsOf } from '@/features/beers/beerFacts'
import type { AdditionToCheck } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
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

function Clues({ addition }: { readonly addition: AdditionToCheck }) {
  const texts = useTexts()
  const admin = useAdminTexts()
  const { kind, beer, similarCode, typedName, origin } = addition
  const facts = kind === 'newBeer' ? '' : factsOf(beer, texts)
  return (
    <>
      {facts !== '' && <p>{facts}</p>}
      {similarCode !== null && (
        <div className={styles.clue}>
          <StatusTag tone="waiting">{admin.doubtfulCode}</StatusTag>
          <p>{admin.sameEnding(shownCode(similarCode.gtin), similarCode.beer?.name ?? null)}</p>
        </div>
      )}
      {typedName !== null && <p>{admin.typedName(typedName)}</p>}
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
                picture={
                  <>
                    <EnlargeablePhoto photo={addition.photo} name={addition.beer.name} />
                    {addition.backPhoto !== null && (
                      <EnlargeablePhoto
                        photo={addition.backPhoto}
                        name={addition.beer.name}
                        side="back"
                      />
                    )}
                  </>
                }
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
