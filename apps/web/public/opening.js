const { dataset: textFiles } = document.currentScript
const LAST_RELOAD = 'last-reload'
const BETWEEN_RELOADS_MS = 10 * 1000
const BEFORE_RELOAD_MS = 1000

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

function findLanguage() {
  const preferences = [readKept('language'), ...navigator.languages, 'en'].filter(Boolean)
  const spoken = preferences.map((preference) => preference.toLowerCase().split('-')[0])
  return spoken.find((language) => language === 'fr' || language === 'en')
}

function askForTexts(file) {
  if (file === undefined) return
  const link = document.createElement('link')
  link.rel = 'modulepreload'
  link.crossOrigin = ''
  link.href = file
  document.head.append(link)
}

function wakeServer() {
  fetch('/api/health/ready').catch(() => undefined)
}

function reloadOnce({ target }) {
  if (target.tagName !== 'SCRIPT') return
  try {
    if (Date.now() - Number(sessionStorage.getItem(LAST_RELOAD)) < BETWEEN_RELOADS_MS) return
    sessionStorage.setItem(LAST_RELOAD, Date.now())
  } catch {
    return
  }
  setTimeout(() => location.reload(), BEFORE_RELOAD_MS)
}

if (CSS.supports('width', '1lh') && CSS.supports('color', 'color-mix(in srgb, #fff, #000)')) {
  showTheme(readKept('theme'))
  if (readKept('bottom-bar') === 'brown') document.documentElement.dataset.bottomBar = 'brown'
  askForTexts(textFiles[findLanguage()])
  wakeServer()
  addEventListener('error', reloadOnce, true)
} else {
  location.replace(`/old-phone.html#${findLanguage()}`)
}
