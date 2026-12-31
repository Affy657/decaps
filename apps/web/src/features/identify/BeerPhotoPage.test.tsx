import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { BeerPhotoPage } from './BeerPhotoPage'
import { shootBeer } from './beerShot'
import { mockPhoto, PHOTO as TAKEN } from './testPhoto'

vi.mock('./beerShot')
vi.mock('./shrinkPhoto')
vi.mock('./useBeerCamera')

const COLLECTION = 'GET /me/collection'
const PHOTO = 'PUT /me/collection/postiche/formats/bottle33/photo'
const noContent = () => new Response(null, { status: 204 })

function answerWith(answer: () => Response | Promise<Response>) {
  const requests = stubApi({
    [COLLECTION]: () => {
      const isSent = requests.some(({ route }) => route === PHOTO)
      return Response.json(collectionOf(ownedBeer({ missingPhotos: isSent ? [] : ['bottle33'] })))
    },
    [PHOTO]: answer,
  })
  return requests
}

const BEER_PAGE = '/app/collection/postiche'
const PHOTO_PAGE = `${BEER_PAGE}/formats/bottle33/photo`

function open(initialEntries = [BEER_PAGE, PHOTO_PAGE]) {
  const router = createMemoryRouter(
    [
      { path: '/', element: 'The home' },
      { path: '/app/scan', element: 'The scan' },
      { path: '/app/collection/:beerId', element: 'The beer page' },
      { path: '/app/collection/:beerId/formats/:format/photo', Component: BeerPhotoPage },
    ],
    { initialEntries },
  )
  return { router, ...render(withApp(<RouterProvider router={router} />)) }
}

const press = async (name: string) => userEvent.click(await screen.findByRole('button', { name }))

async function take() {
  const page = open()
  await press('Prendre la photo')
  await screen.findByRole('heading', { name: 'Vérifie ta photo' })
  return page
}

const sentCount = (requests: ReturnType<typeof stubApi>) =>
  requests.filter(({ route }) => route === PHOTO).length

describe('BeerPhotoPage', () => {
  beforeEach(() => {
    mockPhoto()
    answerWith(noContent)
  })

  afterEach(() => {
    vi.resetAllMocks()
    vi.unstubAllGlobals()
  })

  it('names the beer to photograph and its format', async () => {
    const { container } = open()
    expect(await screen.findByRole('heading', { name: 'Ajoute une photo' })).toHaveFocus()
    expect(screen.getByText('Postiche en bouteille 33 cl')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bouteille' })).toBePressed()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('sends the photo once it is checked, then goes back to the beer', async () => {
    const requests = answerWith(noContent)
    const { container } = await take()
    expect(sentCount(requests)).toBe(0)
    expect(await axe(container)).toHaveNoViolations()
    await press('Envoyer')
    expect(await screen.findByRole('heading', { name: 'Merci pour la photo !' })).toHaveFocus()
    expect(sentCount(requests)).toBe(1)
    expect(await axe(container)).toHaveNoViolations()
    await press('Voir la bière')
    expect(await screen.findByText('The beer page')).toBeInTheDocument()
  })

  it('reads the collection again, which now holds the photo', async () => {
    const requests = answerWith(noContent)
    await take()
    await press('Envoyer')
    await vi.waitFor(() =>
      expect(requests.map(({ route }) => route)).toEqual([COLLECTION, PHOTO, COLLECTION]),
    )
    expect(screen.getByRole('heading', { name: 'Merci pour la photo !' })).toBeInTheDocument()
  })

  it('takes the photo again, also with the back button of the phone', async () => {
    const { router } = await take()
    await press('Reprendre la photo')
    await press('Prendre la photo')
    await screen.findByRole('heading', { name: 'Vérifie ta photo' })
    await act(() => router.navigate(-1))
    expect(await screen.findByRole('heading', { name: 'Ajoute une photo' })).toBeInTheDocument()
  })

  it('keeps the photo when the server refuses it, to send it again', async () => {
    answerWith(refusal(429, 'tooManyAdditions'))
    await take()
    await press('Envoyer')
    expect(await screen.findByRole('alert')).toHaveTextContent('Tu as fait tous tes ajouts du jour')
    answerWith(noContent)
    await press('Envoyer')
    expect(await screen.findByRole('heading', { name: 'Merci pour la photo !' })).toBeVisible()
  })

  it('warns about a poor photo, and still sends it when the member insists', async () => {
    const requests = answerWith(noContent)
    vi.mocked(shootBeer).mockResolvedValueOnce({ photo: TAKEN, problem: 'tinted' })
    open()
    await press('Prendre la photo')
    expect(await screen.findByRole('heading', { name: 'Ambiance boîte de nuit' })).toHaveFocus()
    await press('Envoyer quand même')
    expect(await screen.findByRole('heading', { name: 'Merci pour la photo !' })).toBeVisible()
    expect(sentCount(requests)).toBe(1)
  })

  it('stays on the photo while it is being sent', async () => {
    const requests = answerWith(() => heldAnswer().promise)
    const { router } = await take()
    await press('Envoyer')
    await press('Reprendre la photo')
    await act(() => router.navigate(-1))
    expect(screen.getByRole('heading', { name: 'Vérifie ta photo' })).toBeInTheDocument()
    expect(sentCount(requests)).toBe(1)
  })

  it('goes back to the beer without a photo', async () => {
    open()
    await press('Fermer')
    expect(await screen.findByText('The beer page')).toBeInTheDocument()
  })

  it('leads to the scanned beer without a photo, from which going back skips the camera', async () => {
    const { router } = open(['/', '/app/scan'])
    await act(() => router.navigate(PHOTO_PAGE, { replace: true }))
    await press('Fermer')
    expect(await screen.findByText('The beer page')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?format=bottle33')
    await act(() => router.navigate(-1))
    expect(screen.getByText('The home')).toBeInTheDocument()
  })

  it('leads to the beer when it already has a photo', async () => {
    stubApi({ [COLLECTION]: () => Response.json(collectionOf(ownedBeer())) })
    open()
    expect(await screen.findByText('The beer page')).toBeInTheDocument()
  })

  it('leads to the beer when the format of the address does not exist', async () => {
    open([`${BEER_PAGE}/formats/bathtub/photo`])
    expect(await screen.findByText('The beer page')).toBeInTheDocument()
  })
})
