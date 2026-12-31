import { vi } from 'vitest'
import { lookAtLight, shootBeer, shootLabel } from './beerShot'
import { shrinkPhoto } from './shrinkPhoto'
import { useBeerCamera } from './useBeerCamera'

export const PHOTO = new Blob(['photo'], { type: 'image/webp' })
export const BACK_PHOTO = new Blob(['back'], { type: 'image/webp' })

export function mockPhoto() {
  URL.createObjectURL = () => 'blob:photo'
  URL.revokeObjectURL = () => undefined
  vi.mocked(shrinkPhoto).mockResolvedValue(PHOTO)
  vi.mocked(shootBeer).mockResolvedValue({ photo: PHOTO, problem: null })
  vi.mocked(shootLabel).mockResolvedValue({ photo: BACK_PHOTO, problem: null })
  vi.mocked(lookAtLight).mockReturnValue(null)
  vi.mocked(useBeerCamera).mockReturnValue({
    videoRef: { current: document.createElement('video') },
    status: 'ready',
    light: 'absent',
    toggleLight: vi.fn(),
  })
}
