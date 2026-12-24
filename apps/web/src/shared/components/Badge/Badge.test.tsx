import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { MemberBadge } from './MemberBadge'

const PHOTO = '/api/profile-photos/one'

function showBadge(photo: string | null) {
  const member = { username: 'Lucas', badgeColor: 'green', photo } as const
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

  it('comes back to the initial when the photo does not load', () => {
    const container = showBadge(PHOTO)
    const photo = container.querySelector('image')
    if (photo !== null) fireEvent.error(photo)
    expect(screen.getByText('L')).toBeInTheDocument()
    expect(container.querySelector('image')).toBeNull()
  })
})
