import { Link } from 'react-router'
import { BeerTile } from '@/features/beers/BeerTile'
import { FillingFrames, GhostFrames } from '@/features/beers/FrameGrid'
import { withShownName } from '@/features/beers/shownName'
import cardStyles from '@/features/collection/BeerCard.module.css'
import { useWishes } from '@/features/collection/useWishes'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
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
import styles from './WishesPage.module.css'

const STEP = 60
const LOADING_FRAMES = 9
const MISSING_FRAMES = 3

type NamedWish = WishedBeer & { readonly name: string }

function WishList({ wishes }: { readonly wishes: readonly NamedWish[] }) {
  const texts = useTexts()
  const { listRef, shown, nextCount, showNext } = useListInSteps(wishes, STEP)
  return (
    <div className={styles.list}>
      <ul ref={listRef} className={styles.tiles} aria-label={texts.wishes.title}>
        {shown.map((beer) => (
          <li key={beer.id}>
            <Link className={cardStyles.card} to={beerPath(beer.id)} aria-label={beer.name}>
              <BeerTile beer={beer} format={beer.format} rating={null} opens={beer.id} />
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
    <EmptyPanel
      picture={<GhostFrames count={MISSING_FRAMES} />}
      title={wishes.emptyTitle}
      text={wishes.emptyText}
    >
      <ButtonLink to={PATHS.activity}>{wishes.seeFriends}</ButtonLink>
    </EmptyPanel>
  )
}

export function WishesPage() {
  const texts = useTexts()
  const { common, wishes } = texts
  return (
    <Screen
      title={wishes.title}
      info={{ ariaLabel: common.about(wishes.title), text: wishes.info }}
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
