import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { QrCode } from './QrCode'
import { drawQrCode } from './qrDrawing'

const LINK = 'https://decaps.web.app/Adrien'

describe('QrCode', () => {
  it('draws the link under its name', async () => {
    const { container } = render(<QrCode value={LINK} ariaLabel="Mon QR code" />)
    const code = screen.getByRole('img', { name: 'Mon QR code' })
    expect(code.innerHTML).toContain(drawQrCode(LINK).modules)
    expect(await axe(container)).toHaveNoViolations()
  })
})
