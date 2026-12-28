import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { SuggestChangePage } from './SuggestChangePage'
import { collectionOf, ownedBeer } from './testBeers'

const CHANGES = 'POST /beers/postiche/change-requests'
const COLLECTION = 'GET /me/collection'
const noContent = () => new Response(null, { status: 204 })

function answerWith(answer: () => Response | Promise<Response>) {
  return stubApi({
    [COLLECTION]: () => Response.json(collectionOf(ownedBeer({ style: null }))),
    [CHANGES]: answer,
  })
}

async function open() {
  const router = createMemoryRouter(
    [
      { path: '/app/collection/:beerId', element: 'The beer page' },
      { path: '/app/collection/:beerId/change', Component: SuggestChangePage },
    ],
    { initialEntries: ['/app/collection/postiche/change'] },
  )
  const page = render(withApp(<RouterProvider router={router} />))
  await screen.findByRole('heading', { name: 'Proposer un changement' })
  return page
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

describe('SuggestChangePage', () => {
  beforeEach(() => {
    answerWith(noContent)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('asks what is wrong about this beer', async () => {
    const { container } = await open()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    expect(screen.getByText('Postiche')).toBeInTheDocument()
    await press('Envoyer')
    expect(screen.getByRole('alert')).toHaveTextContent('Choisis ce qui est faux')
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
