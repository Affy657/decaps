import { clsx } from 'clsx'
import { useEffect, useRef, type ComponentType, type ReactNode, type RefObject } from 'react'
import { useCollection } from '@/features/collection/useCollection'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import type { PageTexts } from '@/shared/i18n/pageTexts'
import { forgetWelcomeTour } from '@/shared/welcomeTour'
import { AimedBeer } from './AimedBeer'
import { FilledAlbums } from './FilledAlbums'
import { FriendsPodium } from './FriendsPodium'
import { RisingLevel, type RisingLevelProps } from './RisingLevel'
import { useSwipe } from './useSwipe'
import { useTourPage } from './useTourPage'
import styles from './WelcomeTour.module.css'

type TourTexts = PageTexts['welcomeTour']

export type WelcomeTourProps = {
  readonly texts: TourTexts
  readonly onLeave: () => void
}

type PictureProps = Pick<WelcomeTourProps, 'texts'> & RisingLevelProps

const PAGES = [
  { name: 'scan', Picture: AimedBeer },
  { name: 'albums', Picture: FilledAlbums },
  { name: 'friends', Picture: FriendsPodium },
  { name: 'level', Picture: RisingLevel },
] as const satisfies readonly {
  readonly name: keyof TourTexts['pages']
  readonly Picture: ComponentType<PictureProps>
}[]
const LAST = PAGES.length - 1

type DotsProps = Pick<WelcomeTourProps, 'texts'> & {
  readonly page: number
}

function Dots({ texts, page }: DotsProps) {
  return (
    <span className={styles.dots} role="img" aria-label={texts.page(page + 1, PAGES.length)}>
      {PAGES.map(({ name }, index) => (
        <i key={name} className={clsx(styles.dot, index === page && styles.current)} />
      ))}
    </span>
  )
}

type TurnedPageProps = {
  readonly title: RefObject<HTMLHeadingElement | null>
  readonly isBackward: boolean
  readonly children: ReactNode
}

function TurnedPage({ title, isBackward, children }: TurnedPageProps) {
  useEffect(() => arriveAtTop(title.current), [title])
  return (
    <div className={clsx(styles.picture, isBackward && styles.backward)} aria-hidden="true">
      {children}
    </div>
  )
}

export function WelcomeTour({ texts, onLeave }: WelcomeTourProps) {
  const { page, isBackward, goOn, goBack, leave } = useTourPage(LAST, () => {
    forgetWelcomeTour()
    onLeave()
  })
  const { collection } = useCollection()
  const swipe = useSwipe({ onLeft: goOn, onRight: goBack })
  const title = useRef<HTMLHeadingElement>(null)
  const { name, Picture } = PAGES[page] ?? PAGES[0]
  const words = texts.pages[name]
  const isLast = page === LAST
  return (
    <main className={styles.tour} {...swipe}>
      <MessageScreen
        title={words.title}
        titleRef={title}
        description={words.text}
        picture={
          <TurnedPage key={name} title={title} isBackward={isBackward}>
            <Picture texts={texts} gains={collection?.experienceGains} />
          </TurnedPage>
        }
      >
        <Dots texts={texts} page={page} />
        <Button fullWidth onClick={isLast ? leave : goOn}>
          {isLast ? texts.start : texts.next}
        </Button>
      </MessageScreen>
      <span className={styles.skip}>
        <Button variant="ghost" onClick={leave}>
          {texts.skip}
        </Button>
      </span>
    </main>
  )
}
