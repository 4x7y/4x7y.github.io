// The links and disclosure controls also work without JavaScript.
(() => {
  const panel = document.querySelector('.outline > details')
  const list = panel.querySelector('ul')
  const links = [...list.querySelectorAll('a')]
  const headings = links.map(link => document.getElementById(link.getAttribute('href').slice(1)))
  const narrow = matchMedia('(width < 62rem)')
  let current

  function reveal() {
    if (!panel.open || !current) return
    for (let branch = current.closest('details'); branch !== panel; branch = branch.parentElement.closest('details')) {
      branch.open = true
    }
    // Scroll just the tree, without moving the reading position.
    const row = current.getBoundingClientRect()
    const box = list.getBoundingClientRect()
    if (row.top < box.top) list.scrollTop += row.top - box.top
    else if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom
  }

  function update() {
    const threshold = parseFloat(getComputedStyle(headings[0]).scrollMarginTop) + 8
    let index = headings.findLastIndex(heading => heading.getBoundingClientRect().top <= threshold)
    if (window.scrollY > 0 && window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
      // Short final sections cannot scroll all the way to the top.
      const target = headings.indexOf(document.querySelector(':target'))
      index = target > index ? target : headings.length - 1
    }
    const link = links[Math.max(0, index)]
    if (link === current) return
    current?.removeAttribute('aria-current')
    current = link
    current.setAttribute('aria-current', 'location')
    reveal()
  }

  function resize() {
    panel.open = !narrow.matches
    update()
  }
  narrow.addEventListener('change', resize)
  panel.addEventListener('toggle', reveal)
  list.addEventListener('click', event => {
    if (event.target.closest('a') && narrow.matches) panel.open = false
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && narrow.matches && panel.open) {
      panel.open = false
      panel.querySelector('summary').focus()
    }
  })
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('hashchange', update)
  new ResizeObserver(update).observe(document.querySelector('.post'))
  resize()
})()
