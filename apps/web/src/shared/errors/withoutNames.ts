import type { Breadcrumb, ErrorEvent } from '@sentry/browser'

const NAME_IN_ADDRESS = /(\/(?:members|profiles|following))\/[^/?#]+/g
const PROFILE_LINK = /^(https?:\/\/[^/]+)?\/(?!(?:app|legal|privacy)\/?$)[^/?#]+\/?$/
const INVITATION_IN_ADDRESS = /([?&]invitation=)[^&#]*/g
const QUERY_START = /[?#]/
const SOMEONE = 'someone'
const HIDDEN = 'hidden'

export function withoutName(address: string): string {
  const [path = ''] = address.split(QUERY_START, 1)
  if (PROFILE_LINK.test(path)) return path.replace(PROFILE_LINK, `$1/${SOMEONE}`)
  return address
    .replaceAll(NAME_IN_ADDRESS, `$1/${SOMEONE}`)
    .replaceAll(INVITATION_IN_ADDRESS, `$1${HIDDEN}`)
}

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
