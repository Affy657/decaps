import { keep, readKept } from '@/shared/storage'
import { userAgent } from '@/shared/userAgent'

const OF_AN_APP =
  /FBAN|FBAV|FB_IAB|IABMV|Instagram|Barcelona|Snapchat|BytedanceWebview|musical_ly|LinkedInApp|; wv\)/
const EMBEDDED_BROWSER = 'embedded-browser'
const CHOSEN = 'chosen'

export const isEmbeddedBrowser = () => OF_AN_APP.test(userAgent())

export const isWayOutDue = () => isEmbeddedBrowser() && readKept(EMBEDDED_BROWSER) !== CHOSEN

export const chooseEmbeddedBrowser = () => keep(EMBEDDED_BROWSER, CHOSEN)
