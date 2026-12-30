import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { refusal, stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { breweryWith } from './testReviews'

const NEW = '/app/admin/breweries/new'
const FACTICE = '/app/admin/breweries/factice'
const NEW_ID = '11111111-1111-4111-8111-111111111111'
const noContent = () => new Response(null, { status: 204 })

function open(address: string, answers = {}) {
  vi.spyOn(crypto, 'randomUUID').mockReturnValue(NEW_ID)
  const requests = stubApi({
    'GET /admin/breweries': () => Response.json([breweryWith()]),
    'PUT /admin/breweries/factice': noContent,
    [`PUT /admin/breweries/${NEW_ID}`]: noContent,
    ...answers,
  })
  const changes = () => requests.filter(({ route }) => !route.startsWith('GET'))
  return { ...openAdmin(address), changes }
}

const save = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Enregistrer la brasserie' }))

describe('BreweryEntryPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('adds a brewery, then goes back to the list', async () => {
    const { changes, container, router } = open(NEW)
    await userEvent.type(await screen.findByLabelText('Nom'), 'Les Fariboles')
    await userEvent.selectOptions(screen.getByLabelText('Pays'), 'Allemagne')
    expect(await axe(container)).toHaveNoViolations()
    await save()
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/admin/breweries'))
    expect(changes()).toEqual([
      {
        route: `PUT /admin/breweries/${NEW_ID}`,
        body: {
          name: 'Les Fariboles',
          country: 'de',
          city: null,
          coordinates: null,
          foundedIn: null,
          story: null,
        },
      },
    ])
  })

  it('corrects a brewery from what is known', async () => {
    const { changes } = open(FACTICE)
    const city = await screen.findByLabelText('Ville')
    expect(city).toHaveValue('Faussebourg')
    expect(screen.getByLabelText('Année de création')).toHaveValue('1897')
    await userEvent.clear(city)
    await userEvent.type(city, 'Gand')
    await userEvent.type(screen.getByLabelText('Latitude, longitude'), '51.05, 3.72')
    await save()
    await waitFor(() => expect(changes()).toHaveLength(1))
    expect(changes()[0]?.body).toMatchObject({
      name: 'Brasserie de la Factice',
      city: 'Gand',
      coordinates: { latitude: 51.05, longitude: 3.72 },
    })
  })

  it('removes a logo after a confirmation, and stays on the brewery', async () => {
    const logo = '/api/breweries/factice/logos/0a1b'
    const { changes, router } = open(FACTICE, {
      'GET /admin/breweries': () =>
        Response.json([breweryWith({ logo: changes().length === 0 ? logo : null })]),
      'DELETE /admin/breweries/factice/logo': noContent,
    })
    await userEvent.click(await screen.findByRole('button', { name: 'Retirer le logo' }))
    const question = within(await screen.findByRole('dialog', { name: 'Retirer ce logo ?' }))
    await userEvent.click(question.getByRole('button', { name: 'Retirer le logo' }))
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Retirer le logo' })).not.toBeInTheDocument(),
    )
    expect(changes().map(({ route }) => route)).toEqual(['DELETE /admin/breweries/factice/logo'])
    expect(router.state.location.pathname).toBe(FACTICE)
  })

  it('has no logo to remove when the brewery has none', async () => {
    open(FACTICE)
    expect(await screen.findByLabelText('Nom')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Retirer le logo' })).not.toBeInTheDocument()
  })

  it('says what is missing, and sends nothing', async () => {
    const { changes } = open(NEW)
    await save()
    expect(screen.getByRole('alert')).toHaveTextContent('Donne au moins un nom et un pays')
    expect(changes()).toEqual([])
  })

  it('says that the name is taken, and keeps what I typed', async () => {
    open(FACTICE, { 'PUT /admin/breweries/factice': refusal(409, 'breweryNameTaken') })
    await userEvent.type(await screen.findByLabelText('Nom'), ' bis')
    await save()
    expect(await screen.findByText('Cette brasserie existe déjà.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nom')).toHaveValue('Brasserie de la Factice bis')
  })

  it('leads back to the list when the brewery does not exist', async () => {
    open('/app/admin/breweries/nowhere')
    expect(
      await screen.findByRole('heading', { name: 'Cette brasserie n’existe pas' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir la liste' })).toHaveAttribute(
      'href',
      '/app/admin/breweries',
    )
  })
})
