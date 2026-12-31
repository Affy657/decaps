const WAKING_MS = 1000

export function onBackOnScreen(listener: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  const waitForCamera = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (document.visibilityState === 'visible') listener()
    }, WAKING_MS)
  }
  document.addEventListener('visibilitychange', waitForCamera)
  return () => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', waitForCamera)
  }
}
