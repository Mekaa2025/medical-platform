try {
  if (localStorage.getItem('medsupply-theme') === 'dark') {
    document.documentElement.classList.add('dark')
  }
} catch {
  // Storage can be unavailable in privacy-restricted browser contexts.
}
