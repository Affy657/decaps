const MINUTE = 60

export function waitIn(seconds: number): string {
  const allMinutes = Math.ceil(seconds / MINUTE)
  const hours = Math.floor(allMinutes / MINUTE)
  const minutes = allMinutes % MINUTE
  return hours === 0 ? `${minutes} min` : `${hours} h ${String(minutes).padStart(2, '0')} min`
}
