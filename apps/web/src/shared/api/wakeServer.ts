import { onlineManager } from '@tanstack/react-query'

const HEALTH_PATH = '/api/health/ready'

const isAnswering = (): Promise<boolean> =>
  fetch(new Request(new URL(HEALTH_PATH, window.location.origin))).then(
    () => true,
    () => false,
  )

export function wakeServer(): void {
  void isAnswering()
}

export async function findNetwork(): Promise<void> {
  if (!onlineManager.isOnline() && (await isAnswering())) onlineManager.setOnline(true)
}
