import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { withApp } from '@/shared/test/withApp'
import { PATHS } from '@/shared/paths'
import { EditProfilePage } from './EditProfilePage'
import { FavoritesPage } from './FavoritesPage'
import { ProfilePage } from './ProfilePage'

export const SERIES_FIGURE = 'My series'

export function openProfile(path: string = PATHS.profile) {
  const router = createMemoryRouter(
    [
      {
        path: PATHS.profile,
        element: (
          <ProfilePage people={null} seriesFigure={<a href={PATHS.series}>{SERIES_FIGURE}</a>} />
        ),
      },
      { path: PATHS.editProfile, Component: EditProfilePage },
      { path: PATHS.favorites, Component: FavoritesPage },
      { path: '*', element: null },
    ],
    { initialEntries: [path] },
  )
  const { container } = render(withApp(<RouterProvider router={router} />))
  return {
    container,
    address: () => router.state.location.pathname,
    search: () => router.state.location.search,
  }
}
