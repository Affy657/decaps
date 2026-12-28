import { reviewsWith } from './testReviews'
import { openAdmin } from './openAdmin'
import { stubApi } from '@/shared/test/answers'

type Reviews = Parameters<typeof reviewsWith>[0]
type Answers = Parameters<typeof stubApi>[0]

export function openForReview(address: string, reviews: Reviews, answers: Answers) {
  const requests = stubApi({
    'GET /admin/reviews': () => Response.json(reviewsWith(reviews)),
    ...answers,
  })
  const page = openAdmin(address)
  return {
    ...page,
    changes: () => requests.filter(({ route }) => !route.startsWith('GET')),
    address: () => page.router.state.location.pathname,
  }
}
