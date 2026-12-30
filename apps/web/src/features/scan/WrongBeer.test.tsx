import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { searchBeers } from '@/features/identify/additionApi'
import { toGtin } from '@/shared/domain/gtin'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { withRouter } from '@/shared/test/withRouter'
import type { Addition } from './useScan'
import { WrongBeer } from './WrongBeer'

vi.mock('@/features/identify/additionApi')

const GTIN = toGtin('2000000000015', 'ean_13')
const SCANS = 'POST /me/scans'
const CLAIMS = 'POST /codes/02000000000015/claims'
const DISPUTED = { id: 'factice', name: 'La Factice Blonde' }
const CERISE = {
  id: 'cerise',
  name: 'Canular Cerise',
  color: 'red',
  alcoholByVolume: null,
  alcoholFree: false,
  catalogPhoto: null,
  isToFind: false,
} as const
const RATED_CAN: Addition = {
  format: 'can50',
  opinion: { rating: 4, liked: true, taste: { bitter: 3 } },
}
const noContent = () => new Response(null, { status: 204 })

const onBack = vi.fn()
const onScanAgain = vi.fn()

function renderPage(toAdd: Addition | null = null) {
  if (GTIN === null) throw new Error('The sample code is wrong.')
  const { screen: page } = withRouter(
    <WrongBeer
      gtin={GTIN}
      beer={DISPUTED}
      toAdd={toAdd}
      onBack={onBack}
      onScanAgain={onScanAgain}
    />,
  )
  return render(withApp(page))
}

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const nameField = () => screen.getByLabelText('Nom de la bière')
const typeName = (name: string) => userEvent.type(nameField(), name)

async function chooseCerise() {
  await typeName('canu')
  await userEvent.click(await screen.findByRole('button', { name: 'Canular Cerise Rouge' }))
}

describe('WrongBeer', () => {
  beforeEach(() => {
    vi.mocked(searchBeers).mockResolvedValue([])
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetAllMocks()
  })

  it('names the beer that the code gives', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Pas la bonne ?' })).toHaveFocus()
    expect(screen.getByText(/La Factice Blonde/)).toBeInTheDocument()
  })

  it('puts the chosen beer in the collection', async () => {
    vi.mocked(searchBeers).mockResolvedValue([CERISE])
    const requests = stubApi({ [CLAIMS]: noContent })
    renderPage()
    await chooseCerise()
    expect(screen.getByRole('button', { name: 'Envoyer' })).toHaveFocus()
    await press('Envoyer')
    expect(await screen.findByRole('heading', { name: 'C’est corrigé' })).toHaveFocus()
    expect(screen.getByText(/Canular Cerise/)).toBeInTheDocument()
    expect(requests).toEqual([{ route: CLAIMS, body: { beerId: 'cerise' } }])
  })

  it('sends the name of a beer that the catalog does not know', async () => {
    const requests = stubApi({ [CLAIMS]: noContent })
    renderPage()
    await typeName('  Bobard Triple ')
    await press('Envoyer')
    expect(await screen.findByRole('heading', { name: 'C’est noté' })).toBeInTheDocument()
    expect(requests).toEqual([{ route: CLAIMS, body: { name: 'Bobard Triple' } }])
  })

  it('adds the beer of the code, with its rating, before it disputes it, when the member does not have it', async () => {
    const requests = stubApi({
      [SCANS]: () => Response.json({ outcome: 'newBeer' }),
      [CLAIMS]: noContent,
    })
    renderPage(RATED_CAN)
    await typeName('Bobard Triple')
    await press('Envoyer')
    expect(await screen.findByRole('heading', { name: 'C’est noté' })).toBeInTheDocument()
    expect(requests.map(({ route }) => route)).toEqual([SCANS, CLAIMS])
    expect(requests[0]?.body).toMatchObject({ gtin: '02000000000015', ...RATED_CAN })
  })

  it('says that the limit is reached, and disputes nothing', async () => {
    const requests = stubApi({
      [SCANS]: () => Response.json({ outcome: 'limitReached', scannedBeer: null, waitSeconds: 60 }),
    })
    renderPage(RATED_CAN)
    await typeName('Bobard Triple')
    await press('Envoyer')
    expect(await screen.findByRole('alert')).toHaveTextContent('Tu pourras l’ajouter dans 1 min')
    expect(requests.map(({ route }) => route)).toEqual([SCANS])
  })

  it('asks for a name before it sends anything', async () => {
    const requests = stubApi({})
    renderPage()
    await press('Envoyer')
    expect(nameField()).toBeInvalid()
    expect(screen.getByRole('alert')).toHaveTextContent('Écris le nom de la bière')
    expect(requests).toEqual([])
  })

  it('refuses the beer that the code already gives', async () => {
    const requests = stubApi({})
    renderPage()
    await typeName('la factice blonde')
    await press('Envoyer')
    expect(screen.getByRole('alert')).toHaveTextContent('Ce code correspond déjà à cette bière')
    expect(requests).toEqual([])
  })

  it('keeps the name when the server refuses', async () => {
    stubApi({ [CLAIMS]: refusal(500, 'unexpected') })
    renderPage()
    await typeName('Bobard Triple')
    await press('Envoyer')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
    expect(nameField()).toHaveValue('Bobard Triple')
    await typeName(' Noire')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps the name as it was sent until the answer arrives', async () => {
    const { promise } = heldAnswer()
    const requests = stubApi({ [CLAIMS]: () => promise })
    renderPage()
    await typeName('Bobard Triple')
    await press('Envoyer')
    await typeName(' Noire')
    await press('Envoyer')
    expect(nameField()).toHaveValue('Bobard Triple')
    expect(requests).toHaveLength(1)
  })

  it('goes back without sending anything', async () => {
    renderPage()
    await press('Retour')
    expect(onBack).toHaveBeenCalledOnce()
  })

  it('offers the collection or another scan once it is sent', async () => {
    stubApi({ [CLAIMS]: noContent })
    const { container } = renderPage()
    expect(await axe(container)).toHaveNoViolations()
    await typeName('Bobard Triple')
    await press('Envoyer')
    expect(await screen.findByRole('link', { name: 'Voir ma collection' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await press('Scanner')
    expect(onScanAgain).toHaveBeenCalledOnce()
  })
})
