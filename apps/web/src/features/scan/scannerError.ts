export type ScannerError =
  | 'camera-denied'
  | 'camera-missing'
  | 'insecure-context'
  | 'camera-failed'
  | 'reader-failed'
  | 'reader-not-loaded'

export class ReaderNotLoaded extends Error {}

export function toScannerError(cause: unknown): ScannerError {
  if (cause instanceof ReaderNotLoaded) return 'reader-not-loaded'
  if (!('mediaDevices' in navigator)) return 'insecure-context'
  if (cause instanceof DOMException && cause.name === 'NotAllowedError') return 'camera-denied'
  if (cause instanceof DOMException && cause.name === 'NotFoundError') return 'camera-missing'
  return 'camera-failed'
}
