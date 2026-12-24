import { useParams } from 'react-router'
import { OutageScreen } from '@/features/outage/OutageScreen'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { BeerDetails } from './BeerDetails'
import styles from './BeerPage.module.css'
import { useCollection } from './useCollection'

export function BeerPage() {
  const texts = useTexts()
  const { beerId } = useParams()
  const { collection, problem, retry } = useCollection()
  if (collection === undefined && problem !== null) {
    return (
      <main className={styles.missing}>
        <OutageScreen problem={problem} onRetry={retry} />
      </main>
    )
  }
  if (collection === undefined) {
    return (
      <main className={styles.waiting}>
        <Spinner size="lg" ariaLabel={texts.common.loading} />
      </main>
    )
  }
  const beer = collection.beers.find(({ id }) => id === beerId)
  if (beer === undefined) {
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
  return <BeerDetails key={beer.id} beer={beer} />
}
