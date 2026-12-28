import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { PATHS } from '@/shared/paths'
import { stubApi } from '@/shared/test/answers'
import { clickButton } from './clickButton'
import { openAdmin } from './openAdmin'
import { gapsWith, reviewsWith, secondCheckWith } from './testReviews'

const KEY = { secret: 'TESTTESTTESTTEST', address: 'otpauth://totp/Decaps:Adrien?secret=TEST' }

function openPage(recoveryCodesLeft: number) {
  let left = recoveryCodesLeft
  stubApi({
    'GET /admin/second-check': () => Response.json(secondCheckWith({ recoveryCodesLeft: left })),
    'GET /admin/reviews': () => Response.json(reviewsWith()),
    'GET /admin/catalog-gaps': () => Response.json(gapsWith()),
    'POST /admin/second-check/key': () => Response.json(KEY),
    'PUT /admin/second-check/key': () => {
      left = 10
      return Response.json({ codes: ['ABCDE-23456'] })
    },
  })
  return openAdmin(PATHS.secondCheck)
}

describe('SecondCheckPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('says how many recovery codes are left', async () => {
    const { container } = openPage(8)
    expect(await screen.findByText('8 codes de secours')).toBeInTheDocument()
    expect(screen.queryByText('Bientôt épuisés')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('warns when few are left, then gives ten new ones', async () => {
    openPage(1)
    expect(await screen.findByText('1 code de secours')).toBeInTheDocument()
    expect(screen.getByText('Bientôt épuisés')).toBeInTheDocument()
    await clickButton('Refaire la configuration')
    await userEvent.type(await screen.findByLabelText('Code de ton appli'), '123456')
    await clickButton('Je les ai gardés')
    await waitFor(() => expect(screen.getByText('10 codes de secours')).toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Refaire la configuration' })).toBeInTheDocument()
  })
})
