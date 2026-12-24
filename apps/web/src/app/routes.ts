import type { RouteObject } from 'react-router'
import { ErrorPage } from './pages/ErrorPage'
import { LoadingPage } from './pages/LoadingPage'

const productionRoutes: RouteObject[] = [
  {
    path: '/',
    lazy: async () => ({ Component: (await import('@/features/scan/ScanPage')).ScanPage }),
  },
  {
    path: '/collection',
    lazy: async () => ({ Component: (await import('./pages/CollectionPage')).CollectionPage }),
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
    lazy: async () => ({ Component: (await import('./pages/DesignPage')).DesignPage }),
  },
]

export const routes: RouteObject[] = [
  {
    HydrateFallback: LoadingPage,
    ErrorBoundary: ErrorPage,
    children: import.meta.env.DEV ? [...developmentRoutes, ...productionRoutes] : productionRoutes,
  },
]
