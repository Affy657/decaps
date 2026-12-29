import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Usage } from '@/shared/api/client'
import { PATHS } from '@/shared/paths'
import { refusal, stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { usageWith, weekWith } from './testReviews'

function openPage(usage: Usage) {
  stubApi({ 'GET /admin/usage': () => Response.json(usage) })
  return openAdmin(PATHS.usage)
}

const weeksOf = async (measure: string) =>
  within(await screen.findByRole('list', { name: measure })).getAllByRole('listitem')

const ratiosOf = (weeks: readonly HTMLElement[]) =>
  weeks.map((week) =>
    week.querySelector<HTMLElement>('[aria-hidden]')?.style.getPropertyValue('--ratio'),
  )

describe('UsagePage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows each measure week by week', async () => {
    const { container } = openPage(
      usageWith({
        weeks: [
          weekWith({ startsOn: '2026-12-28', memberCount: 4, scanCount: 1240 }),
          weekWith({ startsOn: '2027-01-04', memberCount: 9, scanCount: 31 }),
        ],
      }),
    )
    const members = await weeksOf('Membres actifs')
    expect(members.map(({ textContent }) => textContent)).toEqual(['428/12', '904/01'])
    const scans = await weeksOf('Scans')
    expect(scans[0]).toHaveTextContent('1 240')
    expect(screen.getAllByRole('list').map((list) => list.getAttribute('aria-label'))).toEqual([
      'Membres actifs',
      'Scans',
      'Bières ajoutées',
      'Amis suivis',
      'Bières envoyées',
    ])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('draws the bars against the best week of the measure', async () => {
    openPage(
      usageWith({
        weeks: [weekWith({ scanCount: 0 }), weekWith({ startsOn: '2027-01-04', scanCount: 40 })],
      }),
    )
    expect(ratiosOf(await weeksOf('Scans'))).toEqual(['0', '1'])
  })

  it('draws no bar when nothing happened', async () => {
    openPage(usageWith({ weeks: [weekWith({ sentBeerCount: 0 })] }))
    expect(ratiosOf(await weeksOf('Bières envoyées'))).toEqual(['0'])
  })

  it('says how many members came back', async () => {
    openPage(usageWith({ joinedCount: 9, returnedCount: 6 }))
    expect(await screen.findByText('6 membres sur 9')).toBeInTheDocument()
  })

  it('waits for the members to have been there for a week', async () => {
    openPage(usageWith({ joinedCount: 0, returnedCount: 0 }))
    expect(
      await screen.findByText('Personne n’est inscrit depuis une semaine.'),
    ).toBeInTheDocument()
  })

  it('says when the figures did not come', async () => {
    stubApi({ 'GET /admin/usage': refusal(500, 'unexpected') })
    openAdmin(PATHS.usage)
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })
})
