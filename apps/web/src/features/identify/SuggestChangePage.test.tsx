import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { shootBeer } from './beerShot'
import { SuggestChangePage } from './SuggestChangePage'
import { mockPhoto, PHOTO as TAKEN } from './testPhoto'

vi.mock('./beerShot')
vi.mock('./shrinkPhoto')
vi.mock('./useBeerCamera')

const CHANGES = 'POST /beers/postiche/change-requests'
const PHOTO = 'PUT /me/collection/postiche/formats/bottle33/photo'
const COLLECTION = 'GET /me/collection'
const noContent = () => new Response(null, { status: 204 })

function answerWith(answer: () => Response | Promise<Response>) {
  return stubApi({
    [COLLECTION]: () => Response.json(collectionOf(ownedBeer({ style: null }))),
    [CHANGES]: answer,
  })
}

async function open(search = '') {
  const router = createMemoryRouter(
    [
      { path: '/app/collection/:beerId', element: 'The beer page' },
      { path: '/app/collection/:beerId/change', Component: SuggestChangePage },
    ],
    { initialEntries: [`/app/collection/postiche/change${search}`] },
  )
  const page = render(withApp(<RouterProvider router={router} />))
  await screen.findByRole('heading', { name: 'Proposer un changement' })
  return { router, ...page }
}

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const CONFIRM = 'J’ai vérifié, j’envoie'
const warning = () => screen.queryByRole('dialog', { name: 'Tout est juste ?' })
async function send() {
  await press('Envoyer')
  await press(CONFIRM)
}
const sentChanges = (requests: ReturnType<typeof stubApi>) =>
  requests.filter(({ route }) => route === CHANGES).map(({ body }) => body)

const take = async () => {
  await press('Photo')
  await press('Prendre la photo')
  return screen.findByRole('img', { name: 'Ta photo' })
}
const routes = (requests: ReturnType<typeof stubApi>) =>
  requests.filter(({ route }) => route !== COLLECTION).map(({ route }) => route)
const answerPhotoWith = (photo: () => Response, changes = noContent) =>
  stubApi({
    [COLLECTION]: () => Response.json(collectionOf(ownedBeer())),
    [PHOTO]: photo,
    [CHANGES]: changes,
  })

