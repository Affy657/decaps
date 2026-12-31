import type { Page } from '@playwright/test'
import { answerMember, SENT_BY } from './account'
import { SAMPLE_COLLECTION } from './sampleCollection'

const CAP = /Touche pour décapsuler/
const { word: _word, rating: _rating, ...INES } = SENT_BY
const { progress } = SAMPLE_COLLECTION
const APPROVALS = ['additionApproved', 'photoApproved', 'changeApproved']

const approvalOf = (kind: string, place: number) => {
  const beer = SAMPLE_COLLECTION.beers[place]
  return {
    id: kind,
    kind,
    sender: null,
    beer: {
      id: beer?.id,
      name: beer?.name,
      color: beer?.color,
      isToFind: false,
      format: beer?.formats[0]?.format,
      catalogPhoto: null,
    },
    receivedAt: '2026-12-24T12:00:00Z',
    isNew: true,
    earnedExperience: 5,
  }
}

const follower = {
  ...approvalOf('newFollower', 0),
  sender: INES,
  beer: null,
  earnedExperience: 0,
}

const RECAP = {
  notifications: [...APPROVALS.map((kind, place) => approvalOf(kind, place)), follower],
  earnedExperience: 15,
  progressBefore: { ...progress, level: progress.level - 1, levelProgress: 0.9, tier: null },
  progress,
}

const recapWaiting =
  (recap: object, answer = answerMember) =>
  async (page: Page, address: string): Promise<void> => {
    await answer(page)
    await page.route(/\/api\/me\/strikes$/, (route) => route.fulfill({ json: [] }))
    await page.route(/\/api\/me\/recap$/, (route) => route.fulfill({ json: recap }))
    await page.goto(address)
    await page.getByRole('button', { name: CAP }).waitFor()
  }

const recapPoured =
  (...waiting: Parameters<typeof recapWaiting>) =>
  async (page: Page, address: string): Promise<void> => {
    await recapWaiting(...waiting)(page, address)
    await page.getByRole('button', { name: CAP }).click()
    await page.getByRole('button', { name: 'Je prends !' }).waitFor()
  }

export const recapScreens = (...waiting: Parameters<typeof recapWaiting>) => [
  { address: '/app/collection', name: 'the cap of what is new', open: recapWaiting(...waiting) },
  { address: '/app/collection', name: 'what is new', open: recapPoured(...waiting) },
]

export const RECAP_SCREENS = recapScreens(RECAP)
