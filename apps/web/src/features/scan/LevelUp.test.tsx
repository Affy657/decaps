import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { withApp } from '@/shared/test/withApp'
import landing from './landing.module.css'
import { LevelUp } from './LevelUp'

const PROGRESS = { experience: 210, level: 6, levelProgress: 0, remainingExperience: 70 }

it('lets small caps fall around the one of the level, only as a decoration', async () => {
  const { container } = render(
    withApp(
      <MemoryRouter>
        <LevelUp progress={PROGRESS} onScanAgain={vi.fn()} />
      </MemoryRouter>,
    ),
  )
  const falling = [...container.querySelectorAll(`.${landing['fall']}`)]
  expect(falling).toHaveLength(5)
  expect(falling.every((cap) => cap.closest('[aria-hidden="true"]') !== null)).toBe(true)
  expect(await axe(container)).toHaveNoViolations()
})
