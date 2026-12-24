export function wakeServer(): void {
  fetch(new Request(new URL('/api/health/ready', window.location.origin))).catch(() => undefined)
}
