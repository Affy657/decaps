import { replace, type RouteObject } from 'react-router'
import { receiveGoogleReturn } from '@/features/account/googleSignIn'
import { HomePage } from '@/features/account/HomePage'
import { forgetAskedPage, forgetInviter } from '@/features/account/inviter'
import { readPendingCode } from '@/features/account/pendingCode'
import { receiveVisitor } from '@/features/account/receiveVisitor'
import { isSigningUp } from '@/features/account/signUp'
import { CollectionPage } from '@/features/collection/CollectionPage'
import { loadPageTexts, textsReadOnce } from '@/shared/i18n/pageTexts'
import {
  beerChangePath,
  beerPhotoPath,
  beerLinkPath,
  breweryPath,
  memberPath,
  PATHS,
  rightFormatPath,
  seriesPath,
} from '@/shared/paths'
import { loadWayOut } from './loadWayOut'
import { AdminRoute } from './AdminRoute'
import { BeerLinkRoute } from './BeerLinkRoute'
import { MainLayout } from './MainLayout'
import { MemberRoute } from './MemberRoute'
import { ErrorPage } from './pages/ErrorPage'
import { LoadingPage } from './pages/LoadingPage'
import { ProfileLinkRoute } from './ProfileLinkRoute'
import { RootLayout } from './RootLayout'
import type { NamedScreen } from './useScreenChange'
import { VisitorRoute } from './VisitorRoute'
import { WayOut } from './WayOut'

const named = (title: NamedScreen['title']): { readonly handle: NamedScreen } => ({
  handle: { title },
})

const adminPages = () => import('@/features/admin/adminPages')
const memberPages = () => import('@/features/friends/memberPages')
const settingsPages = () => import('./pages/settingsPages')
const seriesPages = () => import('@/features/series/seriesPages')

const wayOut = { loader: loadWayOut, Component: WayOut }

const visitorRoutes: RouteObject[] = [
  {
    ...wayOut,
    children: [{ path: PATHS.home, loader: receiveVisitor, Component: HomePage }],
  },
  {
    path: PATHS.signIn,
    ...named(({ signIn }) => signIn.emailTitle),
    lazy: async () => ({ Component: (await import('@/features/account/signInPages')).EmailPage }),
  },
  {
    path: PATHS.code,
    ...named(({ signIn }) => signIn.codeTitle),
    loader: () => readPendingCode() ?? replace(PATHS.signIn),
    lazy: async () => ({ Component: (await import('@/features/account/signInPages')).CodePage }),
  },
  {
    path: PATHS.invitation,
    ...named(({ invitation }) => invitation.missing),
    lazy: async () => ({
      Component: (await import('@/features/account/signInPages')).InvitationPage,
    }),
  },
  {
    path: PATHS.googleReturn,
    ...named(({ common }) => common.loading),
    loader: receiveGoogleReturn,
    Component: LoadingPage,
  },
  {
    path: PATHS.newProfile,
    ...named(({ newProfile }) => newProfile.title),
    loader: () => (isSigningUp() ? null : replace(PATHS.signIn)),
    lazy: async () => ({
      Component: (await import('@/features/account/signInPages')).NewProfilePage,
    }),
  },
]

