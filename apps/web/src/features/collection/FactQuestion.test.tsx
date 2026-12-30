import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { MissingInfo } from './MissingInfo'
import { collectionOf, ownedBeer } from './testBeers'
import { useCollection } from './useCollection'

const CHANGES = 'POST /beers/postiche/change-requests'
const THANKS = 'Merci, on vérifie ça.'
const noContent = () => new Response(null, { status: 204 })

function Page() {
  const { collection } = useCollection()
  const beer = collection?.beers[0]
  return beer === undefined ? null : (
    <main>
      <MissingInfo beer={beer} shownFormat={beer.formats[0].format} />
    </main>
  )
}

async function open(answer: () => Response | Promise<Response> = noContent) {
  const requests = stubApi({
    'GET /me/collection': () =>
      Response.json(
        collectionOf(
          ownedBeer({
            alcoholByVolume: null,
            color: null,
            awaitedFields: ['color', 'alcoholByVolume'],
          }),
        ),
      ),
    [CHANGES]: answer,
  })
  render(
    withApp(
      <MemoryRouter>
        <Page />
      </MemoryRouter>,
    ),
  )
  await userEvent.click(
    await screen.findByRole('button', { name: 'Il manque son degré et sa couleur' }),
  )
  return () => requests.filter(({ route }) => route === CHANGES).map(({ body }) => body)
}

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const type = (strength: string) => userEvent.type(screen.getByLabelText('Degré'), strength)
const warning = () => screen.queryByRole('dialog', { name: 'Tout est juste ?' })
const sentStrength = (value: string) => ({ corrections: [{ field: 'alcoholByVolume', value }] })

describe('FactQuestion', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('opens the right field, sends it, then thanks and stops asking for it', async () => {
    const sent = await open()
    await press('Son degré')
    expect(screen.getByRole('dialog', { name: 'Quel est son degré ?' })).toBeInTheDocument()
    expect(await axe(document.body)).toHaveNoViolations()
    await type('5,5')
    await press('Envoyer')
    await press('J’ai vérifié, j’envoie')
    expect(await screen.findByText(THANKS)).toHaveFocus()
    expect(sent()).toEqual([sentStrength('5.5')])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Son degré' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Il manque sa couleur' })).toBeInTheDocument()
  })

  it('keeps thanking once the page misses nothing more', async () => {
    await open()
    await press('Son degré')
    await type('5')
    await press('Envoyer')
    await press('J’ai vérifié, j’envoie')
    await screen.findByText(THANKS)
    await press('Il manque sa couleur')
    await press('Blonde')
    await press('Envoyer')
    await waitFor(() => expect(screen.queryByText(/Il manque/)).not.toBeInTheDocument())
    expect(screen.getByText(THANKS)).toHaveFocus()
  })

  it('warns about strikes the first time only', async () => {
    const sent = await open()
    await press('Son degré')
    await type('5')
    await press('Envoyer')
    expect(warning()).toHaveTextContent('Si tu envoies n’importe quoi, tu peux recevoir un blâme.')
    expect(sent()).toEqual([])
    await press('J’ai vérifié, j’envoie')
    await screen.findByText(THANKS)
    await press('Il manque sa couleur')
    await press('Ambrée')
    await press('Envoyer')
    await waitFor(() => expect(sent()).toHaveLength(2))
    expect(warning()).not.toBeInTheDocument()
  })

  it('says what a strength looks like instead of sending nonsense', async () => {
    const sent = await open()
    await press('Son degré')
    await type('beaucoup')
    await press('Envoyer')
    expect(screen.getByRole('alert')).toHaveTextContent('Écris le degré lu sur l’étiquette')
    expect(warning()).not.toBeInTheDocument()
    expect(sent()).toEqual([])
  })

  it('keeps what was typed when the sending fails, and sends it again', async () => {
    const answers = [refusal(500, 'unexpected'), noContent]
    const sent = await open(() => (answers.shift() ?? noContent)())
    await press('Son degré')
    await type('5')
    await press('Envoyer')
    await press('J’ai vérifié, j’envoie')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByLabelText('Degré')).toHaveValue('5')
    await press('Envoyer')
    expect(await screen.findByText(THANKS)).toBeInTheDocument()
    expect(sent()).toHaveLength(2)
  })

  it('stays open until the server answers, so that a failure is always seen', async () => {
    const answer = heldAnswer()
    await open(() => answer.promise)
    await press('Son degré')
    await type('5')
    await press('Envoyer')
    await press('J’ai vérifié, j’envoie')
    await press('Fermer')
    answer.release(refusal(500, 'unexpected')())
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByLabelText('Degré')).toHaveValue('5')
    await press('Fermer')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sends once, however many times the button is pressed', async () => {
    const answer = heldAnswer()
    const sent = await open(() => answer.promise)
    await press('Son degré')
    await type('5')
    await press('Envoyer')
    await press('J’ai vérifié, j’envoie')
    await press('Envoyer')
    await userEvent.type(screen.getByLabelText('Degré'), '{Enter}')
    answer.release(noContent())
    expect(await screen.findByText(THANKS)).toBeInTheDocument()
    expect(sent()).toHaveLength(1)
  })
})
