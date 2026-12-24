import type { RouteObject } from 'react-router'
import { MainLayout } from './MainLayout'
import { ErrorPage } from './pages/ErrorPage'
import { LoadingPage } from './pages/LoadingPage'
import { RootLayout } from './RootLayout'

const productionRoutes: RouteObject[] = [
  {
    path: '/',
    lazy: async () => ({ Component: (await import('@/features/scan/ScanPage')).ScanPage }),
  },
  {
    Component: MainLayout,
    children: [
      {
        path: '/collection',
        lazy: async () => ({
          Component: (await import('@/features/collection/CollectionPage')).CollectionPage,
        }),
      },
      {
        path: '/collection/:beerId',
        lazy: async () => ({
          Component: (await import('@/features/collection/BeerPage')).BeerPage,
        }),
      },
      ...['/activity', '/friends', '/profile'].map((path) => ({
        path,
        lazy: async () => ({
          Component: (await import('./pages/ComingSoonPage')).ComingSoonPage,
        }),
      })),
    ],
  },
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