const adminRoutes: RouteObject[] = [
  {
    path: PATHS.reviews,
    ...named(({ admin }) => admin.title),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).ReviewsPage }),
  },
  {
    path: `${PATHS.reviews}/:additionId`,
    ...named(({ admin }) => admin.oneAddition),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).ReviewPage }),
  },
  {
    path: `${PATHS.queues}/:queue`,
    ...named(({ admin }) => admin.title),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).QueuePage }),
  },
  {
    path: `${PATHS.extraReviews}/:extraAdditionId`,
    ...named(({ admin }) => admin.checkExtra),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await adminPages()).ExtraReviewPage,
    }),
  },
  {
    path: `${PATHS.claims}/:claimId`,
    ...named(({ admin }) => admin.checkCode),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).ClaimPage }),
  },
  {
    path: `${PATHS.changes}/:changeId`,
    ...named(({ admin }) => admin.changeTitle),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).ChangePage }),
  },
  {
    path: PATHS.catalog,
    ...named(({ admin }) => admin.beers),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).CatalogPage }),
  },
  {
    path: `${PATHS.catalog}/new`,
    ...named(({ admin }) => admin.addBeer),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).NewEntryPage }),
  },
  {
    path: `${PATHS.knownCodes}/:gtin`,
    ...named(({ admin }) => admin.moveCode),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).MoveCodePage }),
  },
  {
    path: `${PATHS.catalog}/:beerId`,
    ...named(({ admin }) => admin.correctBeer),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).EntryPage }),
  },
  {
    path: `${PATHS.reports}/:reportId`,
    ...named(({ admin }) => admin.reportTitle),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).ReportPage }),
  },
  {
    path: `${PATHS.receivedFeedback}/:feedbackId`,
    ...named(({ admin }) => admin.feedbackTitle),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await adminPages()).MemberFeedbackPage,
    }),
  },
  {
    path: PATHS.knownBreweries,
    ...named(({ admin }) => admin.breweries),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await adminPages()).BreweriesPage,
    }),
  },
  {
    path: `${PATHS.knownBreweries}/:breweryId`,
    ...named(({ admin }) => admin.correctBrewery),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await adminPages()).BreweryEntryPage,
    }),
  },
  {
    path: PATHS.merge,
    ...named(({ admin }) => admin.mergeTwo),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).MergePage }),
  },
  {
    path: PATHS.secondCheck,
    ...named(({ admin }) => admin.secondCheck),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await adminPages()).SecondCheckPage,
    }),
  },
  {
    path: PATHS.usage,
    ...named(({ admin }) => admin.usage),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await adminPages()).UsagePage }),
  },
  {
    path: PATHS.assistant,
    ...named(({ admin }) => admin.assistant),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await adminPages()).AssistantPage,
    }),
  },
  {
    path: PATHS.connectAssistant,
    ...named(({ admin }) => admin.connectAssistant),
    loader: () => {
      forgetAskedPage()
      return loadPageTexts()
    },
    lazy: async () => ({
      Component: (await adminPages()).ConnectAssistantPage,
    }),
  },
  {
    path: `${PATHS.memberAdditions}/:username`,
    ...named(({ admin }) => admin.additions),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await adminPages()).MemberAdditionsPage,
    }),
  },
]

