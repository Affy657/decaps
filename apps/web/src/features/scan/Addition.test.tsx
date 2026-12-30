import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { beerWith, EXPERIENCE_GAINS, formatWith, sentByWith } from '@/features/collection/testBeers'
import type { NewTraits, SentBy } from '@/shared/api/client'
import { toGtin, type Gtin } from '@/shared/domain/gtin'
import type { Language } from '@/shared/i18n/languages'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { ScannedBeerScreen } from './ScannedBeerScreen'

const PROGRESS = {
  experience: 185,
  level: 5,
  levelProgress: 0.55,
  remainingExperience: 20,
  tier: null,
}
const blonde = beerWith({
  id: 'la-factice-blonde',
  name: 'La Factice Blonde',
  alcoholByVolume: 5.5,
  formats: [formatWith('can50')],
})
const noContent = () => new Response(null, { status: 204 })

const NOTHING_NEW: NewTraits = { color: null, style: null, brand: null }

type Setting = {
  readonly language?: Language
  readonly beerCount?: number
  readonly earned?: number
  readonly newTraits?: NewTraits
  readonly sentBy?: SentBy[]
  readonly discovered?: boolean
  readonly isNeverSeen?: boolean
}

const gains = () => screen.getAllByRole('listitem').map((gain) => gain.textContent)

function renderNewBeer(
  beer: CollectedBeer,
  {
    language,
    beerCount = 19,
    earned = 10,
    newTraits = NOTHING_NEW,
    sentBy = [],
    discovered = false,
    isNeverSeen = false,
  }: Setting = {},
) {
  const onScanAgain = vi.fn()
  render(
    withApp(
      <MemoryRouter>
        <main>
          <ScannedBeerScreen
            gtin={toGtin('2000000000015', 'ean_13') as Gtin}
            beerToAdd={null}
            setback={null}
            isNeverSeen={isNeverSeen}
            isSending={false}
            onAdd={vi.fn()}
            answer={{
              outcome: 'newBeer',
              beer,
              discovered,
              format: beer.formats[0].format,
              isFormatPicked: false,
              beerCount,
              earnedExperience: earned,
              newTraits,
              experienceGains: EXPERIENCE_GAINS,
              gainedTier: null,
              sentBy,
              progress: PROGRESS,
            }}
            onScanAgain={onScanAgain}
          />
        </main>
      </MemoryRouter>,
      language,
    ),
  )
  return onScanAgain
}

