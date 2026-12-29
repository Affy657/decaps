const { dataset: textFiles } = document.currentScript

function readKept(name) {
  try {
    return localStorage.getItem(name)
  } catch {
    return null
  }
}

function showTheme(theme) {
  if (theme === null) return
  document.documentElement.dataset.theme = theme
  if (theme !== 'light' && theme !== 'dark') return
  for (const bar of document.querySelectorAll('meta[data-bar]')) {
    bar.media = bar.dataset.bar === theme ? 'all' : 'not all'
  }
}

function askForTexts(preferences) {
  const spoken = preferences.map((preference) => preference.toLowerCase().split('-')[0])
  const file = textFiles[spoken.find((language) => language in textFiles) ?? 'en']
  if (file === undefined) return
  const link = document.createElement('link')
  link.rel = 'modulepreload'
  link.crossOrigin = ''
  link.href = file
  document.head.append(link)
}

showTheme(readKept('theme'))
askForTexts([readKept('language') ?? '', ...navigator.languages])
// oxlint-disable-next-line unicorn/prefer-top-level-await
fetch('/api/health/ready').catch(() => undefined)
