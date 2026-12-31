export function eitherSignal(...signals: readonly AbortSignal[]): AbortSignal {
  const either = new AbortController()
  for (const signal of signals) {
    const stop = () => either.abort(signal.reason)
    if (signal.aborted) stop()
    else signal.addEventListener('abort', stop, { signal: either.signal })
  }
  return either.signal
}
