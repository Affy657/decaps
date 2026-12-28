import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveFile } from './saveFile'

const FILE = new File(['caps'], 'decaps.xlsx')
const ANDROID = 'Mozilla/5.0 (Linux; Android 16) Chrome/145.0 Mobile Safari/537.36'
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_2 like Mac OS X) Version/19.2 Safari/604.1'

function onPhone(userAgent: string, share: () => Promise<void> = () => Promise.resolve()) {
  const sharing = vi.fn(share)
  vi.stubGlobal('navigator', {
    userAgent,
    maxTouchPoints: 5,
    share: sharing,
    canShare: () => true,
  })
  return sharing
}

describe('saving a file', () => {
  const downloads: string[] = []
  const free = vi.fn<(address: string) => void>()

  beforeEach(() => {
    vi.useFakeTimers()
    downloads.length = 0
    URL.createObjectURL = vi.fn(() => 'blob:decaps')
    free.mockClear()
    URL.revokeObjectURL = free
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click(
      this: HTMLAnchorElement,
    ) {
      downloads.push(`${this.download} from ${this.href}`)
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('downloads it under its name, then frees the memory', async () => {
    const share = onPhone(ANDROID)
    expect(await saveFile(FILE)).toBe(true)
    expect(downloads).toEqual(['decaps.xlsx from blob:decaps'])
    expect(share).not.toHaveBeenCalled()
    expect(free).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(free).toHaveBeenCalledWith('blob:decaps')
  })

  it('opens the share sheet on an iPhone, where the installed app downloads nothing', async () => {
    const share = onPhone(IPHONE)
    expect(await saveFile(FILE)).toBe(true)
    expect(share).toHaveBeenCalledWith({ files: [FILE] })
    expect(downloads).toEqual([])
  })

  it('does nothing more when the member closes the share sheet', async () => {
    onPhone(IPHONE, () => Promise.reject(new DOMException('Closed', 'AbortError')))
    expect(await saveFile(FILE)).toBe(false)
    expect(downloads).toEqual([])
  })

  it('downloads it when the iPhone refuses to share it', async () => {
    onPhone(IPHONE, () => Promise.reject(new DOMException('Refused', 'NotAllowedError')))
    expect(await saveFile(FILE)).toBe(true)
    expect(downloads).toHaveLength(1)
  })

  it('downloads it on an iPhone that shares no file', async () => {
    vi.stubGlobal('navigator', { userAgent: IPHONE, maxTouchPoints: 5 })
    expect(await saveFile(FILE)).toBe(true)
    expect(downloads).toHaveLength(1)
  })
})
