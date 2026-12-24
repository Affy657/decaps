import { useParams } from 'react-router'
import { useBeer } from '@/features/friends/useFriends'
import { OutageScreen } from '@/features/outage/OutageScreen'
import { ApiError } from '@/shared/api/errors'
import { problemOf, type Problem } from '@/shared/api/problem'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { BeerDetails } from './BeerDetails'
import styles from './BeerPage.module.css'
import { UnownedBeer } from './UnownedBeer'
import { useCollection } from './useCollection'

const NOT_FOUND = 404

type OutageProps = {
  readonly problem: Problem
  readonly onRetry: () => void
}

function Outage({ problem, onRetry }: OutageProps) {
  return (
    <main className={styles.missing}>
      <OutageScreen problem={problem} onRetry={onRetry} />
    </main>
  )
}

function Waiting() {
  const { common } = useTexts()
  return (
    <main className={styles.waiting}>
      <Spinner size="lg" ariaLabel={common.loading} />
    </main>
  )
}

function LeftCatalog() {
  const texts = useTexts()
  return (
    <main className={styles.missing}>
      <MessageScreen
        title={texts.beerPage.missing}
        titleRef={focusOnMount}
        picture={<Cap>{texts.common.appName}</Cap>}
      >
        <ButtonLink to={PATHS.collection}>{texts.newBeer.seeCollection}</ButtonLink>
      </MessageScreen>
    </main>
  )
}

function BeerOfFriends({ id }: { readonly id: string }) {
  const { data: beer, error, isPaused, refetch } = useBeer(id)
  if (beer !== undefined) return <UnownedBeer beer={beer} />
  const problem = problemOf(error, isPaused)
  if (problem === null) return <Waiting />
  const hasLeft = error instanceof ApiError && error.status === NOT_FOUND
  return hasLeft ? <LeftCatalog /> : <Outage problem={problem} onRetry={() => void refetch()} />
}

export function BeerPage() {
  const { beerId = '' } = useParams()
  const { collection, problem, retry } = useCollection()
  if (collection === undefined) {
    return problem === null ? <Waiting /> : <Outage problem={problem} onRetry={retry} />
  }
  const beer = collection.beers.find(({ id }) => id === beerId)
  return beer === undefined ? (
    <BeerOfFriends id={beerId} />
  ) : (
    <BeerDetails key={beer.id} beer={beer} />
  )
}
