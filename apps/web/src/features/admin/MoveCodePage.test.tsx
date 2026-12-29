import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { refusal, stubApi } from '@/shared/test/answers'
import { clickButton } from './clickButton'
import { openAdmin } from './openAdmin'
import { entryWith, wholeEntryWith } from './testReviews'

const START = '/app/admin/codes/02000000000909?beer=canular-cerise&name=Canular+Cerise'
const CHOSEN = `${START}&other=canular-griotte&otherName=Canular+Griotte`
const MOVE = 'PUT /admin/codes/02000000000909/beer'

const MIXED = entryWith({ id: 'canular-cerise', name: 'Canular Cerise' })
const RIGHT = entryWith({ id: 'canular-griotte', name: 'Canular Griotte', alcoholByVolume: 0 })

function open(address: string, answers = {}) {
  const requests = stubApi({
    'GET /admin/beers': () => Response.json([MIXED, RIGHT]),
    'GET /admin/beers/canular-griotte': () =>
      Response.json(wholeEntryWith({ id: RIGHT.id, name: RIGHT.name })),
    'GET /admin/breweries': () => Response.json([]),
    [MOVE]: () => new Response(null, { status: 204 }),
    ...answers,
  })
  const changes = () => requests.filter(({ route }) => !route.startsWith('GET'))
  return { ...openAdmin(address), changes }
}

describe('MoveCodePage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('looks for the beer that the code belongs to, the present one left out', async () => {
    const { container } = open(START)
    expect(await screen.findByRole('heading', { name: 'Déplacer le code' })).toBeInTheDocument()
    expect(screen.getByText('Code 2 000000 000909')).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Chercher une fiche' }), 'canular')
    expect(await screen.findByRole('link', { name: /^Canular Griotte/ })).toHaveAttribute(
      'href',
      CHOSEN,
    )
    expect(screen.queryByRole('link', { name: /^Canular Cerise/ })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Créer une nouvelle fiche' })).toHaveAttribute(
      'href',
      '/app/admin/beers/new?code=02000000000909&beer=canular-cerise&name=Canular+Cerise',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('moves the code after a comparison, then opens the beer that receives it', async () => {
    const { changes, router } = open(CHOSEN)
    expect(await screen.findByRole('heading', { name: 'Canular Cerise' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Canular Griotte' })).toBeInTheDocument()
    expect(screen.getByText(/^0\s%$/)).toBeInTheDocument()
    expect(changes()).toEqual([])
    await clickButton('Déplacer le code')
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/app/admin/beers/canular-griotte'),
    )
    expect(changes()).toEqual([{ route: MOVE, body: { beer: 'canular-griotte' } }])
  })

  it('says that the other beer has to be checked first', async () => {
    open(CHOSEN, { [MOVE]: refusal(409, 'beerToCheck') })
    await clickButton('Déplacer le code')
    expect(await screen.findByRole('alert')).toHaveTextContent('encore à vérifier')
  })

  it.each([
    ['the beer left the catalog', `${START}&other=gone&otherName=Gone`],
    ['the address names no beer', '/app/admin/codes/02000000000909'],
  ])('says it when %s', async (_, address) => {
    open(address)
    expect(
      await screen.findByRole('heading', { name: 'Aucune fiche avec ce nom' }),
    ).toBeInTheDocument()
  })
})