const memberRoutes: RouteObject[] = [
  { path: PATHS.app, loader: () => replace(PATHS.collection) },
  {
    path: PATHS.scan,
    ...named(({ navigation }) => navigation.scan),
    lazy: async () => ({ Component: (await import('@/features/scan/ScanPage')).ScanPage }),
  },
  {
    path: beerChangePath(':beerId'),
    ...named(({ suggestChange }) => suggestChange.title),
    lazy: async () => ({
      Component: (await import('@/features/collection/SuggestChangePage')).SuggestChangePage,
    }),
  },
  {
    path: beerPhotoPath(':beerId', ':format'),
    ...named(({ identify }) => identify.noCameraTitle),
    lazy: async () => ({
      Component: (await import('@/features/identify/BeerPhotoPage')).BeerPhotoPage,
    }),
  },
  {
    path: breweryPath(':breweryId'),
    ...named(({ brewery }) => brewery.title),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await import('@/features/breweries/BreweryPage')).BreweryPage,
    }),
  },
  {
    path: rightFormatPath(':beerId', ':format'),
    ...named(({ whichFormat }) => whichFormat.title),
    lazy: async () => ({
      Component: (await import('@/features/collection/RightFormatPage')).RightFormatPage,
    }),
  },
  {
    path: PATHS.settings,
    ...named(({ settings }) => settings.title),
    lazy: async () => ({
      Component: (await settingsPages()).MemberSettingsPage,
    }),
  },
  {
    path: PATHS.devices,
    ...named(({ settings }) => settings.devices),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await settingsPages()).DevicesPage }),
  },
  {
    path: PATHS.blockedMembers,
    ...named(({ settings }) => settings.blockedMembers),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await memberPages()).BlockedMembersPage,
    }),
  },
  {
    path: PATHS.notificationSettings,
    ...named(({ notifications }) => notifications.title),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await settingsPages()).NotificationSettingsPage,
    }),
  },
  {
    path: PATHS.myData,
    ...named(({ settings }) => settings.myData),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await settingsPages()).MyDataPage }),
  },
  {
    path: PATHS.feedback,
    ...named(({ memberFeedback }) => memberFeedback.title),
    lazy: async () => ({
      Component: (await import('@/features/feedback/FeedbackPage')).FeedbackPage,
    }),
  },
  {
    path: PATHS.news,
    ...named(({ news }) => news.title),
    lazy: async () => ({ Component: (await import('./pages/NewsPage')).NewsPage }),
  },
  {
    path: PATHS.alcoholFacts,
    ...named(({ tools }) => tools.facts),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await import('@/features/tools/toolsPages')).AlcoholFactsPage,
    }),
  },
  {
    path: PATHS.unitPrice,
    ...named(({ tools }) => tools.unitPrice),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await import('@/features/tools/toolsPages')).UnitPricePage,
    }),
  },
  {
    path: PATHS.bloodAlcohol,
    ...named(({ tools }) => tools.bloodAlcohol),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await import('@/features/tools/toolsPages')).BloodAlcoholPage,
    }),
  },
  {
    Component: AdminRoute,
    children: [
      {
        loader: loadPageTexts,
        lazy: async () => ({
          Component: (await adminPages()).AdminLayout,
        }),
        children: adminRoutes,
      },
    ],
  },
  {
    path: PATHS.editProfile,
    ...named(({ profile }) => profile.edit),
    lazy: async () => ({
      Component: (await import('@/features/profile/profilePages')).EditProfilePage,
    }),
  },
  {
    path: PATHS.favorites,
    ...named(({ profile }) => profile.favorites),
    lazy: async () => ({
      Component: (await import('@/features/profile/profilePages')).FavoritesPage,
    }),
  },
  {
    path: PATHS.extras,
    ...named(({ extras }) => extras.title),
    lazy: async () => ({ Component: (await import('@/features/extras/ExtrasPage')).ExtrasPage }),
  },
  {
    path: PATHS.notifications,
    ...named(({ notifications }) => notifications.title),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await settingsPages()).NotificationsPage,
    }),
  },
  {
    path: PATHS.sentBeers,
    ...named(({ sentBeers }) => sentBeers.title),
    lazy: async () => ({ Component: (await import('./pages/SentBeersPage')).SentBeersPage }),
  },
  {
    path: seriesPath(':seriesId'),
    ...named(({ series }) => series.one),
    lazy: async () => ({ Component: (await seriesPages()).SeriesPage }),
  },
  {
    path: PATHS.findFriend,
    ...named(({ friends }) => friends.find),
    lazy: async () => ({
      Component: (await memberPages()).FindFriendPage,
    }),
  },
  {
    path: PATHS.following,
    ...named(({ friends }) => friends.followingTitle),
    lazy: async () => ({
      Component: (await memberPages()).FollowingPage,
    }),
  },
  {
    path: PATHS.followers,
    ...named(({ friends }) => friends.followersTitle),
    lazy: async () => ({
      Component: (await memberPages()).FollowersPage,
    }),
  },
  {
    path: `${PATHS.members}/:username`,
    ...named(({ friends }) => friends.memberTitle),
    loader: () => {
      forgetInviter()
      return null
    },
    lazy: async () => ({
      Component: (await import('./pages/MemberProfilePage')).MemberProfilePage,
    }),
  },
  {
    path: `${PATHS.members}/:username/collection`,
    ...named(({ memberCollection }) => memberCollection.screen),
    lazy: async () => ({
      Component: (await memberPages()).MemberCollectionPage,
    }),
  },
  {
    path: `${PATHS.members}/:username/extras`,
    ...named(({ extras }) => extras.title),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await memberPages()).MemberExtrasPage,
    }),
  },
  {
    path: `${PATHS.members}/:username/series`,
    ...named(({ series }) => series.title),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await seriesPages()).MemberSeriesPage,
    }),
  },
  {
    path: `${PATHS.members}/:username/series/:seriesId`,
    ...named(({ series }) => series.one),
    loader: loadPageTexts,
    lazy: async () => ({
      Component: (await seriesPages()).MemberOneSeriesPage,
    }),
  },
  {
    path: `${PATHS.members}/:username/comparison`,
    ...named(({ friends }) => friends.memberTitle),
    loader: ({ params: { username = '' } }) => replace(memberPath(username)),
  },
  {
    path: `${PATHS.members}/:username/comparison/beers`,
    ...named(({ comparison }) => comparison.commonBeers),
    lazy: async () => ({
      Component: (await memberPages()).CommonBeersPage,
    }),
  },
  {
    Component: MainLayout,
    children: [
      {
        path: PATHS.collection,
        ...named(({ navigation }) => navigation.collection),
        Component: CollectionPage,
      },
      {
        path: `${PATHS.collection}/:beerId`,
        ...named(({ beerPage }) => beerPage.title),
        loader: loadPageTexts,
        lazy: async () => ({
          Component: (await import('./pages/CollectedBeerPage')).CollectedBeerPage,
        }),
      },
      {
        path: PATHS.wishes,
        ...named(({ wishes }) => wishes.title),
        lazy: async () => ({ Component: (await import('./pages/WishesPage')).WishesPage }),
      },
      {
        path: PATHS.series,
        ...named(({ series }) => series.title),
        lazy: async () => ({
          Component: (await seriesPages()).AllSeriesPage,
        }),
      },
      {
        path: PATHS.breweries,
        ...named(({ breweries }) => breweries.title),
        loader: loadPageTexts,
        lazy: async () => ({
          Component: (await import('@/features/breweries/BreweriesPage')).BreweriesPage,
        }),
      },
      {
        path: PATHS.map,
        ...named(({ map }) => map.title),
        loader: loadPageTexts,
        lazy: async () => ({ Component: (await import('@/features/map/MapPage')).MapPage }),
      },
      {
        path: PATHS.profile,
        ...named(({ navigation }) => navigation.profile),
        lazy: async () => ({
          Component: (await import('./pages/MyProfilePage')).MyProfilePage,
        }),
      },
      {
        path: PATHS.friends,
        ...named(({ friends }) => friends.friendsLeaderboard),
        ...textsReadOnce,
        lazy: async () => ({
          Component: (await import('@/features/friends/friendsPages')).FriendsLeaderboardPage,
        }),
      },
      {
        path: PATHS.worldLeaderboard,
        ...named(({ friends }) => friends.worldLeaderboard),
        ...textsReadOnce,
        lazy: async () => ({
          Component: (await import('@/features/friends/friendsPages')).WorldLeaderboardPage,
        }),
      },
      {
        path: PATHS.activity,
        ...named(({ activity }) => activity.title),
        lazy: async () => ({
          Component: (await import('@/features/friends/friendsPages')).ActivityPage,
        }),
      },
    ],
  },
]

