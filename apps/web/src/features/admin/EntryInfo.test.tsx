import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { WholeEntry } from '@/shared/api/client'
import { stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { breweryWith, wholeEntryWith } from './testReviews'

const INFO = 'PUT /admin/beers/canular-cerise/info'
const STORY = { french: 'Un pari perdu.', english: 'A lost bet.' }

function open(info: WholeEntry['info']) {
  const requests = stubApi({
    'GET /admin/beers/canular-cerise': () => Response.json(wholeEntryWith({ info })),
    'GET /admin/breweries': () => Response.json([breweryWith()]),
    [INFO]: () => new Response(null, { status: 204 }),
  })
  openAdmin('/app/admin/beers/canular-cerise')
  return () => requests.filter(({ route }) => route === INFO).map(({ body }) => body)
}

const save = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Enregistrer les infos' }))

describe('EntryInfo', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('gives a brewery and a story to a beer', async () => {
    const sent = open(null)
    await screen.findByRole('option', { name: 'Brasserie de la Factice' })
    await userEvent.selectOptions(screen.getByLabelText('Brasserie'), 'Brasserie de la Factice')
    await userEvent.type(screen.getByLabelText('Histoire en français'), 'Un pari perdu.')
    await userEvent.type(screen.getByLabelText('Histoire en anglais'), 'A lost bet.')
    await save()
    expect(await screen.findByText('C’est enregistré.')).toBeInTheDocument()
    expect(sent()).toEqual([{ brewery: 'factice', story: STORY }])
  })

  it('takes both back', async () => {
    const sent = open({ brewery: 'factice', story: STORY })
    await waitFor(() => expect(screen.getByLabelText('Brasserie')).toHaveValue('factice'))
    await userEvent.selectOptions(screen.getByLabelText('Brasserie'), 'À préciser')
    await userEvent.clear(screen.getByLabelText('Histoire en français'))
    await userEvent.clear(screen.getByLabelText('Histoire en anglais'))
    await save()
    await waitFor(() => expect(sent()).toEqual([{ brewery: null, story: null }]))
  })

  it('refuses a story in one language', async () => {
    const sent = open({ brewery: 'factice', story: STORY })
    await userEvent.clear(await screen.findByLabelText('Histoire en anglais'))
    await save()
    expect(screen.getByRole('alert')).toHaveTextContent('dans les deux langues')
    expect(sent()).toEqual([])
  })

  it('leads to a new brewery', async () => {
    open(null)
    expect(await screen.findByRole('link', { name: 'Ajouter une brasserie' })).toHaveAttribute(
      'href',
      '/app/admin/breweries/new',
    )
  })
})
