import { Link } from 'react-router'
import { FillingFrames } from '@/features/beers/FrameGrid'
import { withShownName } from '@/features/beers/shownName'
import { WishTile } from '@/features/beers/WishTile'
import cardStyles from '@/features/collection/BeerCard.module.css'
import { useWishes } from '@/features/collection/useWishes'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { WantedPoster } from '@/features/friends/EmptyPictures'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import { SearchedList } from '@/features/friends/SearchedList'
import type { WishedBeer } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { useListInSteps } from '@/shared/useListInSteps'
import layoutStyles from '@/styles/layout.module.css'
import styles from './WishesPage.module.css'

const STEP = 60
const LOADING_FRAMES = 9

type NamedWish = WishedBeer & { readonly name: string }

function WishList({ wishes }: { readonly wishes: readonly NamedWish[] }) {
  const texts = useTexts()
  const { listRef, shown, nextCount, showNext } = useListInSteps(wishes, STEP)
  return (
    <div className={styles.list}>
      <ul ref={listRef} className={layoutStyles.beerTiles} aria-label={texts.wishes.title}>
        {shown.map((beer) => (
          <li key={beer.id}>
            <Link className={cardStyles.card} to={beerPath(beer.id)} aria-label={beer.name}>
              <WishTile beer={beer} />
            </Link>
          </li>
        ))}
      </ul>
      {nextCount > 0 && (
        <Button variant="ghost" onClick={showNext}>
          {texts.wishes.next(nextCount)}
        </Button>
      )}
    </div>
  )
}

function NoWish() {
  const { wishes } = useTexts()
  return (
    <EmptyPanel picture={<WantedPoster />} title={wishes.emptyTitle} text={wishes.emptyText}>
      <ButtonLink to={PATHS.activity}>{wishes.seeFriends}</ButtonLink>
    </EmptyPanel>
  )
}

export function WishesPage() {
  const texts = useTexts()
  const { wishes } = texts
  return (
    <Screen
      title={wishes.title}
      info={{ title: wishes.title, text: wishes.info }}
      onBack={useGoBack(PATHS.series)}
      aboveBar
    >
      <Loaded query={useWishes()} loading={<FillingFrames count={LOADING_FRAMES} />}>
        {(wished) =>
          wished.length > 0 ? (
            <SearchedList
              items={wished.map((beer) => withShownName(beer, texts))}
              nameOf={({ name }) => name}
              label={wishes.search}
              nothing={wishes.nothing}
              isSuggesting
            >
              {(found) => <WishList wishes={found} />}
            </SearchedList>
          ) : (
            <NoWish />
          )
        }
      </Loaded>
    </Screen>
  )
}
