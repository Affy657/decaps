import { isApplePhone } from './applePhone'

const DOWNLOAD_START_MS = 60_000

function download(file: File): void {
  const address = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = address
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(address), DOWNLOAD_START_MS)
}

const canShare = (files: File[]) =>
  isApplePhone() && typeof navigator.canShare === 'function' && navigator.canShare({ files })

const isClosedByMember = (error: unknown) =>
  error instanceof DOMException && error.name === 'AbortError'

export async function saveFile(file: File): Promise<boolean> {
  const files = [file]
  if (canShare(files)) {
    try {
      await navigator.share({ files })
      return true
    } catch (error) {
      if (isClosedByMember(error)) return false
    }
  }
  download(file)
  return true
}
