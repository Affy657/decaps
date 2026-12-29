import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import type { Tier } from '../../api/client'
import tierStyles from '../Cap/CapTier.module.css'
import { MemberBadge } from './MemberBadge'

const PHOTO = '/api/profile-photos/one'

function showBadge(photo: string | null, tier: Tier | null = null) {
  const member = { username: 'Lucas', badgeColor: 'green', tier, photo } as const
  return render(<MemberBadge member={member} />).container
}

describe('MemberBadge', () => {
  it('shows the initial of a member without a photo', () => {
    const container = showBadge(null)
    expect(screen.getByText('L')).toBeInTheDocument()
    expect(container.querySelector('image')).toBeNull()
  })

  it('shows the photo in place of the initial', async () => {
    const container = showBadge(PHOTO)
    expect(container.querySelector('image')).toHaveAttribute('href', PHOTO)
    expect(screen.queryByText('L')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('wears the ring of the tier of the member', () => {
    const plain = showBadge(null)
    expect(plain.querySelector('linearGradient')).toBeNull()
    const ruby = showBadge(null, 'ruby')
    expect(ruby.querySelector(`.${tierStyles['ruby']}`)).not.toBeNull()
  })

  it.each([
    { tier: 'copper', stars: 0, studs: 0, leaves: 0 },
    { tier: 'silver', stars: 0, studs: 0, leaves: 0 },
    { tier: 'gold', stars: 1, studs: 0, leaves: 0 },
    { tier: 'ruby', stars: 1, studs: 1, leaves: 0 },
    { tier: 'emerald', stars: 1, studs: 1, leaves: 4 },
    { tier: 'brewer', stars: 1, studs: 1, leaves: 10 },
  ] as const)('adds to the ring at each tier: $tier', ({ tier, stars, studs, leaves }) => {
    const container = showBadge(null, tier)
    expect(container.querySelectorAll(`.${tierStyles['star']}`)).toHaveLength(stars)
    expect(container.querySelectorAll(`.${tierStyles['studs']}`)).toHaveLength(studs)
    expect(
      container.querySelectorAll(`.${tierStyles['leaf']}:not(.${tierStyles['inShadow']})`),
    ).toHaveLength(leaves)
    expect(container.querySelectorAll(`.${tierStyles['inShadow']}`)).toHaveLength(leaves)
  })

  it('keeps the photo inside the ring', async () => {
    const container = showBadge(PHOTO, 'gold')
    expect(container.querySelector('image')).toHaveAttribute('href', PHOTO)
    expect(container.querySelector('clipPath circle')).not.toBeNull()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('comes back to the initial when the photo does not load', () => {
    const container = showBadge(PHOTO)
    const photo = container.querySelector('image')
    if (photo !== null) fireEvent.error(photo)
    expect(screen.getByText('L')).toBeInTheDocument()
    expect(container.querySelector('image')).toBeNull()
  })
})
