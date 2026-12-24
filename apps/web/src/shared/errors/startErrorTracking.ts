type Report = (error: unknown) => void

async function loadReport(dsn: string, version: string): Promise<Report | undefined> {
  try {
    const { trackErrors } = await import('./errorTracking')
    return trackErrors(dsn, version)
  } catch {
    return undefined
  }
}

export function startErrorTracking(dsn: string | undefined, version: string) {
  const loading = dsn ? loadReport(dsn, version) : undefined
  return async (error: unknown) => {
    const report = await loading
    report?.(error)
  }
}
