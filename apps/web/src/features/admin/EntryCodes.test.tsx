import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { refusal, stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { wholeEntryWith } from './testReviews'

const MISREAD = '/admin/codes/02000000000909'
const REPLACEMENT = `PUT ${MISREAD}/replacement`

function open(answers = {}) {
  const requests = stubApi({
    'GET /admin/beers/canular-cerise': () => Response.json(wholeEntryWith()),
    'GET /admin/breweries': () => Response.json([]),
    [REPLACEMENT]: () => new Response(null, { status: 204 }),
    ...answers,
  })
  const page = openAdmin('/app/admin/beers/canular-cerise')
  const changes = () => requests.filter(({ route }) => !route.startsWith('GET'))
  return { ...page, changes }
}

const misreadCode = async () =>
  within(await screen.findByRole('listitem', { name: 'Code 2 000000 000909' }))

async function askForTheRightCode() {
  const code = await misreadCode()
  await userEvent.click(code.getByRole('button', { name: 'Remplacer le code' }))
  return within(screen.getByRole('dialog', { name: 'Remplacer ce code ?' }))
}

type AskedSheet = Awaited<ReturnType<typeof askForTheRightCode>>

async function replaceBy(sheet: AskedSheet, typed: string) {
  await userEvent.type(sheet.getByLabelText('Le bon code'), typed)
  await userEvent.click(sheet.getByRole('button', { name: 'Remplacer le code' }))
}

describe('EntryCodes', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('replaces a misread code by the one printed on the package', async () => {
    const { changes, container } = open()
    const sheet = await askForTheRightCode()
    expect(await axe(container)).toHaveNoViolations()
    await replaceBy(sheet, '2 000000 000015')
    await waitFor(() =>
      expect(changes()).toEqual([{ route: REPLACEMENT, body: { gtin: '02000000000015' } }]),
    )
  })

  it.each([
    ['20000', 'Il faut 8 ou 13 chiffres'],
    ['2000000000016', 'Ce code-barres n’est pas valide.'],
    ['2000000000909', 'C’est déjà ce code.'],
  ])('refuses %s before sending anything', async (typed, problem) => {
    const { changes } = open()
    const sheet = await askForTheRightCode()
    await replaceBy(sheet, typed)
    expect(sheet.getByRole('alert')).toHaveTextContent(problem)
    expect(changes()).toEqual([])
    await userEvent.type(sheet.getByLabelText('Le bon code'), '{Backspace}')
    expect(sheet.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('forgets what I typed when I keep the code', async () => {
    open()
    const sheet = await askForTheRightCode()
    await replaceBy(sheet, '20000')
    await userEvent.click(sheet.getByRole('button', { name: 'Garder le code' }))
    const askedAgain = await askForTheRightCode()
    expect(askedAgain.getByLabelText('Le bon code')).toHaveValue('')
    expect(askedAgain.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('says that the right code leads to another beer', async () => {
    open({ [REPLACEMENT]: refusal(409, 'codeTaken') })
    const sheet = await askForTheRightCode()
    await replaceBy(sheet, '2000000000015')
    expect(await sheet.findByRole('alert')).toHaveTextContent(
      'Ce code-barres est déjà au catalogue',
    )
  })

  it('leads to the move of a code', async () => {
    open()
    expect((await misreadCode()).getByRole('link', { name: 'Déplacer le code' })).toHaveAttribute(
      'href',
      '/app/admin/codes/02000000000909?beer=canular-cerise&name=Canular+Cerise',
    )
  })
})
