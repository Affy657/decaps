import type { Profile } from '@/shared/api/client'
import { answering, DONE, onceSent } from '@/shared/simulation/simulation'
import type { SimulatedAnswers } from '@/shared/simulation/simulatedAnswers'
import { CATALOG_BEER, COLLECTION, SERIES, WISHES } from './sampleBeers'
import { LOGOS, MAPPED_BREWERIES } from './sampleBreweries'
import { EXTRAS, seenByOthers } from './sampleExtras'
import {
  BLOCKED,
  FEED,
  FOLLOWED,
  FOLLOWERS,
  LUCAS,
  LUCAS_BEERS,
  myPile,
  NOTHING_SENT,
  PODIUM_FRIENDS,
  RECIPIENTS,
} from './sampleFriends'
import { NOTHING_TO_COMPLETE } from './sampleGaps'
import { EVERY_NOTIFICATION } from './sampleNotifications'
import { TWO_PASSKEYS } from './samplePasskeys'
import { NOTHING_NEW } from './sampleRecap'
import {
  BREWERIES,
  BREWERIES_WITHOUT_LOGO,
  ENTRIES,
  ENTRY,
  NOTHING_TO_CHECK,
  SUSPENDED_MEMBER,
} from './sampleReviews'
import { NEW_BEER } from './sampleScans'
import { SECOND_CHECK_PASSED } from './sampleSecondCheck'
import { TWO_SESSIONS } from './sampleSessions'
import { worldOf, worldWithMe } from './sampleWorld'

export const memberAnswers = (profile: Profile): SimulatedAnswers => ({
  'PATCH /me': answering(profile),
  'PUT /me/photo': answering(profile),
  'GET /me/invitation': answering({ code: 'simulation' }),
  'GET /me/collection': answering(COLLECTION),
  'GET /me/wishes': answering(WISHES),
  'GET /me/extras': answering(EXTRAS),
  'GET /me/strikes': answering([]),
  'GET /me/sessions': answering(TWO_SESSIONS),
  'GET /me/passkeys': answering(TWO_PASSKEYS),
  'GET /me/additions': answering([]),
  'GET /me/leaderboard': answering([...PODIUM_FRIENDS, myPile(profile.username)]),
  ...worldOf(worldWithMe(profile.username, 128)),
  'GET /me/feed': answering(FEED),
  'GET /me/sent-beers': answering(NOTHING_SENT),
  'GET /me/notifications': answering(EVERY_NOTIFICATION),
  'GET /me/notifications/new': answering({ count: 0 }),
  'GET /me/recap': answering(NOTHING_NEW),
  'PUT /me/notifications/seen': DONE,
  'GET /me/notifications/muted': answering({ kinds: [] }),
  'PUT /me/notifications/muted': DONE,
  'GET /me/following': answering(FOLLOWED),
  'GET /me/followers': answering(FOLLOWERS),
  'GET /me/blocked-members': answering(BLOCKED),
  'GET /me/collection/{beer}/recipients': answering(RECIPIENTS),
  'GET /members': answering(FOLLOWED),
  'GET /members/{username}': answering(LUCAS),
  'GET /members/{username}/collection': answering(LUCAS_BEERS),
  'GET /members/{username}/extras': answering(seenByOthers(EXTRAS.slice(0, LUCAS.extraCount))),
  'GET /series': answering(SERIES),
  'GET /breweries': answering(MAPPED_BREWERIES),
  'GET /beers': answering([]),
  'GET /beers/{beer}': answering(CATALOG_BEER),
  'GET /breweries/{brewery}': answering({
    id: 'factice',
    name: 'Brasserie de la Factice',
    country: 'be',
    city: 'Faussebourg-sur-Escaut',
    foundedIn: 1897,
    story: null,
    beers: ['la-factice-blonde', 'la-factice-ambree', CATALOG_BEER.id],
    logo: LOGOS.factice,
  }),
  'POST /me/scans': answering(NEW_BEER),
  'POST /codes': answering(NEW_BEER),
  'GET /admin/second-check': answering(SECOND_CHECK_PASSED),
  'GET /admin/reviews': answering(NOTHING_TO_CHECK),
  'GET /admin/catalog-gaps': answering(NOTHING_TO_COMPLETE),
  'GET /admin/beers': answering(ENTRIES),
  'GET /admin/beers/{beer}': answering(ENTRY),
  'GET /admin/breweries': onceSent(
    'DELETE /admin/breweries/{brewery}/logo',
    answering(BREWERIES),
    answering(BREWERIES_WITHOUT_LOGO),
  ),
  'GET /admin/members/{username}/additions': answering(SUSPENDED_MEMBER),
})
