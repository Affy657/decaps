import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { giveBottomBarItsColor, paintBottomBarBrown } from '@/shared/bottomBarColor'
import { withRouter } from '@/shared/test/withRouter'
import { BottomBarTrial } from './BottomBarTrial'

const LABEL = 'Barre du bas brune'

const open = (address: string) =>
  render(withRouter(<BottomBarTrial label={LABEL} />, address).screen)
const toggle = () => screen.queryByRole('switch', { name: LABEL })

describe('the brown bar of the test button', () => {
  afterEach(() => giveBottomBarItsColor())

  it.each([
    '/app/collection',
    '/app/collection/postiche',
    '/app/breweries',
    '/app/friends',
    '/app/profile',
  ])('can be tried on %s', async (address) => {
    open(address)
    expect(toggle()).not.toBeChecked()
    await userEvent.click(screen.getByRole('switch', { name: LABEL }))
    expect(toggle()).toBeChecked()
    expect(document.documentElement).toHaveAttribute('data-bottom-bar', 'brown')
    await userEvent.click(screen.getByRole('switch', { name: LABEL }))
    expect(toggle()).not.toBeChecked()
    expect(document.documentElement).not.toHaveAttribute('data-bottom-bar')
  })

  it('still shows as on when the flask opens again', () => {
    paintBottomBarBrown()
    open('/app/series')
    expect(toggle()).toBeChecked()
  })

  it.each(['/app/settings', '/app/scan'])('is not offered on %s, which has no bar', (address) => {
    open(address)
    expect(toggle()).not.toBeInTheDocument()
  })
})