describe('Addition', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('celebrates the beer with its name and its facts', () => {
    renderNewBeer(blonde)
    expect(screen.getByRole('heading', { name: 'Ajoutée !' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(screen.getByText('Blonde, lager, 5,5 %')).toBeInTheDocument()
    expect(screen.getByText('50 cl')).toBeInTheDocument()
  })

  it.each([
    [1, 1],
    [2, 0],
  ])('suggests to install the app on the first beer only, beer %i', (beerCount, suggestions) => {
    renderNewBeer(blonde, { beerCount })
    expect(screen.queryAllByRole('button', { name: 'Installer l’appli' })).toHaveLength(suggestions)
  })

  it('speaks English and keeps the name of the beer', () => {
    renderNewBeer(blonde, { language: 'en' })
    expect(screen.getByRole('heading', { name: 'Added!' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(screen.getByText('Blonde, lager, 5.5%')).toBeInTheDocument()
  })

  it('leaves out the facts it does not know', () => {
    renderNewBeer({ ...blonde, style: null, alcoholByVolume: null })
    expect(screen.getByText('Blonde')).toBeInTheDocument()
  })

  it('counts the beers and the XP of the member', () => {
    renderNewBeer(blonde)
    expect(screen.getByText('19e')).toBeInTheDocument()
    expect(screen.getByText('Niveau 5')).toBeInTheDocument()
    expect(screen.getByText(/encore 20 XP/)).toBeInTheDocument()
    expect(screen.getByText('+10 XP')).toBeInTheDocument()
  })

  it('details the XP of a first time', () => {
    renderNewBeer(blonde, {
      earned: 35,
      newTraits: { color: 'black', style: 'stout', brand: 'La Factice' },
    })
    expect(gains()).toEqual([
      'Nouvelle bière+10 XP',
      'Ta première noire+10 XP',
      'Ton premier stout+10 XP',
      'Nouvelle marque+5 XP',
    ])
    expect(screen.getByText('+35 XP')).toBeInTheDocument()
  })

  it('details only what is new', () => {
    renderNewBeer(blonde, {
      language: 'en',
      earned: 20,
      newTraits: { color: null, style: 'ipa', brand: null },
    })
    expect(gains()).toEqual(['New beer+10 XP', 'Your first IPA+10 XP'])
  })

  it('celebrates a beer of the catalog that nobody had', async () => {
    renderNewBeer(blonde, { earned: 30, discovered: true })
    expect(screen.getByRole('heading', { name: 'Du jamais vu' })).toBeInTheDocument()
    expect(gains()).toEqual(['Nouvelle bière+10 XP', 'Personne ne l’avait+20 XP'])
    expect(screen.getByText('+30 XP')).toBeInTheDocument()
    expect(screen.queryByText(/On va vérifier la fiche/)).not.toBeInTheDocument()
    expect(await axe(document.body)).toHaveNoViolations()
  })

  it('asks for the photo of a beer that has none', () => {
    renderNewBeer(beerWith({ id: 'pipeau', missingPhotos: ['bottle33'] }))
    expect(screen.getByRole('link', { name: /Il manque sa photo/ })).toHaveAttribute(
      'href',
      '/app/collection/pipeau/formats/bottle33/photo',
    )
  })

  it('asks for no photo of a beer that has one', () => {
    renderNewBeer(blonde)
    expect(screen.queryByRole('link', { name: /Il manque sa photo/ })).not.toBeInTheDocument()
  })

  it('asks for one missing fact only, the strength before the photo', async () => {
    renderNewBeer(
      beerWith({
        id: 'pipeau',
        alcoholByVolume: null,
        color: null,
        missingPhotos: ['bottle33'],
        awaitedFields: ['alcoholByVolume', 'color'],
      }),
    )
    expect(screen.getByRole('button', { name: /Il manque son degré/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Il manque sa couleur/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Il manque sa photo/ })).not.toBeInTheDocument()
    expect(await axe(document.body)).toHaveNoViolations()
  })

  it('thanks for the fact, then leaves its place to the photo', async () => {
    const requests = stubApi({ 'POST /beers/pipeau/change-requests': noContent })
    renderNewBeer(
      beerWith({
        id: 'pipeau',
        color: null,
        style: null,
        missingPhotos: ['bottle33'],
        awaitedFields: ['color', 'style'],
      }),
    )
    await userEvent.click(screen.getByRole('button', { name: /Il manque sa couleur/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Ambrée' }))
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }))
    await userEvent.click(screen.getByRole('button', { name: 'J’ai vérifié, j’envoie' }))
    expect(await screen.findByText('Merci, on vérifie ça.')).toBeInTheDocument()
    expect(requests).toEqual([
      {
        route: 'POST /beers/pipeau/change-requests',
        body: { corrections: [{ field: 'color', value: 'amber' }] },
      },
    ])
    expect(screen.queryByRole('button', { name: /Il manque/ })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Il manque sa photo/ })).toBeInTheDocument()
  })

  it('asks nothing more of the member who has just written the page', () => {
    renderNewBeer(beerWith({ style: null, awaitedFields: ['style'] }), { isNeverSeen: true })
    expect(screen.queryByRole('button', { name: /Il manque/ })).not.toBeInTheDocument()
  })

  it('has nothing to detail when the beer brings no first time', () => {
    renderNewBeer(blonde)
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('shows the photo of the scanned format', () => {
    renderNewBeer(blonde)
    expect(screen.getByRole('img', { name: 'Canette de La Factice Blonde' })).toHaveAttribute(
      'src',
      expect.stringContaining('la-factice-blonde-can50'),
    )
  })

  it('shows the cap of the app when there is no photo yet', () => {
    renderNewBeer({ ...blonde, name: 'Sans Photo' })
    expect(screen.queryByRole('img', { name: /Sans Photo/ })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sans Photo' })).toBeInTheDocument()
  })

  it('saves a rating and a heart right away', async () => {
    const requests = stubApi({
      'PUT /me/collection/la-factice-blonde/like': noContent,
      'PUT /me/collection/la-factice-blonde/rating': noContent,
    })
    renderNewBeer(blonde)
    const heart = screen.getByRole('button', { name: 'Aimer cette bière' })
    await userEvent.click(heart)
    expect(heart).toHaveAttribute('aria-pressed', 'true')
    const thirdStar = document.querySelectorAll('[data-star]')[2] as HTMLElement
    await userEvent.click(thirdStar)
    expect(screen.getByRole('slider', { name: 'Ta note' })).toHaveAttribute(
      'aria-valuetext',
      '3 sur 5',
    )
    expect(requests).toHaveLength(2)
  })

  it('says when the taste is not saved', async () => {
    stubApi({ 'PUT /me/collection/la-factice-blonde/taste': refusal(500, 'unexpected') })
    renderNewBeer(blonde)
    await userEvent.click(screen.getByRole('button', { name: 'Noter le goût' }))
    await userEvent.click(screen.getAllByRole('radio', { name: '3 sur 5' })[0] as HTMLElement)
    await userEvent.click(screen.getByRole('button', { name: 'Valider' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Le goût nous a échappé, il n’est pas enregistré',
    )
    expect(screen.getByRole('button', { name: 'Goût noté' })).toBeInTheDocument()
  })

  it('says when the rating is not saved', async () => {
    stubApi({ 'PUT /me/collection/la-factice-blonde/rating': refusal(500, 'unexpected') })
    renderNewBeer(blonde)
    await userEvent.click(document.querySelectorAll('[data-star]')[2] as HTMLElement)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ta note a glissé, elle n’est pas enregistrée',
    )
    stubApi({ 'PUT /me/collection/la-factice-blonde/rating': noContent })
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })

  it('puts the opinion first, then the XP, then the friends, then the buttons', () => {
    renderNewBeer(blonde, {
      newTraits: { color: 'black', style: null, brand: null },
      sentBy: [sentByWith()],
    })
    const inOrder = [
      screen.getByRole('slider', { name: 'Ta note' }),
      screen.getByText('Ta première noire'),
      screen.getByText('Niveau 5'),
      screen.getByText('Inès te l’avait envoyée'),
      screen.getByRole('button', { name: 'Scanner' }),
      screen.getByRole('link', { name: 'Voir la bière' }),
    ]
    for (const [index, after] of inOrder.slice(1).entries()) {
      const position = inOrder[index]?.compareDocumentPosition(after)
      expect(position).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    }
  })

  it('leaves the page of the beer to the three dots when a level is gained', async () => {
    renderNewBeer(blonde, { earned: 35 })
    expect(screen.getByRole('button', { name: 'Voir mon niveau' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Voir la bière' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Plus d’actions' }))
    expect(screen.getByRole('link', { name: 'Voir la bière' })).toHaveAttribute(
      'href',
      '/app/collection/la-factice-blonde',
    )
    expect(screen.getByRole('button', { name: 'Pas la bonne ?' })).toBeInTheDocument()
  })

  it('keeps the page of a beer just written in the three dots, without any correction', async () => {
    renderNewBeer(blonde, { earned: 35, isNeverSeen: true })
    await userEvent.click(screen.getByRole('button', { name: 'Plus d’actions' }))
    expect(screen.getByRole('link', { name: 'Voir la bière' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pas la bonne ?' })).not.toBeInTheDocument()
  })

  it('lets the first finder of a beer written ahead say that it is another one', async () => {
    renderNewBeer(blonde, { earned: 45, discovered: true, isNeverSeen: true })
    await userEvent.click(screen.getByRole('button', { name: 'Plus d’actions' }))
    expect(screen.getByRole('button', { name: 'Pas la bonne ?' })).toBeInTheDocument()
  })

  it('puts the page of the beer first and another scan second', async () => {
    const onScanAgain = renderNewBeer(blonde)
    expect(screen.getByRole('link', { name: 'Voir la bière' })).toHaveAttribute(
      'href',
      '/app/collection/la-factice-blonde',
    )
    expect(screen.queryByRole('link', { name: 'Voir ma collection' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Scanner' }))
    expect(onScanAgain).toHaveBeenCalledOnce()
  })

  it('recalls the friends who had sent the beer', async () => {
    renderNewBeer(blonde, {
      sentBy: [sentByWith(), sentByWith({ username: 'Lucas', word: 'knowIt', rating: null })],
    })
    expect(screen.getByText('Inès te l’avait envoyée')).toBeInTheDocument()
    expect(screen.getByText('Gros coup de cœur')).toBeInTheDocument()
    expect(screen.getByLabelText('note 4,5 sur 5')).toHaveTextContent('4,5')
    expect(screen.getByText('Lucas te l’avait envoyée')).toBeInTheDocument()
    expect(screen.getByText('Tu connais ?')).toBeInTheDocument()
    expect(await axe(document.body)).toHaveNoViolations()
  })

  it('has no accessibility violation', async () => {
    renderNewBeer(blonde)
    expect(await axe(document.body)).toHaveNoViolations()
  })
})
