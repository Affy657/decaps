import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { toGtin } from '@/shared/domain/gtin'
import { withApp } from '@/shared/test/withApp'
import { ReadCodePhoto } from './ReadCodePhoto'
import { readPhoto } from './readPhoto'

vi.mock('./readPhoto')

const PHOTO = new File(['photo'], 'code.jpg', { type: 'image/jpeg' })
const onCode = vi.fn()

beforeEach(() => {
  onCode.mockClear()
  render(withApp(<ReadCodePhoto onCode={onCode} />))
})

const pick = () => userEvent.upload(screen.getByLabelText('Prendre le code en photo'), PHOTO)

it('gives the code that is on the photo', async () => {
  const gtin = toGtin('2000000000015', 'ean_13')
  vi.mocked(readPhoto).mockResolvedValue(gtin)
  await pick()
  await vi.waitFor(() => expect(onCode).toHaveBeenCalledWith(gtin))
})

it('says what to do when the photo shows no code', async () => {
  vi.mocked(readPhoto).mockResolvedValue(null)
  await pick()
  expect(await screen.findByRole('alert')).toHaveTextContent('Rapproche-toi, ou tape-le')
  expect(onCode).not.toHaveBeenCalled()
})

it('blames the connection when the reader cannot be loaded', async () => {
  vi.mocked(readPhoto).mockRejectedValue(new Error('broken'))
  await pick()
  expect(await screen.findByRole('alert')).toHaveTextContent('Le serveur ne répond pas')
})