describe('SuggestChangePage', () => {
  beforeEach(() => {
    mockPhoto()
    answerWith(noContent)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  describe('with a better photo', () => {
    it('opens the camera, then sends the photo alone', async () => {
      const requests = answerPhotoWith(noContent)
      const { container } = await open()
      await press('Photo')
      expect(screen.getByRole('heading', { name: 'La nouvelle photo' })).toHaveFocus()
      expect(screen.getByText('Postiche en bouteille 33 cl')).toBeInTheDocument()
      await press('Prendre la photo')
      expect(await screen.findByRole('img', { name: 'Ta photo' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Photo' })).toBePressed()
      expect(await axe(container)).toHaveNoViolations()
      await send()
      expect(await screen.findByRole('heading', { name: 'Merci' })).toHaveFocus()
      expect(routes(requests)).toEqual([PHOTO])
    })

    it('sends the photo with the other changes', async () => {
      const requests = answerPhotoWith(noContent)
      await open()
      await press('Couleur')
      await press('Ambrée')
      await take()
      expect(screen.getByRole('button', { name: 'Ambrée' })).toBePressed()
      await send()
      await screen.findByRole('heading', { name: 'Merci' })
      expect(routes(requests)).toEqual([PHOTO, CHANGES])
    })

    it('photographs the format that the beer page showed', async () => {
      const beer = ownedBeer({
        formats: [
          {
            format: 'bottle33',
            addedAt: '2026-12-22T12:00:00Z',
            correctableCode: null,
            volumeCentiliters: 33,
          },
          {
            format: 'can50',
            addedAt: '2026-12-22T12:00:00Z',
            correctableCode: null,
            volumeCentiliters: 50,
          },
        ],
      })
      stubApi({ [COLLECTION]: () => Response.json(collectionOf(beer)) })
      await open('?format=can50')
      await press('Photo')
      expect(screen.getByText('Postiche en canette 50 cl')).toBeInTheDocument()
    })

    it('closes the camera without a photo, by its button or the one of the phone', async () => {
      const { router } = await open()
      await press('Photo')
      await press('Fermer')
      expect(screen.getByRole('button', { name: 'Photo' })).not.toBePressed()
      await press('Photo')
      await act(() => router.navigate(-1))
      expect(await screen.findByRole('button', { name: 'Photo' })).not.toBePressed()
    })

    it('takes the photo back', async () => {
      await open()
      await take()
      await press('Photo')
      expect(screen.queryByRole('img', { name: 'Ta photo' })).not.toBeInTheDocument()
      await press('Envoyer')
      expect(screen.getByRole('alert')).toHaveTextContent('Choisis ce qu’on change')
    })

    it('keeps the first photo when the member closes the camera instead of taking another', async () => {
      await open()
      await take()
      await press('Reprendre')
      await press('Fermer')
      expect(screen.getByRole('img', { name: 'Ta photo' })).toBeInTheDocument()
    })

    it('says that a photo is poor before keeping it', async () => {
      vi.mocked(shootBeer).mockResolvedValue({ photo: TAKEN, problem: 'blurry' })
      await open()
      await press('Photo')
      await press('Prendre la photo')
      expect(await screen.findByRole('heading', { name: 'Ça a bougé !' })).toHaveFocus()
      await press('Reprendre la photo')
      await press('Prendre la photo')
      await screen.findByRole('heading', { name: 'Ça a bougé !' })
      await press('Garder quand même')
      expect(screen.getByRole('img', { name: 'Ta photo' })).toBeInTheDocument()
    })

    it('forgets a poor photo when the member closes the camera', async () => {
      vi.mocked(shootBeer).mockResolvedValue({ photo: TAKEN, problem: 'blurry' })
      await open()
      await press('Photo')
      await press('Prendre la photo')
      await screen.findByRole('heading', { name: 'Ça a bougé !' })
      await press('Reprendre la photo')
      await press('Fermer')
      expect(screen.getByRole('button', { name: 'Photo' })).not.toBePressed()
    })

    it('keeps everything when the server refuses the photo', async () => {
      const requests = answerPhotoWith(refusal(429, 'tooManyAdditions'))
      await open()
      await press('Couleur')
      await press('Ambrée')
      await take()
      await send()
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Tu as fait tous tes ajouts du jour',
      )
      expect(screen.getByRole('img', { name: 'Ta photo' })).toBeInTheDocument()
      expect(routes(requests)).toEqual([PHOTO])
      await press('Photo')
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  it('asks what to change about this beer', async () => {
    const { container } = await open()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    expect(screen.getByText('Postiche')).toBeInTheDocument()
    await press('Envoyer')
    expect(screen.getByRole('alert')).toHaveTextContent('Choisis ce qu’on change')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('sends the right color, then goes back to the beer', async () => {
    const requests = answerWith(noContent)
    const { container } = await open()
    await press('Couleur')
    expect(screen.getByText('Sur sa fiche : Blonde')).toBeInTheDocument()
    await press('Ambrée')
    expect(screen.getByRole('button', { name: 'Ambrée' })).toHaveAttribute('aria-pressed', 'true')
    expect(await axe(container)).toHaveNoViolations()
    await send()
    expect(await screen.findByRole('heading', { name: 'Merci' })).toHaveFocus()
    expect(sentChanges(requests)).toEqual([{ corrections: [{ field: 'color', value: 'amber' }] }])
    await press('Retour à la fiche')
    expect(await screen.findByText('The beer page')).toBeInTheDocument()
  })

  it('warns about strikes before anything leaves', async () => {
    const requests = answerWith(noContent)
    const { container } = await open()
    await press('Couleur')
    await press('Ambrée')
    await press('Envoyer')
    expect(warning()).toHaveTextContent('Si tu envoies n’importe quoi, tu peux recevoir un blâme.')
    expect(screen.getAllByRole('term').map((rank) => rank.textContent)).toEqual([
      '1er blâme',
      '2e blâme',
      '3e blâme',
    ])
    expect(warning()).toHaveTextContent('Si tu te trompes de bonne foi, tu ne risques rien.')
    expect(await axe(container)).toHaveNoViolations()
    expect(sentChanges(requests)).toEqual([])
  })

  it('goes back to the changes to read them again', async () => {
    const requests = answerWith(noContent)
    await open()
    await press('Couleur')
    await press('Ambrée')
    await press('Envoyer')
    await press('Fermer')
    expect(warning()).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ambrée' })).toHaveAttribute('aria-pressed', 'true')
    expect(sentChanges(requests)).toEqual([])
  })

  it('warns only once every change is ready', async () => {
    await open()
    await press('Couleur')
    await press('Envoyer')
    expect(warning()).not.toBeInTheDocument()
  })

  it('sends the right strength with a comma', async () => {
    const requests = answerWith(noContent)
    await open()
    await press('Degré')
    expect(screen.getByText('Sur sa fiche : 5 %')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Le bon degré'), '5,5')
    await send()
    await screen.findByRole('heading', { name: 'Merci' })
    expect(sentChanges(requests)).toEqual([
      { corrections: [{ field: 'alcoholByVolume', value: '5.5' }] },
    ])
  })

  it('starts from the name of the beer', async () => {
    const requests = answerWith(noContent)
    await open()
    await press('Nom')
    expect(screen.getByLabelText('Le bon nom')).toHaveValue('Postiche')
    await press('Envoyer')
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Les grands esprits se rencontrent, c’est déjà écrit sur la fiche',
    )
    await userEvent.type(screen.getByLabelText('Le bon nom'), ' Soleil')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await send()
    await screen.findByRole('heading', { name: 'Merci' })
    expect(sentChanges(requests)).toEqual([
      { corrections: [{ field: 'name', value: 'Postiche Soleil' }] },
    ])
  })

  it('sends several changes together, without the one taken back', async () => {
    const requests = answerWith(noContent)
    const { container } = await open()
    await press('Degré')
    await press('Couleur')
    await press('Style')
    await press('Nom')
    await userEvent.type(screen.getByLabelText('Le bon degré'), '6')
    await userEvent.type(screen.getByLabelText('Le bon nom'), ' Soleil')
    await press('Ambrée')
    await press('Style')
    expect(screen.queryByRole('group', { name: 'Le bon style' })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await send()
    await screen.findByRole('heading', { name: 'Merci' })
    expect(sentChanges(requests)).toEqual([
      {
        corrections: [
          { field: 'name', value: 'Postiche Soleil' },
          { field: 'color', value: 'amber' },
          { field: 'alcoholByVolume', value: '6' },
        ],
      },
    ])
  })

  it('shows every problem at once, brings the first into view, and drops the one being fixed', async () => {
    const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView')
    const requests = answerWith(noContent)
    await open()
    await press('Couleur')
    await press('Style')
    expect(scrolled).not.toHaveBeenCalled()
    await press('Envoyer')
    const [color, style] = screen.getAllByRole('alert')
    expect(color).toHaveTextContent('Choisis sa couleur')
    expect(style).toHaveTextContent('Choisis son style')
    expect(scrolled.mock.contexts).toEqual([color])
    await press('Ambrée')
    expect(screen.getByRole('alert')).toHaveTextContent('Choisis son style')
    expect(sentChanges(requests)).toEqual([])
  })

  it('asks for a style that the beer page lacks', async () => {
    await open()
    await press('Style')
    expect(screen.getByText('Pas encore indiqué sur la fiche.')).toBeInTheDocument()
    await press('Envoyer')
    expect(screen.getByRole('alert')).toHaveTextContent('Choisis son style')
  })

  it('refuses a strength that is not a number', async () => {
    const requests = answerWith(noContent)
    await open()
    await press('Degré')
    await userEvent.type(screen.getByLabelText('Le bon degré'), 'fort')
    await press('Envoyer')
    expect(screen.getByLabelText('Le bon degré')).toBeInvalid()
    expect(sentChanges(requests)).toEqual([])
  })

  it('keeps the change when the server refuses', async () => {
    answerWith(refusal(500, 'unexpected'))
    await open()
    await press('Couleur')
    await press('Ambrée')
    await send()
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
    expect(screen.getByRole('button', { name: 'Ambrée' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps the change as it was sent until the answer arrives', async () => {
    const { promise } = heldAnswer()
    const requests = answerWith(() => promise)
    await open()
    await press('Couleur')
    await press('Ambrée')
    await send()
    await press('Rouge')
    await press('Envoyer')
    expect(warning()).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ambrée' })).toHaveAttribute('aria-pressed', 'true')
    expect(sentChanges(requests)).toHaveLength(1)
  })

  it('goes back to the beer without sending anything', async () => {
    await open()
    await press('Retour à la fiche')
    expect(await screen.findByText('The beer page')).toBeInTheDocument()
  })
})
