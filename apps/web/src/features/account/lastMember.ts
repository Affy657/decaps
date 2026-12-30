import { forgetCopies } from '@/shared/api/copies'
import { forgetComparedPrices } from '@/shared/comparedPrices'
import { forgetDrinkLog } from '@/shared/drinkLog'
import { forgetRecentBeers } from '@/shared/recentBeers'
import { forgetShownNumbers } from '@/shared/shownNumbers'
import { forgetStrikes } from '@/shared/strikesKnown'
import { forgetWelcomeTour } from '@/shared/welcomeTour'

export function forgetPhoneOfLastMember(): void {
  forgetDrinkLog()
  forgetRecentBeers()
  forgetComparedPrices()
  forgetStrikes()
  forgetShownNumbers()
  forgetWelcomeTour()
  forgetCopies()
}
