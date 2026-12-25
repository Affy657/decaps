try {
  const theme = localStorage.getItem('theme')
  if (theme !== null) document.documentElement.dataset.theme = theme
} catch {
  delete document.documentElement.dataset.theme
}
