import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { createQueryClient } from '@/shared/api/queryClient'
import { loadPageTexts, textsReadOnce } from '@/shared/i18n/pageTexts'
import { PATHS } from '@/shared/paths'
import { withTexts } from '@/shared/test/withTexts'
import { ActivityPage } from './ActivityPage'
import { BlockedMembersPage } from './BlockedMembersPage'
import { CommonBeersPage } from './CommonBeersPage'
import { FindFriendPage } from './FindFriendPage'
import { FollowersPage, FollowingPage } from './MembersPage'
import { FriendsLeaderboardPage, WorldLeaderboardPage } from './LeaderboardPage'
import { MemberCollectionPage } from './MemberCollectionPage'
import { MemberExtrasPage } from './MemberExtrasPage'
import { MemberPage } from './MemberPage'

const PAGES = [
  { path: PATHS.friends, ...textsReadOnce, Component: FriendsLeaderboardPage },
  { path: PATHS.worldLeaderboard, ...textsReadOnce, Component: WorldLeaderboardPage },
  { path: PATHS.findFriend, Component: FindFriendPage },
  { path: PATHS.following, Component: FollowingPage },
  { path: PATHS.followers, Component: FollowersPage },
  { path: `${PATHS.members}/:username`, element: <MemberPage seriesFigure="Their series" /> },
  { path: `${PATHS.members}/:username/comparison/beers`, Component: CommonBeersPage },
  { path: `${PATHS.members}/:username/collection`, Component: MemberCollectionPage },
  {
    path: `${PATHS.members}/:username/extras`,
    loader: loadPageTexts,
    Component: MemberExtrasPage,
  },
  { path: `${PATHS.collection}/:beerId`, element: 'A beer' },
  { path: PATHS.blockedMembers, loader: loadPageTexts, Component: BlockedMembersPage },
  { path: PATHS.activity, Component: ActivityPage },
  { path: PATHS.profile, element: 'My profile' },
]

export function openFriends(address: string) {
  const router = createMemoryRouter(PAGES, { initialEntries: [address] })
  const client = createQueryClient()
  const app = (
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  return { router, client, ...render(withTexts(app)) }
}
