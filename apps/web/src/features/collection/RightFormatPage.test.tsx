import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { RightFormatPage } from './RightFormatPage'
import { collectionOf, ownedBeer } from './testBeers'

const CODE = '02000000000015'
const CORRECTION = `PUT /codes/${CODE}/format`
const noContent = () => new Response(null, { status: 204 })

function beerIn(format: 'can33' | 'can50', correctableCode: string | null = CODE) {
  const addedAt = '2026-12-01T20:00:00Z'
  return ownedBeer({
    formats: [{ format, volumeCentiliters: null, addedAt, correctableCode }],
  })
}

function open(format = 'can33') {
  const router = createMemoryRouter(
    [
      { path: '/app/collection/:beerId', element: 'The beer page' },
      { path: '/app/collection/:beerId/formats/:format', Component: RightFormatPage },
    ],
    {
      initialEntries: ['/app/collection/postiche', `/app/collection/postiche/formats/${format}`],
    },
  )
  return { router, ...render(withApp(<RouterProvider router={router} />)) }
}

const choose = (volume: string) => userEvent.click(screen.getByRole('radio', { name: volume }))
const confirm = () => userEvent.click(screen.getByRole('button', { name: 'Valider ce format' }))

describe('RightFormatPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('corrects the format, then goes back to the beer', async () => {
    let answer = beerIn('can33')
    const requests = stubApi({
      'GET /me/collection': () => Response.json(collectionOf(answer)),
      [CORRECTION]: () => {
        answer = beerIn('can50')
        return noContent()
      },
    })
    const { container, router } = open()
    await screen.findByRole('heading', { name: 'Quel format\u00a0?' })
    expect(screen.getByText('Postiche')).toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('button', { name: 'En savoir plus : Quel format\u00a0?' }),
    )
    expect(screen.getByText(/il change aussi pour les autres membres/)).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Canette' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '33 cl' })).toBeChecked()
    expect(await axe(container)).toHaveNoViolations()
    await choose('50 cl')
    await confirm()
    expect(await screen.findByText('The beer page')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/app/collection/postiche')
    expect(requests).toContainEqual({ route: CORRECTION, body: { format: 'can50' } })
  })

  it('sends nothing when the format stays the same', async () => {
    const requests = stubApi({
      'GET /me/collection': () => Response.json(collectionOf(beerIn('can33'))),
    })
    open()
    await screen.findByRole('heading', { name: 'Quel format\u00a0?' })
    await confirm()
    expect(await screen.findByText('The beer page')).toBeInTheDocument()
    expect(requests).toHaveLength(1)
  })

  it('says when the correction fails, and keeps the choice', async () => {
    stubApi({
      'GET /me/collection': () => Response.json(collectionOf(beerIn('can33'))),
      [CORRECTION]: refusal(500, 'unexpected'),
    })
    open()
    await screen.findByRole('heading', { name: 'Quel format\u00a0?' })
    await choose('50 cl')
    await confirm()
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '50 cl' })).toBeChecked()
  })

  it.each([
    { reason: 'that I did not pick', format: 'can33', beer: beerIn('can33', null) },
    { reason: 'that I do not have', format: 'can50', beer: beerIn('can33') },
  ])('leads to the beer for a format $reason', async ({ format, beer }) => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(beer)) })
    open(format)
    expect(await screen.findByText('The beer page')).toBeInTheDocument()
  })
})
