import { replace, type RouteObject } from 'react-router'
import { receiveInvitation } from '@/features/account/invitation'
import { readPendingCode } from '@/features/account/pendingCode'
import { isSigningUp } from '@/features/account/signUp'
import { PATHS } from '@/shared/paths'
import { MainLayout } from './MainLayout'
import { MemberRoute } from './MemberRoute'
import { ErrorPage } from './pages/ErrorPage'
import { LoadingPage } from './pages/LoadingPage'
import { RootLayout } from './RootLayout'
import { VisitorRoute } from './VisitorRoute'

const visitorRoutes: RouteObject[] = [
  {
    path: PATHS.home,
    loader: receiveInvitation,
    lazy: async () => ({ Component: (await import('@/features/account/HomePage')).HomePage }),
  },
  {
    path: PATHS.signIn,
    lazy: async () => ({ Component: (await import('@/features/account/EmailPage')).EmailPage }),
  },
  {
    path: PATHS.code,
    loader: () => readPendingCode() ?? replace(PATHS.signIn),
    lazy: async () => ({ Component: (await import('@/features/account/CodePage')).CodePage }),
  },
  {
    path: PATHS.newProfile,
    loader: () => (isSigningUp() ? null : replace(PATHS.signIn)),
    lazy: async () => ({
      Component: (await import('@/features/account/NewProfilePage')).NewProfilePage,
    }),
  },
]

const memberRoutes: RouteObject[] = [
  { path: PATHS.app, loader: () => replace(PATHS.collection) },
  {
    path: PATHS.scan,
    lazy: async () => ({ Component: (await import('@/features/scan/ScanPage')).ScanPage }),
  },
  {
    path: `${PATHS.collection}/:beerId/change`,
    lazy: async () => ({
      Component: (await import('@/features/collection/SuggestChangePage')).SuggestChangePage,
    }),
  },
  {
    path: PATHS.settings,
    lazy: async () => ({
      Component: (await import('./pages/MemberSettingsPage')).MemberSettingsPage,
    }),
  },
  {
    path: PATHS.reviews,
    lazy: async () => ({ Component: (await import('@/features/admin/ReviewsPage')).ReviewsPage }),
  },
  {
    path: `${PATHS.reviews}/:additionId`,
    lazy: async () => ({ Component: (await import('@/features/admin/ReviewPage')).ReviewPage }),
  },
  {
    path: `${PATHS.claims}/:claimId`,
    lazy: async () => ({ Component: (await import('@/features/admin/ClaimPage')).ClaimPage }),
  },
  {
    path: `${PATHS.changes}/:changeId`,
    lazy: async () => ({ Component: (await import('@/features/admin/ChangePage')).ChangePage }),
  },
  {
    path: PATHS.catalog,
    lazy: async () => ({ Component: (await import('@/features/admin/CatalogPage')).CatalogPage }),
  },
  {
    path: `${PATHS.catalog}/:beerId`,
    lazy: async () => ({ Component: (await import('@/features/admin/EntryPage')).EntryPage }),
  },
  {
    path: PATHS.merge,
    lazy: async () => ({ Component: (await import('@/features/admin/MergePage')).MergePage }),
  },
  {
    path: `${PATHS.memberAdditions}/:username`,
    lazy: async () => ({
      Component: (await import('@/features/admin/MemberAdditionsPage')).MemberAdditionsPage,
    }),
  },
  {
    path: PATHS.findFriend,
    lazy: async () => ({
      Component: (await import('@/features/friends/FindFriendPage')).FindFriendPage,
    }),
  },
  {
    path: PATHS.following,
    lazy: async () => ({
      Component: (await import('@/features/friends/MembersPage')).FollowingPage,
    }),
  },
  {
    path: PATHS.followers,
    lazy: async () => ({
      Component: (await import('@/features/friends/MembersPage')).FollowersPage,
    }),
  },
  {
    path: `${PATHS.members}/:username`,
    lazy: async () => ({ Component: (await import('@/features/friends/MemberPage')).MemberPage }),
  },
  {
    Component: MainLayout,
    children: [
      {
        path: PATHS.collection,
        lazy: async () => ({
          Component: (await import('@/features/collection/CollectionPage')).CollectionPage,
        }),
      },
      {
        path: `${PATHS.collection}/:beerId`,
        lazy: async () => ({
          Component: (await import('@/features/collection/BeerPage')).BeerPage,
        }),
      },
      {
        path: PATHS.profile,
        lazy: async () => ({
          Component: (await import('@/features/profile/ProfilePage')).ProfilePage,
        }),
      },
      {
        path: PATHS.friends,
        lazy: async () => ({
          Component: (await import('@/features/friends/FriendsPage')).FriendsPage,
        }),
      },
      {
        path: PATHS.activity,
        lazy: async () => ({
          Component: (await import('@/features/friends/ActivityPage')).ActivityPage,
        }),
      },
    ],
  },
]

const publicRoutes: RouteObject[] = [
  {
    path: PATHS.privacy,
    lazy: async () => ({ Component: (await import('./pages/PrivacyPage')).PrivacyPage }),
  },
  {
    path: PATHS.legalNotice,
    lazy: async () => ({ Component: (await import('./pages/LegalNoticePage')).LegalNoticePage }),
  },
]

const productionRoutes: RouteObject[] = [
  ...publicRoutes,
  { Component: VisitorRoute, children: visitorRoutes },
  { Component: MemberRoute, children: memberRoutes },
  {
    path: '*',
    lazy: async () => ({
      Component: (await import('./pages/NotFoundPage')).NotFoundPage,
    }),
  },
]

const developmentRoutes: RouteObject[] = [
  {
    path: '/design',
    lazy: async () => ({ Component: (await import('./design/DesignPage')).DesignPage }),
  },
]

export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    HydrateFallback: LoadingPage,
    ErrorBoundary: ErrorPage,
    children: import.meta.env.DEV ? [...developmentRoutes, ...productionRoutes] : productionRoutes,
  },
]
