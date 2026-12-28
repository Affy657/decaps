import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Tier } from '@/shared/api/client'
import tierStyles from '@/shared/components/Cap/CapTier.module.css'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import landing from './landing.module.css'
import { LevelUp } from './LevelUp'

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

  it('lets small caps fall around the one of the level, only as a decoration', async () => {
    const { container } = celebrate(null)
    const falling = [...container.querySelectorAll(`.${landing['fall']}`)]
    expect(screen.getByRole('heading', { name: 'Niveau gagné' })).toBeInTheDocument()
    expect(falling).toHaveLength(5)
    expect(falling.every((cap) => cap.closest('[aria-hidden="true"]') !== null)).toBe(true)
    expect(await axe(container)).toHaveNoViolations()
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
