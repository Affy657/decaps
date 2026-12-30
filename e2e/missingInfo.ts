import type { Page } from '@playwright/test'
import { answerMember } from './account'
import { SAMPLE_COLLECTION } from './sampleCollection'
import { attachCode, gained, progress } from './scan'

const PAGE = '/app/collection/nearly-empty'
const [sample, ...others] = SAMPLE_COLLECTION.beers
const NEARLY_EMPTY = {
  ...sample,
  id: 'nearly-empty',
  name: 'Galéjade Mystère',
  color: null,
  style: null,
  alcoholByVolume: null,
  missingPhotos: sample.formats.map(({ format }) => format),
  awaitedFields: ['style', 'color', 'alcoholByVolume'],
}

async function openNearlyEmpty(page: Page, address: string) {
  await answerMember(page)
  await page.route(/\/api\/me\/collection$/, (route) =>
    route.fulfill({ json: { ...SAMPLE_COLLECTION, beers: [NEARLY_EMPTY, ...others] } }),
  )
  await page.route(/\/change-requests$/, (route) => route.fulfill({ status: 204 }))
  await page.goto(address)
}

const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()

async function openWhatIsMissing(page: Page, address: string) {
  await openNearlyEmpty(page, address)
  await page.getByRole('button', { name: /^Il manque son degré/ }).click()
}

const openQuestion = (fact: string) => async (page: Page, address: string) => {
  await openWhatIsMissing(page, address)
  await press(page, fact)
  await page.getByRole('dialog').waitFor()
}

async function sendStrength(page: Page, address: string) {
  await openQuestion('Son degré')(page, address)
  await page.getByRole('textbox', { name: 'Degré' }).fill('5,5')
  await press(page, 'Envoyer')
  await page.getByRole('dialog', { name: 'Tout est juste ?' }).waitFor()
}

export const MISSING_INFO_SCREENS = [
  { address: PAGE, name: 'a page almost empty', open: openNearlyEmpty },
  { address: PAGE, name: 'all that it misses', open: openWhatIsMissing },
  { address: PAGE, name: 'its missing strength', open: openQuestion('Son degré') },
  { address: PAGE, name: 'its missing style', open: openQuestion('Son style') },
  { address: PAGE, name: 'the warning before its strength leaves', open: sendStrength },
  {
    address: PAGE,
    name: 'the thanks for its strength',
    open: async (page: Page, address: string) => {
      await sendStrength(page, address)
      await press(page, 'J’ai vérifié, j’envoie')
      await page.getByText('Merci, on vérifie ça.').waitFor()
    },
  },
  {
    address: '/app/scan',
    name: 'the question after an addition',
    open: async (page: Page) => {
      await attachCode(page, {
        ...gained,
        outcome: 'newBeer',
        beer: NEARLY_EMPTY,
        beerCount: 8,
        progress,
      })
      await page.getByRole('button', { name: /Il manque son degré/ }).waitFor()
    },
  },
]
