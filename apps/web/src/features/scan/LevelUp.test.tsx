import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Tier } from '@/shared/api/client'
import burstStyles from '@/shared/components/CapBurst/CapBurst.module.css'
import tierStyles from '@/shared/components/Cap/CapTier.module.css'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { endAnimation } from '@/shared/test/animation'
import { withApp } from '@/shared/test/withApp'
import landing from './landing.module.css'
import { LevelUp } from './LevelUp'
import styles from './LevelUp.module.css'

const PROGRESS = {
  experience: 210,
  level: 6,
  levelProgress: 0,
  remainingExperience: 70,
  tier: 'silver',
} as const

function celebrate(gainedTier: Tier | null) {
  stubApi({ 'GET /me': () => Response.json(SAMPLE_PROFILE) })
  return render(
    withApp(
      <MemoryRouter>
        <LevelUp
          beerId="factice"
          progress={PROGRESS}
          gainedTier={gainedTier}
          onScanAgain={vi.fn()}
        />
      </MemoryRouter>,
    ),
  )
}

describe('LevelUp', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lets the cap of the level fall, then small ones come out from behind it, only as a decoration', async () => {
    const { container } = celebrate(null)
    const pieces = (name: string | undefined) => [...container.querySelectorAll(`.${name}`)]
    expect(screen.getByRole('heading', { name: 'Niveau gagné' })).toBeInTheDocument()
    expect(pieces(landing['fall'])).toHaveLength(1)
    const small = pieces(styles['smallCap'])
    expect(small).toHaveLength(4)
    expect(small.map((cap) => cap.getAttribute('style')?.match(/--order: (\d)/)?.[1])).toEqual([
      '0',
      '1',
      '2',
      '3',
    ])
    expect(small.every((cap) => cap.closest('[aria-hidden="true"]') !== null)).toBe(true)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('throws a burst of caps, which leaves the page once it is over', () => {
    const { container } = celebrate('silver')
    const burst = container.querySelector(`.${styles['caps']} > .${burstStyles['burst']}`)
    if (burst === null) throw new Error('No cap bursts.')
    act(() => {
      endAnimation(burst)
    })
    expect(burst).not.toBeInTheDocument()
  })

  it('shows my badge in its new ring when the level reaches a tier', async () => {
    const { container } = celebrate('silver')
    expect(await screen.findByText('A')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Capsule Argent' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Tu passes au niveau 6' })).toBeInTheDocument()
    expect(container.querySelector(`.${tierStyles['silver']}`)).not.toBeNull()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leads to the page of the beer that gave the level', () => {
    celebrate(null)
    expect(screen.getByRole('link', { name: 'Voir la bière' })).toHaveAttribute(
      'href',
      '/app/collection/factice',
    )
  })

  it('leads to the path of the levels', () => {
    celebrate('silver')
    expect(screen.getByRole('link', { name: 'Voir le chemin' })).toHaveAttribute(
      'href',
      '/app/profile?level=open',
    )
  })
})
