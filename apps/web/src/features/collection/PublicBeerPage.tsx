import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type PublicBeer } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'
import { problemOf } from '@/shared/api/problem'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { AboutBeer } from './AboutBeer'
import { BeerOutage, MissingBeer } from './BeerMessages'
import { BeerPanel } from './BeerPanel'
import { BeerStage } from './BeerStage'
import { LoadingBeer } from './LoadingBeer'
import { Mystery } from './Mystery'
import { OtherMembers } from './OtherMembers'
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
      stage={
        <BeerStage
          beer={beer}
          onStage={onStage}
          formatsTitle={beerPage.formats}
          backTo={PATHS.home}
        />
      }
    >
      {beer.isToFind && <Mystery />}
      <AboutBeer
        beer={beer}
        reader="visitor"
        format={onStage.shown?.format}
        tasteProfile={beer.tasteProfile}
      />
      <OtherMembers friends={[]} totals={beer.totals} />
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
