import type { createBrowserRouter } from 'react-router'

type Router = Pick<ReturnType<typeof createBrowserRouter>, 'state' | 'subscribe'>

export function onPageChange(router: Router, listener: (isBroken: boolean) => void) {
  let { pathname } = router.state.location
  router.subscribe(({ location, errors }) => {
    if (location.pathname === pathname) return
    pathname = location.pathname
    listener(errors !== null)
  })
}
