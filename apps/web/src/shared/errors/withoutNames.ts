import type { Breadcrumb, ErrorEvent } from '@sentry/browser'

const NAME_IN_ADDRESS = /(\/(?:members|profiles|following))\/[^/?#]+/g
const PROFILE_LINK = /^(https?:\/\/[^/]+)?\/(?!(?:app|legal|privacy)\/?$)[^/?#]+\/?$/
const SOMEONE = 'someone'

export const withoutName = (address: string) =>
  address.replaceAll(NAME_IN_ADDRESS, `$1/${SOMEONE}`).replace(PROFILE_LINK, `$1/${SOMEONE}`)

const withoutNamesIn = (facts: Readonly<Record<string, unknown>>) =>
  Object.fromEntries(
    Object.entries(facts).map(([key, fact]) => [
      key,
      typeof fact === 'string' ? withoutName(fact) : fact,
    ]),
  )

function quiet({ data, ...breadcrumb }: Breadcrumb): Breadcrumb {
  return data === undefined ? breadcrumb : { ...breadcrumb, data: withoutNamesIn(data) }
}

export function withoutNames(event: ErrorEvent): ErrorEvent {
  const { request, breadcrumbs = [] } = event
  return {
    ...event,
    request: { ...request, url: withoutName(request?.url ?? '') },
    breadcrumbs: breadcrumbs.map(quiet),
  }
}
