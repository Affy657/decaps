import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { TasteBars } from '@/features/beers/TasteBars'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type PublicBeer } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'
import { problemOf } from '@/shared/api/problem'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { BeerOutage, MissingBeer } from './BeerMessages'
import { BeerPanel } from './BeerPanel'
import { BeerStage } from './BeerStage'
import { EveryMember } from './EveryMember'
import { LoadingBeer } from './LoadingBeer'
import styles from './PublicBeerPage.module.css'
import { useFormatsOnStage } from './shownFormats'

const WRONG_ADDRESS = 400
const NOT_FOUND = 404

const isMissing = (error: Error | null) =>
  error instanceof ApiError && (error.status === WRONG_ADDRESS || error.status === NOT_FOUND)

async function readPublicBeer(beer: string): Promise<PublicBeer> {
  return dataOf(await apiClient.GET('/beers/{beer}/public', { params: { path: { beer } } }))
}

function VisitedBeer({ beer }: { readonly beer: PublicBeer }) {
  const { beerPage } = useTexts()
  const onStage = useFormatsOnStage(beer.formats.map((format) => ({ format })))
  return (
    <BeerPanel
      reader="visitor"
      beer={beer}
      stage={
        <BeerStage
          beer={beer}
          onStage={onStage}
          formatsTitle={beerPage.formats}
          backTo={PATHS.home}
        />
      }
    >
      <EveryMember totals={beer.totals} />
      {beer.tasteProfile !== null && <TasteBars profile={beer.tasteProfile} />}
      <div className={styles.open}>
        <ButtonLink to={PATHS.home}>{beerPage.openApp}</ButtonLink>
      </div>
    </BeerPanel>
  )
}

export function PublicBeerPage() {
  const { notFound } = useTexts()
  const { beerId = '' } = useParams()
  const {
    data: beer,
    error,
    isPaused,
    refetch,
  } = useQuery({
    queryKey: ['public-beer', beerId],
    queryFn: () => readPublicBeer(beerId),
  })
  if (beer !== undefined) return <VisitedBeer beer={beer} />
  if (isMissing(error)) {
    return (
      <MissingBeer>
        <ButtonLink to={PATHS.home}>{notFound.action}</ButtonLink>
      </MissingBeer>
    )
  }
  const problem = problemOf(error, isPaused)
  return problem === null ? (
    <LoadingBeer backTo={PATHS.home} />
  ) : (
    <BeerOutage problem={problem} onRetry={() => void refetch()} />
  )
}
