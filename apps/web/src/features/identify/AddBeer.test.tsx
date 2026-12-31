import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { ownedExtra } from '@/features/extras/testExtras'
import { ApiError, type ApiErrorCode } from '@/shared/api/errors'
import type { AdditionAnswer } from '@/shared/api/client'
import { toGtin, type Gtin } from '@/shared/domain/gtin'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { withRouter } from '@/shared/test/withRouter'
import { AddBeer } from './AddBeer'
import { addBeer, addExtra, findLookAlikes, searchBeers } from './additionApi'
import { lookAtLight, shootBeer, shootLabel, type Shot } from './beerShot'
import { shrinkPhoto } from './shrinkPhoto'
import { BACK_PHOTO, mockPhoto, PHOTO } from './testPhoto'
import { useBeerCamera } from './useBeerCamera'

vi.mock('./additionApi')
vi.mock('./beerShot')
vi.mock('./shrinkPhoto')
vi.mock('./useBeerCamera')

const GTIN = toGtin('2000000000909', 'ean_13')
const RED_BULL = '09002490100070' as Gtin
const SCAN_ID = '019b4f00-0000-7000-8000-000000000001'
const ANSWER: AdditionAnswer = { outcome: 'pack' }
const GULL = ownedExtra('Turbo Mouette')
const EXTRA_ANSWER: AdditionAnswer = { outcome: 'notABeer', extra: GULL.extra, owned: GULL }
const SUGGESTION = {
  id: '019b4f00-0000-7000-8000-000000000002',
  name: 'Canular Cerise',
  color: 'red',
  alcoholByVolume: 4.5,
  alcoholFree: false,
  catalogPhoto: null,
  isToFind: false,
} as const

const SUGGESTED = /^Canular Cerise Rouge, 4,5/
const OTHER = { ...SUGGESTION, id: 'other', name: 'Canular Blonde', color: 'blonde' } as const
const FREE = {
  ...SUGGESTION,
  id: 'free',
  name: 'Canular Sans Alcool',
  alcoholByVolume: 0,
  alcoholFree: true,
} as const
const NOTHING_READ = { variant: null, alcoholByVolume: null, origin: null }
const BLOCKED = 'Tes ajouts sont bloqués'

function answerMeWith(...blocks: readonly [boolean, ...boolean[]]) {
  const waiting = [...blocks]
  stubApi({
    'GET /me': () => {
      const additionsBlocked = (waiting.length > 1 ? waiting.shift() : waiting[0]) === true
      return Response.json({ ...SAMPLE_PROFILE, additionsBlocked })
    },
  })
}

const onAdded = vi.fn()
const onSaved = vi.fn()
const onCancel = vi.fn()
function renderPage({ isFirstAddition = false, gtin = GTIN } = {}) {
  if (gtin === null) throw new Error('The sample code is wrong.')
  const { router, screen: page } = withRouter(
    <AddBeer
      gtin={gtin}
      scanId={SCAN_ID}
      isFirstAddition={isFirstAddition}
      onSaved={onSaved}
      onAdded={onAdded}
      onCancel={onCancel}
    />,
  )
  return { router, ...render(withApp(page)) }
}

const sent = () => vi.mocked(addBeer).mock.lastCall?.[0]
const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }))
const type = (field: string, text: string) => userEvent.type(screen.getByLabelText(field), text)
const typeName = (name: string) => type('Nom de la bière', name)

const atBack = () => screen.findByRole('heading', { name: 'Et le dos ?' })

async function reachBack(member?: { readonly isFirstAddition: boolean }) {
  const page = renderPage(member)
  await press('Prendre la photo')
  await atBack()
  return page
}

async function takePhotoOfFront() {
  await press('Prendre la photo')
  await atBack()
  await press('Passer')
}

async function reachEntry(member?: { readonly isFirstAddition: boolean }) {
  const page = renderPage(member)
  await takePhotoOfFront()
  await screen.findByRole('heading', { name: 'Vérifie la fiche' })
  return page
}

const choose = (name: string) => userEvent.click(screen.getByRole('radio', { name }))
const chooseBottle = async () => {
  await choose('Bouteille')
  await choose('33 cl')
}

async function sendEntry(name: string, member?: { readonly isFirstAddition: boolean }) {
  const page = await reachEntry(member)
  await typeName(name)
  await chooseBottle()
  await press('Ajouter au catalogue')
  return page
}

async function fillFirstEntry() {
  const page = await reachEntry({ isFirstAddition: true })
  await typeName('Canular Cerise')
  await chooseBottle()
  return page
}

const ENERGY_DRINK = 'Boisson énergisante'
const ADD_CAN = 'Ajouter à mes hors-\u2060série'

async function reachCan(member?: { readonly isFirstAddition: boolean }) {
  const page = await reachEntry(member)
  await press(ENERGY_DRINK)
  return page
}

const CONFIRM = 'J’ai vérifié, j’envoie'
const ONE = 'C’est celle-ci ?'
const question = () => screen.queryByRole('dialog', { name: ONE })
const warning = () => screen.queryByRole('dialog', { name: 'Tout est juste ?' })

const freeSwitch = () => screen.getByRole('switch', { name: 'Sans alcool' })

