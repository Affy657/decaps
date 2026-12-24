export function readKept(name: string): string | null {
  try {
    return localStorage.getItem(name)
  } catch {
    return null
  }
}

export function keep(name: string, value: string): void {
  try {
    localStorage.setItem(name, value)
  } catch {
    return
  }
}

export function forget(name: string): void {
  try {
    localStorage.removeItem(name)
  } catch {
    return
  }
}
