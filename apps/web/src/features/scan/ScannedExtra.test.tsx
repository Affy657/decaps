import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { MemoryRouter } from 'react-router'
import { ownedExtra } from '@/features/extras/testExtras'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { ScannedExtra } from './ScannedExtra'

const GULL = ownedExtra('Turbo Mouette')
const KEEP = 'PUT /me/extras/Turbo%20Mouette'

const SENT = { ...GULL, extra: { ...GULL.extra, ownPhoto: '/own.webp' } }

function open(
  isOwned: boolean,
  answers: Parameters<typeof stubApi>[0] = {},
  { isNeverSeen = false, can = GULL } = {},
) {
  const requests = stubApi(answers)
  const onScanAgain = vi.fn()
  const owned = isOwned ? { ...can, rating: 3 } : null
  const { container } = render(
    withApp(
      <MemoryRouter>
        <ScannedExtra
          answer={{ outcome: 'notABeer', extra: can.extra, owned }}
          isNeverSeen={isNeverSeen}
          onScanAgain={onScanAgain}
        />
      </MemoryRouter>,
    ),
  )
  return { container, requests, onScanAgain }
}

const press = async (name: string) => userEvent.click(await screen.findByRole('button', { name }))

describe('ScannedExtra', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('says that it is not a beer, and that this is no mistake', async () => {
    const { container, requests } = open(false)
    expect(screen.getByRole('heading', { name: 'Ceci n’est pas une bière' })).toBeInTheDocument()
    expect(screen.getByText('On a bien vu. On la garde quand même.')).toBeInTheDocument()
    expect(screen.getByText('Boisson énergisante, 25 cl')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    expect(requests).toEqual([])
  })

  it('saves the can and its opinion together, with the add button', async () => {
    const { requests } = open(false, { [KEEP]: () => Response.json([GULL, ownedExtra('Other')]) })
    await press('Aimer cette canette')
    expect(requests).toEqual([])
    await press('Ajouter à mes hors-\u2060série')
    expect(await screen.findByRole('heading', { name: 'Adoptée !' })).toBeInTheDocument()
    expect(requests).toEqual([{ route: KEEP, body: { rating: null, liked: true } }])
    expect(screen.getByText('0 XP, mais tout notre respect.')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir mes hors-\u2060série' })).toHaveAttribute(
      'href',
      '/app/extras',
    )
  })

  it('holds the opinion still while the can is on its way', async () => {
    const kept = heldAnswer()
    open(false, { [KEEP]: () => kept.promise })
    const heart = screen.getByRole('button', { name: 'Aimer cette canette' })
    await press('Ajouter à mes hors-\u2060série')
    expect(heart.closest('[inert]')).toBeInTheDocument()
    kept.release(Response.json([GULL]))
    expect(await screen.findByRole('heading', { name: 'Adoptée !' })).toBeInTheDocument()
  })

  it('says when the can is not added, and lets me try again', async () => {
    open(false, { [KEEP]: refusal(500, 'unexpected') })
    await press('Ajouter à mes hors-\u2060série')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
    expect(screen.getByRole('button', { name: 'Ajouter à mes hors-\u2060série' })).toBeEnabled()
  })

  it('knows a can that I already have, and saves at once what I change', async () => {
    const { container, requests } = open(true, { [KEEP]: () => Response.json([GULL]) })
    expect(screen.getByRole('heading', { name: 'Toujours pas une bière' })).toBeInTheDocument()
    expect(screen.getByText('Dans tes hors-\u2060série depuis le 12 décembre')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await press('Aimer cette canette')
    await waitFor(() =>
      expect(requests).toEqual([{ route: KEEP, body: { rating: 3, liked: true } }]),
    )
  })

  it('makes the joke for a can that I have just added to the catalog', async () => {
    const { container, requests } = open(
      true,
      { [KEEP]: () => Response.json([SENT]) },
      { isNeverSeen: true, can: SENT },
    )
    expect(screen.getByRole('heading', { name: 'Ceci n’est pas une bière' })).toBeInTheDocument()
    expect(screen.getByText(/on vérifie sa fiche/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir mes hors-\u2060série' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await press('Aimer cette canette')
    await waitFor(() => expect(requests).toHaveLength(1))
  })

  it('promises no check for a can that someone else added just before me', () => {
    open(true, {}, { isNeverSeen: true })
    expect(screen.getByRole('heading', { name: 'Ceci n’est pas une bière' })).toBeInTheDocument()
    expect(screen.getByText('On a bien vu. On la garde quand même.')).toBeInTheDocument()
  })

  it('scans another one', async () => {
    const { onScanAgain } = open(false)
    await press('Scanner une autre')
    expect(onScanAgain).toHaveBeenCalledOnce()
  })
})