describe('AddBeer', () => {
  beforeEach(() => {
    mockPhoto()
    answerMeWith(false)
    vi.mocked(addBeer).mockResolvedValue(ANSWER)
    vi.mocked(searchBeers).mockResolvedValue([])
    vi.mocked(findLookAlikes).mockResolvedValue([])
  })

  afterEach(() => {
    vi.resetAllMocks()
    vi.unstubAllGlobals()
  })

  it('adds the beer with its photo, its name and its format', async () => {
    await reachEntry()
    await typeName('Canular Cerise')
    await chooseBottle()
    await press('Ajouter au catalogue')
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(ANSWER, true))
    expect(sent()).toEqual({
      gtin: GTIN,
      scanId: SCAN_ID,
      photo: PHOTO,
      backPhoto: null,
      format: 'bottle33',
      beer: { name: 'Canular Cerise' },
      ...NOTHING_READ,
    })
  })

  describe('when the member turns the beer around', () => {
    it('sends the photo of the back with the one of the front', async () => {
      await reachBack()
      expect(await atBack()).toHaveFocus()
      await press('Prendre la photo')
      expect(await screen.findByRole('img', { name: 'Ta photo du dos' })).toBeInTheDocument()
      expect(screen.getByRole('img', { name: 'Ta photo' })).toBeInTheDocument()
      await typeName('Canular Cerise')
      await chooseBottle()
      await press('Ajouter au catalogue')
      await vi.waitFor(() => expect(onAdded).toHaveBeenCalled())
      expect(sent()).toMatchObject({ photo: PHOTO, backPhoto: BACK_PHOTO })
    })

    it('says what to look for, and that it can be skipped', async () => {
      const { container } = await reachBack()
      const tips = screen.getAllByRole('listitem').map(({ textContent }) => textContent)
      expect(tips).toEqual(['Code-barres', 'Degré', 'Brasserie'])
      expect(screen.getByRole('status')).toHaveTextContent('Approche-toi des petites lignes')
      expect(screen.getByRole('button', { name: 'Passer' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Bouteille' })).not.toBeInTheDocument()
      expect(await axe(container)).toHaveNoViolations()
    })

    it('keeps filming between the two photos', async () => {
      const { container } = renderPage()
      const video = container.querySelector('video')
      await press('Prendre la photo')
      await atBack()
      expect(container.querySelector('video')).toBe(video)
    })

    it('does not mind the light, which changes nothing to a text', async () => {
      await reachBack()
      vi.mocked(lookAtLight).mockClear()
      vi.useFakeTimers()
      try {
        await act(() => vi.advanceTimersByTimeAsync(2100))
        expect(lookAtLight).not.toHaveBeenCalled()
      } finally {
        vi.useRealTimers()
      }
    })

    it('asks about a blurry one, which nobody can read', async () => {
      vi.mocked(shootLabel).mockResolvedValueOnce({ photo: BACK_PHOTO, problem: 'blurry' })
      await reachBack()
      await press('Prendre la photo')
      await screen.findByRole('heading', { name: 'Ça a bougé !' })
      await press('Reprendre la photo')
      expect(await atBack()).toBeInTheDocument()
      expect(shootBeer).toHaveBeenCalledOnce()
    })

    it('goes back to the front with the back button of the phone', async () => {
      const { router } = await reachBack()
      await act(() => router.navigate(-1))
      expect(await screen.findByRole('heading', { name: 'Nouveau code' })).toBeInTheDocument()
      expect(onCancel).not.toHaveBeenCalled()
    })

    it('takes both photos again, and forgets the first ones', async () => {
      await reachBack()
      await press('Prendre la photo')
      await press('Reprendre les photos')
      await takePhotoOfFront()
      expect(await screen.findByRole('img', { name: 'Ta photo' })).toBeInTheDocument()
      expect(screen.queryByRole('img', { name: 'Ta photo du dos' })).not.toBeInTheDocument()
    })

    it('gives up without adding anything', async () => {
      await reachBack()
      await press('Fermer')
      expect(onCancel).toHaveBeenCalledOnce()
    })

    it('leaves it out for a can that is not a beer', async () => {
      vi.mocked(addExtra).mockResolvedValue(EXTRA_ANSWER)
      await reachBack()
      await press('Prendre la photo')
      await press(ENERGY_DRINK)
      expect(screen.queryByRole('img', { name: 'Ta photo du dos' })).not.toBeInTheDocument()
      await type('Nom de la canette', 'Turbo Mouette')
      await choose('25 cl')
      await press(ADD_CAN)
      await vi.waitFor(() => expect(addExtra).toHaveBeenCalled())
      expect(vi.mocked(addExtra).mock.lastCall?.[0]).not.toHaveProperty('backPhoto')
    })
  })

  it('links the code to a beer already in the catalog', async () => {
    vi.mocked(searchBeers).mockResolvedValue([SUGGESTION])
    await reachEntry()
    await typeName('canu')
    await userEvent.click(await screen.findByRole('button', { name: SUGGESTED }))
    expect(screen.getByLabelText('Nom de la bière')).toHaveValue('Canular Cerise')
    await chooseBottle()
    await press('Ajouter au catalogue')
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(ANSWER, false))
    expect(sent()?.beer).toEqual({ beerId: SUGGESTION.id })
  })

  it('forgets the chosen beer when the name changes', async () => {
    vi.mocked(searchBeers).mockResolvedValue([SUGGESTION])
    await reachEntry()
    await typeName('canu')
    await userEvent.click(await screen.findByRole('button', { name: SUGGESTED }))
    await typeName(' Noire')
    await chooseBottle()
    await press('Ajouter au catalogue')
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalled())
    expect(sent()?.beer).toEqual({ name: 'Canular Cerise Noire' })
  })

  it('warns about strikes before the first beer of a member leaves', async () => {
    const { container } = await fillFirstEntry()
    await press('Ajouter au catalogue')
    expect(warning()).toHaveTextContent(/Si tu inventes une bière/)
    expect(warning()).toHaveTextContent('Si tu te trompes de bonne foi, tu ne risques rien.')
    expect(await axe(container)).toHaveNoViolations()
    expect(addBeer).not.toHaveBeenCalled()
    await press(CONFIRM)
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(ANSWER, true))
    expect(addBeer).toHaveBeenCalledOnce()
  })

  it('warns a member who already added to the catalog no more', async () => {
    await reachEntry()
    await typeName('Canular Cerise')
    await chooseBottle()
    await press('Ajouter au catalogue')
    await vi.waitFor(() => expect(addBeer).toHaveBeenCalledOnce())
    expect(warning()).not.toBeInTheDocument()
  })

  it('warns only once the entry is complete', async () => {
    await reachEntry({ isFirstAddition: true })
    await press('Ajouter au catalogue')
    expect(warning()).not.toBeInTheDocument()
    expect(screen.getByText('Choisis son format.')).toBeInTheDocument()
  })

  it('keeps the entry when the member wants to read it again', async () => {
    await fillFirstEntry()
    await press('Ajouter au catalogue')
    await press('Fermer')
    expect(warning()).not.toBeInTheDocument()
    expect(screen.getByLabelText('Nom de la bière')).toHaveValue('Canular Cerise')
    expect(addBeer).not.toHaveBeenCalled()
  })

  it('forgets the warning when the member goes back to the photo', async () => {
    const { router } = await fillFirstEntry()
    await press('Ajouter au catalogue')
    await act(() => router.navigate(-1))
    await takePhotoOfFront()
    await screen.findByRole('heading', { name: 'Vérifie la fiche' })
    expect(warning()).not.toBeInTheDocument()
  })

  it('does not warn twice when the first sending fails', async () => {
    vi.mocked(addBeer).mockRejectedValueOnce(new TypeError('offline'))
    await fillFirstEntry()
    await press('Ajouter au catalogue')
    await press(CONFIRM)
    expect(await screen.findByRole('alert')).toHaveTextContent('Le serveur nous ignore')
    await press('Ajouter au catalogue')
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalled())
  })

  it('says what is missing before it sends anything', async () => {
    await reachEntry()
    await press('Ajouter au catalogue')
    expect(screen.getByLabelText('Nom de la bière')).toBeInvalid()
    expect(screen.getByText('Choisis son format.')).toBeInTheDocument()
    expect(addBeer).not.toHaveBeenCalled()
  })

  it.each<[number, ApiErrorCode | null, string]>([
    [429, 'tooManyAdditions', 'Tu as fait tous tes ajouts du jour'],
    [400, 'invalidBeerName', 'Écris le nom de la bière'],
    [500, null, 'Ça n’a pas marché'],
  ])('keeps the entry when the server answers %i', async (status, code, text) => {
    vi.mocked(addBeer).mockRejectedValue(new ApiError(status, code))
    await reachEntry()
    await typeName('Canular Cerise')
    await chooseBottle()
    await press('Ajouter au catalogue')
    expect(await screen.findByRole('alert')).toHaveTextContent(text)
    expect(screen.getByLabelText('Nom de la bière')).toHaveValue('Canular Cerise')
  })

  it('sends the same scan again after a lost connection', async () => {
    vi.mocked(addBeer).mockRejectedValueOnce(new TypeError('offline'))
    await reachEntry()
    await typeName('Canular Cerise')
    await chooseBottle()
    await press('Ajouter au catalogue')
    expect(await screen.findByRole('alert')).toHaveTextContent('Le serveur nous ignore')
    await press('Ajouter au catalogue')
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalled())
    expect(vi.mocked(addBeer).mock.calls.map(([{ scanId }]) => scanId)).toEqual([SCAN_ID, SCAN_ID])
  })

  it('keeps the entry as it was sent until the answer arrives', async () => {
    vi.mocked(addBeer).mockReturnValue(new Promise(() => undefined))
    await reachEntry()
    await typeName('Canular Cerise')
    await chooseBottle()
    await press('Ajouter au catalogue')
    await typeName(' Noire')
    await choose('75 cl')
    expect(screen.getByRole('radio', { name: '33 cl' })).toBeChecked()
    expect(screen.getByLabelText('Nom de la bière')).toHaveValue('Canular Cerise')
    expect(screen.getByRole('button', { name: 'Ajouter au catalogue' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
  })

  it('stays on the entry when I go back while it is being sent', async () => {
    vi.mocked(addBeer).mockReturnValue(new Promise(() => undefined))
    const { router } = await reachEntry()
    await typeName('Canular Cerise')
    await chooseBottle()
    await press('Ajouter au catalogue')
    await act(() => router.navigate(-1))
    expect(screen.getByRole('heading', { name: 'Vérifie la fiche' })).toBeInTheDocument()
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('saves the beer even when the member left before the answer', async () => {
    const answers: ((answer: AdditionAnswer) => void)[] = []
    vi.mocked(addBeer).mockReturnValue(new Promise((resolve) => answers.push(resolve)))
    const { unmount } = await reachEntry()
    await typeName('Canular Cerise')
    await chooseBottle()
    await press('Ajouter au catalogue')
    unmount()
    answers.forEach((answer) => answer(ANSWER))
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(ANSWER))
    expect(onAdded).not.toHaveBeenCalled()
  })

  it('lets go of the photo once it is no longer shown', async () => {
    const release = vi.spyOn(URL, 'revokeObjectURL')
    const { unmount } = await reachEntry()
    expect(release).not.toHaveBeenCalled()
    unmount()
    expect(release).toHaveBeenCalledWith('blob:photo')
  })

  it('adds an energy drink with its photo, its name and its format', async () => {
    vi.mocked(addExtra).mockResolvedValue(EXTRA_ANSWER)
    const { container } = await reachCan()
    expect(await axe(container)).toHaveNoViolations()
    expect(screen.queryByLabelText('Nom de la bière')).not.toBeInTheDocument()
    await type('Nom de la canette', 'Turbo Mouette')
    await choose('25 cl')
    await press(ADD_CAN)
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(EXTRA_ANSWER, true))
    expect(vi.mocked(addExtra)).toHaveBeenCalledExactlyOnceWith({
      gtin: GTIN,
      scanId: SCAN_ID,
      photo: PHOTO,
      format: 'can25',
      name: 'Turbo Mouette',
    })
    expect(addBeer).not.toHaveBeenCalled()
    expect(findLookAlikes).not.toHaveBeenCalled()
  })

  it('guesses an energy drink from the code of its maker', async () => {
    renderPage({ isFirstAddition: false, gtin: RED_BULL })
    await press('Prendre la photo')
    expect(await screen.findByRole('button', { name: ENERGY_DRINK })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await press('Bière')
    expect(screen.getByLabelText('Nom de la bière')).toBeInTheDocument()
  })

  it('says that a Red Bull is a slim can of 25 cl, and nothing of a beer', async () => {
    renderPage({ isFirstAddition: false, gtin: RED_BULL })
    await press('Prendre la photo')
    expect(await screen.findByRole('radio', { name: '25 cl' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Fine' })).toBeChecked()
    await press('Bière')
    expect(screen.getByRole('radio', { name: 'Canette' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '25 cl' })).not.toBeChecked()
  })

  it.each(['Canette', 'Bouteille'])(
    'starts the format with the shape of the photo, %s',
    async (shape) => {
      renderPage()
      await press(shape)
      await takePhotoOfFront()
      expect(await screen.findByRole('radio', { name: shape })).toBeChecked()
    },
  )

  it('keeps the name when the member changes what they add', async () => {
    vi.mocked(searchBeers).mockResolvedValue([SUGGESTION])
    await reachEntry()
    await typeName('canu')
    await userEvent.click(await screen.findByRole('button', { name: SUGGESTED }))
    await press(ENERGY_DRINK)
    expect(screen.getByLabelText('Nom de la canette')).toHaveValue('Canular Cerise')
    await press('Bière')
    await chooseBottle()
    await press('Ajouter au catalogue')
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(ANSWER, true))
    expect(sent()?.beer).toEqual({ name: 'Canular Cerise' })
  })

  it('keeps the beer of the catalog when the member touches the kind already chosen', async () => {
    vi.mocked(searchBeers).mockResolvedValue([SUGGESTION])
    await reachEntry()
    await typeName('canu')
    await userEvent.click(await screen.findByRole('button', { name: SUGGESTED }))
    await press('Bière')
    await chooseBottle()
    await press('Ajouter au catalogue')
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(ANSWER, false))
    expect(sent()?.beer).toEqual({ beerId: SUGGESTION.id })
  })

  it('remembers that the beer has no alcohol when the member comes back to it', async () => {
    await reachEntry()
    await typeName('Canular')
    await userEvent.click(freeSwitch())
    await press(ENERGY_DRINK)
    expect(screen.queryByRole('switch', { name: 'Sans alcool' })).not.toBeInTheDocument()
    await press('Bière')
    expect(freeSwitch()).toBeChecked()
  })

  it('warns about strikes before the first can of a member leaves', async () => {
    vi.mocked(addExtra).mockResolvedValue(EXTRA_ANSWER)
    await reachCan({ isFirstAddition: true })
    await type('Nom de la canette', 'Turbo Mouette')
    await choose('25 cl')
    await press(ADD_CAN)
    expect(warning()).toHaveTextContent(/Si tu inventes une canette/)
    expect(addExtra).not.toHaveBeenCalled()
    await press(CONFIRM)
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(EXTRA_ANSWER, true))
  })

  it('says what is missing on the page of a can', async () => {
    await reachCan()
    await press(ADD_CAN)
    expect(screen.getByLabelText('Nom de la canette')).toBeInvalid()
    expect(screen.getByText(/Écris le nom de la canette/)).toBeInTheDocument()
    expect(screen.getByText('Choisis son format.')).toBeInTheDocument()
  })

  it.each<[number, ApiErrorCode, string]>([
    [400, 'invalidBeerName', 'Écris le nom de la canette'],
    [409, 'codeTaken', 'Ce code est celui d’une bière du catalogue'],
  ])('keeps the can when the server answers %i %s', async (status, code, text) => {
    vi.mocked(addExtra).mockRejectedValue(new ApiError(status, code))
    await reachCan()
    await type('Nom de la canette', 'Turbo Mouette')
    await choose('25 cl')
    await press(ADD_CAN)
    expect(await screen.findByRole('alert')).toHaveTextContent(text)
    expect(screen.getByLabelText('Nom de la canette')).toHaveValue('Turbo Mouette')
  })

  it('takes one photo when the shutter is pressed twice', async () => {
    const shots: ((shot: Shot) => void)[] = []
    vi.mocked(shootBeer).mockReturnValue(new Promise((resolve) => shots.push(resolve)))
    renderPage()
    await press('Prendre la photo')
    await press('Prendre la photo')
    expect(shootBeer).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Prendre la photo' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
  })

  it('asks about a photo that nobody could use, and takes it again', async () => {
    vi.mocked(shootBeer).mockResolvedValueOnce({ photo: PHOTO, problem: 'blurry' })
    const { container, router } = renderPage()
    await press('Prendre la photo')
    expect(await screen.findByRole('heading', { name: 'Ça a bougé !' })).toHaveFocus()
    expect(screen.getByRole('img', { name: 'Ta photo' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await act(() => router.navigate(-1))
    await takePhotoOfFront()
    expect(await screen.findByRole('heading', { name: 'Vérifie la fiche' })).toBeInTheDocument()
  })

  it('lets the member keep a poor photo without losing it', async () => {
    const release = vi.spyOn(URL, 'revokeObjectURL')
    vi.mocked(shootBeer).mockResolvedValueOnce({ photo: PHOTO, problem: 'dark' })
    renderPage()
    await press('Prendre la photo')
    await screen.findByRole('heading', { name: 'On n’y voit rien !' })
    await press('Garder quand même')
    expect(await atBack()).toHaveFocus()
    expect(release).not.toHaveBeenCalled()
  })

  it('keeps the shape of the bottle when the photo is taken again', async () => {
    vi.mocked(shootBeer).mockResolvedValueOnce({ photo: PHOTO, problem: 'dark' })
    renderPage()
    await press('Bouteille')
    await press('Prendre la photo')
    await screen.findByRole('heading', { name: 'On n’y voit rien !' })
    await press('Reprendre la photo')
    expect(screen.getByRole('button', { name: 'Bouteille' })).toBePressed()
    await press('Prendre la photo')
    expect(vi.mocked(shootBeer).mock.lastCall?.[2]).toBe('bottle')
  })

  it('puts taking the photo again before keeping a poor one', async () => {
    vi.mocked(shootBeer).mockResolvedValueOnce({ photo: PHOTO, problem: 'blurry' })
    renderPage()
    await press('Prendre la photo')
    await screen.findByRole('heading', { name: 'Ça a bougé !' })
    const names = screen.getAllByRole('button').map(({ textContent }) => textContent)
    expect(names).toEqual(['Reprendre la photo', 'Garder quand même'])
  })

  it('says what makes a good photo', () => {
    renderPage()
    const tips = screen.getAllByRole('listitem').map(({ textContent }) => textContent)
    expect(tips).toEqual(['À la lumière', 'Logo de face', 'Sans les doigts'])
  })

  it('forgets a photo that arrives once the member has left', async () => {
    const shots: ((shot: Shot) => void)[] = []
    const address = vi.spyOn(URL, 'createObjectURL')
    vi.mocked(shootBeer).mockReturnValue(new Promise((resolve) => shots.push(resolve)))
    const { unmount } = renderPage()
    await press('Prendre la photo')
    unmount()
    await act(async () => shots[0]?.({ photo: PHOTO, problem: null }))
    expect(address).not.toHaveBeenCalled()
  })

  it('does not look at the light before the camera films', async () => {
    vi.useFakeTimers()
    try {
      vi.mocked(useBeerCamera).mockReturnValue({
        videoRef: { current: document.createElement('video') },
        status: 'starting',
        light: 'absent',
        toggleLight: vi.fn(),
      })
      renderPage()
      await act(() => vi.advanceTimersByTimeAsync(1400))
      expect(lookAtLight).not.toHaveBeenCalled()
    } finally {
      vi.useRealTimers()
    }
  })

  it('says before the photo that the light is wrong, and stops once it is right', async () => {
    vi.useFakeTimers()
    try {
      vi.mocked(lookAtLight).mockReturnValue('tinted')
      renderPage()
      expect(screen.getByRole('status')).toHaveTextContent('Pose la bière et remplis la forme')
      await act(() => vi.advanceTimersByTimeAsync(700))
      expect(screen.getByRole('status')).toHaveTextContent('Pose la bière et remplis la forme')
      await act(() => vi.advanceTimersByTimeAsync(700))
      expect(screen.getByRole('status')).toHaveTextContent('Lumière colorée, change de lampe')
      vi.mocked(lookAtLight).mockReturnValue(null)
      await act(() => vi.advanceTimersByTimeAsync(1400))
      expect(screen.getByRole('status')).toHaveTextContent('Pose la bière et remplis la forme')
    } finally {
      vi.useRealTimers()
    }
  })

  it('aims at a can or at a bottle', async () => {
    renderPage()
    expect(screen.getByRole('button', { name: 'Canette' })).toHaveAttribute('aria-pressed', 'true')
    await press('Bouteille')
    expect(screen.getByRole('button', { name: 'Canette' })).toHaveAttribute('aria-pressed', 'false')
    await press('Prendre la photo')
    expect(vi.mocked(shootBeer).mock.lastCall?.[2]).toBe('bottle')
  })

  it('says when the camera gives no picture', async () => {
    vi.mocked(shootBeer).mockRejectedValueOnce(new Error('no picture'))
    renderPage()
    await press('Prendre la photo')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'On ne peut pas utiliser cette photo',
    )
  })

  it('stops suggesting beers that no longer match the name', async () => {
    vi.mocked(searchBeers).mockResolvedValueOnce([SUGGESTION])
    vi.mocked(searchBeers).mockReturnValue(new Promise(() => undefined))
    await reachEntry()
    await typeName('canu')
    await screen.findByRole('button', { name: SUGGESTED })
    await typeName('l')
    expect(screen.getByRole('button', { name: SUGGESTED })).toBeInTheDocument()
    await userEvent.clear(screen.getByLabelText('Nom de la bière'))
    await typeName('bobard')
    expect(screen.queryByRole('button', { name: SUGGESTED })).not.toBeInTheDocument()
    await vi.waitFor(() => expect(searchBeers).toHaveBeenLastCalledWith('bobard', null, GTIN))
    expect(screen.queryByRole('button', { name: SUGGESTED })).not.toBeInTheDocument()
  })

  it('says which fields can stay blank, and only those', async () => {
    await reachEntry()
    const optional = screen.getAllByText('Facultatif').map((tag) => tag.parentElement?.textContent)
    expect(optional).toEqual([
      'VersionFacultatif',
      'DegréFacultatif',
      'Brasserie ou paysFacultatif',
    ])
  })

  it('brings the name to the top of the screen once, when the first beers are suggested', async () => {
    vi.mocked(searchBeers).mockResolvedValue([SUGGESTION])
    const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView')
    await reachEntry()
    await typeName('canu')
    const suggested = await screen.findByRole('button', { name: SUGGESTED })
    await typeName('l')
    expect(scrolled).toHaveBeenCalledOnce()
    expect(scrolled).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' })
    expect(scrolled.mock.contexts[0]).toContainElement(screen.getByLabelText('Nom de la bière'))
    expect(scrolled.mock.contexts[0]).toContainElement(suggested)
  })

  it('brings the name to the top at once for a member who wants less motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    vi.mocked(searchBeers).mockResolvedValue([SUGGESTION])
    const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView')
    await reachEntry()
    await typeName('canu')
    await screen.findByRole('button', { name: SUGGESTED })
    expect(scrolled).toHaveBeenCalledWith({ block: 'start', behavior: 'auto' })
  })

  it('leaves the page where it is when the beers come back without typing', async () => {
    vi.mocked(searchBeers).mockResolvedValue([SUGGESTION])
    const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView')
    await reachEntry()
    await typeName('canu')
    await screen.findByRole('button', { name: SUGGESTED })
    scrolled.mockClear()
    await press('Reprendre la photo')
    await takePhotoOfFront()
    await screen.findByRole('button', { name: SUGGESTED })
    expect(scrolled).not.toHaveBeenCalled()
  })

  it('suggests with a question mark a beer that nobody found yet', async () => {
    const toFind = { ...SUGGESTION, color: null, alcoholByVolume: null, isToFind: true }
    vi.mocked(searchBeers).mockResolvedValue([toFind])
    await reachEntry()
    await typeName('canu')
    const suggested = await screen.findByRole('button', { name: 'Canular Cerise' })
    expect(suggested).toHaveTextContent('?Canular Cerise')
  })

  it('tells apart two beers to find of the same name when one is alcohol free', async () => {
    const toFind = { ...SUGGESTION, color: null, alcoholByVolume: null, isToFind: true }
    vi.mocked(searchBeers).mockResolvedValue([toFind, { ...toFind, id: 'zero', alcoholFree: true }])
    await reachEntry()
    await typeName('canu')
    expect(await screen.findByRole('button', { name: 'Canular Cerise' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Canular Cerise Sans alcool' })).toBeInTheDocument()
  })

  it('moves the focus along the entry', async () => {
    vi.mocked(searchBeers).mockResolvedValue([SUGGESTION])
    await reachEntry()
    expect(screen.getByRole('heading', { name: 'Vérifie la fiche' })).toHaveFocus()
    await typeName('canu')
    await userEvent.click(await screen.findByRole('button', { name: SUGGESTED }))
    expect(screen.getByRole('group', { name: 'Format' })).toHaveFocus()
  })

  it('keeps the name when the photo is taken again', async () => {
    await reachEntry()
    await typeName('Canular Cerise')
    await press('Reprendre la photo')
    await takePhotoOfFront()
    expect(await screen.findByLabelText('Nom de la bière')).toHaveValue('Canular Cerise')
  })

  it('goes back one step with the back button of the phone, and keeps the entry', async () => {
    const { router } = await reachEntry()
    await typeName('Canular')
    await choose('Bouteille')
    await press('Voir les 28 autres volumes')
    await choose('3 L')
    await act(() => router.navigate(-1))
    expect(await screen.findByRole('button', { name: 'Prendre la photo' })).toBeInTheDocument()
    await takePhotoOfFront()
    expect(await screen.findByLabelText('Nom de la bière')).toHaveValue('Canular')
    expect(screen.getByRole('radio', { name: '3 L' })).toBeChecked()
    await act(() => router.navigate(-1))
    await screen.findByRole('button', { name: 'Prendre la photo' })
    expect(onCancel).not.toHaveBeenCalled()
    await act(() => router.navigate(-1))
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('lights the beer up when the phone has a lamp', async () => {
    const toggleLight = vi.fn()
    vi.mocked(useBeerCamera).mockReturnValue({
      videoRef: { current: document.createElement('video') },
      status: 'ready',
      light: 'off',
      toggleLight,
    })
    renderPage()
    await press('Allumer la lampe')
    expect(toggleLight).toHaveBeenCalledOnce()
  })

  it('takes a photo of the phone when the camera does not start', async () => {
    vi.mocked(useBeerCamera).mockReturnValue({
      videoRef: { current: null },
      status: 'failed',
      light: 'absent',
      toggleLight: vi.fn(),
    })
    renderPage()
    vi.mocked(shrinkPhoto).mockRejectedValueOnce(new Error('not a photo'))
    const file = new File(['photo'], 'beer.jpg', { type: 'image/jpeg' })
    await userEvent.upload(screen.getByLabelText('Prendre une photo'), file)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'On ne peut pas utiliser cette photo',
    )
    await userEvent.upload(screen.getByLabelText('Prendre une photo'), file)
    expect(await atBack()).toHaveFocus()
    await userEvent.upload(screen.getByLabelText('Prendre une photo'), file)
    expect(await screen.findByRole('img', { name: 'Ta photo du dos' })).toBeInTheDocument()
  })

  it('gives up without adding anything', async () => {
    renderPage()
    await press('Fermer')
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('tells a blocked member that they cannot add this beer', async () => {
    answerMeWith(true)
    const { container } = renderPage()
    expect(await screen.findByRole('heading', { name: BLOCKED })).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Prendre la photo' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir ma collection' })).toHaveAttribute(
      'href',
      '/app/collection',
    )
    expect(await axe(container)).toHaveNoViolations()
    await press('Scanner une autre bière')
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('says until when the strikes block the additions', async () => {
    stubApi({
      'GET /me': () =>
        Response.json({
          ...SAMPLE_PROFILE,
          additionsBlocked: true,
          additionsBlockedUntil: '2027-02-01T12:00:00Z',
        }),
    })
    renderPage()
    expect(await screen.findByText(/^Ça dure jusqu’au 1er février/)).toBeInTheDocument()
  })

  it('says that the admin checks each new beer, and what a fake one costs', async () => {
    await reachEntry()
    expect(screen.getByText('Vérifiée par l’admin')).toBeInTheDocument()
    await press('En savoir plus : Comment ta bière est vérifiée')
    expect(screen.getByText(/tu peux recevoir un blâme/)).toBeInTheDocument()
  })

  it('lets a member add again as soon as they are no longer blocked', async () => {
    answerMeWith(true, false)
    renderPage()
    expect(await screen.findByRole('button', { name: 'Prendre la photo' })).toBeInTheDocument()
  })

  it('says it when the member is blocked meanwhile', async () => {
    vi.mocked(addBeer).mockRejectedValue(new ApiError(403, 'additionsBlocked'))
    await reachEntry()
    await typeName('Canular Cerise')
    await chooseBottle()
    await press('Ajouter au catalogue')
    expect(await screen.findByRole('heading', { name: BLOCKED })).toBeInTheDocument()
  })

  it('sends what the member read on the label', async () => {
    await reachEntry()
    await typeName('Canular')
    await type('Version', 'Cerise')
    await type('Degré', '5,5')
    await type('Brasserie ou pays', 'Lille')
    await chooseBottle()
    await press('Ajouter au catalogue')
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalled())
    expect(sent()).toMatchObject({
      beer: { name: 'Canular Cerise' },
      variant: 'Cerise',
      alcoholByVolume: '5.5',
      origin: 'Lille',
    })
  })

  it('refuses a strength that nobody can read', async () => {
    await reachEntry()
    await typeName('Canular')
    await type('Degré', 'fort')
    await chooseBottle()
    expect(screen.getByLabelText('Degré')).toBeValid()
    await press('Ajouter au catalogue')
    expect(screen.getByLabelText('Degré')).toBeInvalid()
    expect(screen.getByText('Écris un nombre, comme 5,5.')).toBeInTheDocument()
    expect(findLookAlikes).not.toHaveBeenCalled()
  })

  it('asks nothing more about a beer of the catalog', async () => {
    vi.mocked(searchBeers).mockResolvedValue([SUGGESTION])
    await reachEntry()
    await typeName('canu')
    await userEvent.click(await screen.findByRole('button', { name: SUGGESTED }))
    expect(screen.queryByLabelText('Version')).not.toBeInTheDocument()
    expect(screen.getByText(/^Rouge, 4,5/)).toBeInTheDocument()
    await chooseBottle()
    await press('Ajouter au catalogue')
    await vi.waitFor(() => expect(onAdded).toHaveBeenCalled())
    expect(findLookAlikes).not.toHaveBeenCalled()
  })

  describe('when the beer has no alcohol', () => {
    it('sends its strength and says it in its name', async () => {
      const { container } = await reachEntry()
      await typeName('Canular')
      await userEvent.click(freeSwitch())
      expect(screen.getByLabelText('Degré')).toHaveValue('0')
      expect(await axe(container)).toHaveNoViolations()
      await chooseBottle()
      await press('Ajouter au catalogue')
      await vi.waitFor(() => expect(onAdded).toHaveBeenCalled())
      expect(findLookAlikes).toHaveBeenCalledWith('Canular Sans alcool', true, GTIN)
      expect(sent()).toMatchObject({
        beer: { name: 'Canular Sans alcool' },
        alcoholByVolume: '0',
      })
    })

    it('looks for the beers without alcohol only', async () => {
      await reachEntry()
      await userEvent.click(freeSwitch())
      await typeName('canu')
      await vi.waitFor(() => expect(searchBeers).toHaveBeenLastCalledWith('canu', true, GTIN))
    })

    it('lets go of a chosen beer that has alcohol', async () => {
      vi.mocked(searchBeers).mockImplementation((_, alcoholFree) =>
        Promise.resolve(alcoholFree === true ? [FREE] : [SUGGESTION]),
      )
      await reachEntry()
      await typeName('canu')
      await userEvent.click(await screen.findByRole('button', { name: SUGGESTED }))
      expect(freeSwitch()).not.toBeChecked()
      await userEvent.click(freeSwitch())
      expect(freeSwitch()).toBeChecked()
      expect(screen.queryByText(/^Rouge, 4,5/)).not.toBeInTheDocument()
      await userEvent.click(await screen.findByRole('button', { name: /^Canular Sans Alcool/ }))
      expect(freeSwitch()).toBeChecked()
      await chooseBottle()
      await press('Ajouter au catalogue')
      await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(ANSWER, false))
      expect(sent()?.beer).toEqual({ beerId: FREE.id })
    })

    it('comes back to a beer with alcohol', async () => {
      vi.mocked(searchBeers).mockResolvedValue([FREE])
      await reachEntry()
      await typeName('canu')
      await userEvent.click(await screen.findByRole('button', { name: /^Canular Sans Alcool/ }))
      expect(freeSwitch()).toBeChecked()
      await userEvent.click(freeSwitch())
      expect(freeSwitch()).not.toBeChecked()
      expect(screen.getByLabelText('Degré')).toHaveValue('')
      expect(screen.getByLabelText('Nom de la bière')).toHaveValue('Canular')
    })

    it('offers no beer with alcohol while the others are on their way', async () => {
      vi.mocked(searchBeers).mockImplementation((_, alcoholFree) =>
        alcoholFree === null ? Promise.resolve([SUGGESTION, FREE]) : new Promise(() => undefined),
      )
      await reachEntry()
      await typeName('canu')
      await screen.findByRole('button', { name: SUGGESTED })
      await userEvent.click(freeSwitch())
      expect(screen.queryByRole('button', { name: SUGGESTED })).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: /^Canular Sans Alcool/ })).toBeInTheDocument()
    })

    it('follows the strength that is typed', async () => {
      await reachEntry()
      await type('Degré', '0,4')
      expect(freeSwitch()).toBeChecked()
      await type('Degré', '{Backspace}{Backspace}{Backspace}5')
      expect(freeSwitch()).not.toBeChecked()
    })

    it('keeps the switch as it is while the entry is sent', async () => {
      vi.mocked(addBeer).mockReturnValue(new Promise(() => undefined))
      await sendEntry('Canular Cerise')
      await userEvent.click(freeSwitch())
      expect(freeSwitch()).not.toBeChecked()
    })
  })

  describe('when the catalog holds a beer that looks like it', () => {
    beforeEach(() => {
      vi.mocked(findLookAlikes).mockResolvedValue([SUGGESTION])
    })

    it('asks whether it is that one, then links the code to it', async () => {
      const { container } = await sendEntry('Canular')
      expect(await screen.findByRole('dialog', { name: ONE })).toHaveTextContent(/Rouge, 4,5/)
      expect(findLookAlikes).toHaveBeenCalledWith('Canular', null, GTIN)
      expect(await axe(container)).toHaveNoViolations()
      expect(addBeer).not.toHaveBeenCalled()
      await press('Oui, c’est elle')
      await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(ANSWER, false))
      expect(sent()).toMatchObject({ beer: { beerId: SUGGESTION.id }, ...NOTHING_READ })
      expect(question()).not.toBeInTheDocument()
    })

    it('looks for the whole name, version included', async () => {
      await reachEntry()
      await typeName('Canular')
      await type('Version', 'Cerise')
      await chooseBottle()
      await press('Ajouter au catalogue')
      await screen.findByRole('dialog', { name: ONE })
      expect(findLookAlikes).toHaveBeenCalledWith('Canular Cerise', null, GTIN)
    })

    it('asks for the version when it is another one, then no more', async () => {
      await sendEntry('Canular')
      await screen.findByRole('dialog', { name: ONE })
      await press('Non, une autre')
      await vi.waitFor(() => expect(screen.getByLabelText('Version')).toHaveFocus())
      expect(screen.getByLabelText('Version')).toHaveAccessibleDescription(
        'Écris laquelle c’est, comme Blonde ou IPA.',
      )
      expect(addBeer).not.toHaveBeenCalled()
      await press('Ajouter au catalogue')
      await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(ANSWER, true))
      expect(sent()?.beer).toEqual({ name: 'Canular' })
    })

    it('sends at once another beer whose name says more', async () => {
      await sendEntry('Canular Cerise Noire')
      await screen.findByRole('dialog', { name: ONE })
      await press('Non, une autre')
      await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(ANSWER, true))
      expect(sent()?.beer).toEqual({ name: 'Canular Cerise Noire' })
    })

    it('lets the member choose among several', async () => {
      vi.mocked(findLookAlikes).mockResolvedValue([SUGGESTION, OTHER])
      const { container } = await sendEntry('Canular')
      await screen.findByRole('dialog', { name: 'C’est l’une d’elles ?' })
      expect(await axe(container)).toHaveNoViolations()
      expect(screen.getByRole('button', { name: 'Aucune d’elles' })).toBeInTheDocument()
      await press(/^Canular Blonde Blonde, 4,5/)
      await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(ANSWER, false))
      expect(sent()?.beer).toEqual({ beerId: OTHER.id })
    })

    it('leaves the entry as it is when the question is closed, then asks again', async () => {
      await sendEntry('Canular')
      await screen.findByRole('dialog', { name: ONE })
      await press('Fermer')
      expect(question()).not.toBeInTheDocument()
      expect(addBeer).not.toHaveBeenCalled()
      await press('Ajouter au catalogue')
      expect(await screen.findByRole('dialog', { name: ONE })).toBeInTheDocument()
    })

    it('closes the question with the back button of the phone', async () => {
      const { router } = await sendEntry('Canular')
      await screen.findByRole('dialog', { name: ONE })
      await act(() => router.navigate(-1))
      await takePhotoOfFront()
      await screen.findByRole('heading', { name: 'Vérifie la fiche' })
      expect(question()).not.toBeInTheDocument()
    })

    it('warns about strikes after the question', async () => {
      await sendEntry('Canular', { isFirstAddition: true })
      await screen.findByRole('dialog', { name: ONE })
      expect(warning()).not.toBeInTheDocument()
      await press('Oui, c’est elle')
      expect(warning()).toBeInTheDocument()
      await press(CONFIRM)
      await vi.waitFor(() => expect(onAdded).toHaveBeenCalledWith(ANSWER, false))
    })

    it('keeps the entry as it is while the catalog is searched', async () => {
      vi.mocked(findLookAlikes).mockReturnValue(new Promise(() => undefined))
      await sendEntry('Canular')
      await typeName(' Noire')
      expect(screen.getByLabelText('Nom de la bière')).toHaveValue('Canular')
      expect(screen.getByRole('button', { name: 'Ajouter au catalogue' })).toHaveAttribute(
        'aria-busy',
        'true',
      )
    })
  })

  it('is accessible at each step', async () => {
    const { container } = await reachEntry()
    expect(await axe(container)).toHaveNoViolations()
    await press('Ajouter au catalogue')
    expect(screen.getByRole('group', { name: 'Format' })).toHaveAccessibleDescription(
      'Choisis son format.',
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
