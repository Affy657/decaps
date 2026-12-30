import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Tier } from '@/shared/api/client'
import burstStyles from '@/shared/components/CapBurst/CapBurst.module.css'
import tierStyles from '@/shared/components/Cap/CapTier.module.css'
import { LEVEL_GAINED } from './testAdditions'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { endAnimation } from '@/shared/test/animation'
import { withApp } from '@/shared/test/withApp'
import landing from './landing.module.css'
import { LevelGained } from './LevelGained'
import styles from './LevelGained.module.css'

const levelGained = (gainedTier: Tier | null) => ({ ...LEVEL_GAINED, gainedTier })

function celebrate(gainedTier: Tier | null) {
  stubApi({ 'GET /me': () => Response.json(SAMPLE_PROFILE) })
  return render(withApp(<LevelGained answer={levelGained(gainedTier)} />))
}

describe('LevelGained', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lets the cap of the level land, then small ones come out from behind it, only as a decoration', async () => {
    const { container } = celebrate(null)
    const pieces = (name: string | undefined) => [...container.querySelectorAll(`.${name}`)]
    expect(screen.getByText('Tu passes au niveau 6')).toBeInTheDocument()
    expect(pieces(landing['slap'])).toHaveLength(1)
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
    expect(screen.getByText('Capsule Argent')).toBeInTheDocument()
    expect(screen.getByText('Tu passes au niveau 6')).toBeInTheDocument()
    expect(container.querySelector(`.${tierStyles['silver']}`)).not.toBeNull()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('waits to be on the screen before it plays', () => {
    const watchers: ((entries: readonly { isIntersecting: boolean }[]) => void)[] = []
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(onChange: (typeof watchers)[number]) {
          watchers.push(onChange)
        }
        observe = () => undefined
        disconnect = () => undefined
      },
    )
    const { container } = celebrate(null)
    expect(container.querySelector(`.${styles['caps']}`)).not.toBeInTheDocument()
    act(() => watchers.forEach((show) => show([{ isIntersecting: true }])))
    expect(container.querySelector(`.${styles['caps']}`)).toBeInTheDocument()
  })
})
