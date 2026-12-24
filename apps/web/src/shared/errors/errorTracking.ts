import {
  breadcrumbsIntegration,
  captureException,
  init,
  type ExhaustiveDataCollection,
} from '@sentry/browser'
import { withoutNames } from './withoutNames'

const TELLS_ABOUT_THE_MEMBER = new Set(['BrowserSession', 'Console'])

const NOTHING_PERSONAL = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: false, response: false },
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
  frameContextLines: 0,
} satisfies ExhaustiveDataCollection

export function trackErrors(dsn: string, version: string) {
  init({
    dsn,
    release: `decaps-web@${version}`,
    dataCollection: NOTHING_PERSONAL,
    beforeSend: withoutNames,
    integrations: (defaults) => [
      ...defaults.filter(({ name }) => !TELLS_ABOUT_THE_MEMBER.has(name)),
      breadcrumbsIntegration({ dom: false }),
    ],
  })
  return (error: unknown) => {
    captureException(error)
  }
}