const publicRoutes: RouteObject[] = [
  {
    path: PATHS.game,
    ...named(({ game }) => game.title),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await import('@/features/game/GamePage')).GamePage }),
  },
  {
    path: PATHS.privacy,
    ...named(({ about }) => about.privacy),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await import('./pages/PrivacyPage')).PrivacyPage }),
  },
  {
    path: PATHS.legalNotice,
    ...named(({ about }) => about.legalNotice),
    loader: loadPageTexts,
    lazy: async () => ({ Component: (await import('./pages/LegalNoticePage')).LegalNoticePage }),
  },
]

const productionRoutes: RouteObject[] = [
  ...publicRoutes,
  { Component: VisitorRoute, children: visitorRoutes },
  { Component: MemberRoute, children: memberRoutes },
  {
    Component: BeerLinkRoute,
    children: [
      {
        path: beerLinkPath(':beerId'),
        ...named(({ beerPage }) => beerPage.title),
        loader: receiveVisitor,
        lazy: async () => ({
          Component: (await import('@/features/collection/PublicBeerPage')).PublicBeerPage,
        }),
      },
    ],
  },
  {
    Component: ProfileLinkRoute,
    children: [
      {
        ...wayOut,
        children: [
          {
            path: '/:username',
            ...named(({ friends }) => friends.memberTitle),
            loader: receiveVisitor,
            lazy: async () => ({
              Component: (await import('@/features/account/ProfileLinkPage')).ProfileLinkPage,
            }),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    ...named(({ notFound }) => notFound.title),
    lazy: async () => ({
      Component: (await import('./pages/NotFoundPage')).NotFoundPage,
    }),
  },
]

const developmentRoutes: RouteObject[] = [
  {
    path: '/design',
    loader: loadPageTexts,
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
