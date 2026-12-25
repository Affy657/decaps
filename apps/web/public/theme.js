try {
  const theme = localStorage.getItem('theme')
  if (theme !== null) document.documentElement.dataset.theme = theme
  if (theme === 'light' || theme === 'dark') {
    for (const bar of document.querySelectorAll('meta[data-bar]')) {
      bar.media = bar.dataset.bar === theme ? 'all' : 'not all'
    }
  }
} catch {
  delete document.documentElement.dataset.theme
}
