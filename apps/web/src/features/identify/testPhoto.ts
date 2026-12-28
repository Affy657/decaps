import { vi } from 'vitest'
import { shrinkPhoto } from './shrinkPhoto'
import { useBeerCamera } from './useBeerCamera'

export const PHOTO = new Blob(['photo'], { type: 'image/webp' })

export function mockPhoto() {
  URL.createObjectURL = () => 'blob:photo'
  URL.revokeObjectURL = () => undefined
  vi.mocked(shrinkPhoto).mockResolvedValue(PHOTO)
  vi.mocked(useBeerCamera).mockReturnValue({
    videoRef: { current: document.createElement('video') },
    status: 'ready',
    light: 'absent',
    toggleLight: vi.fn(),
  })
}
