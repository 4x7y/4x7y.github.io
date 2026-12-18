/* Render Markdown mermaid fences with the locally bundled Mermaid library. */
(() => {
  const selector = 'pre > code.language-mermaid'
  if (!document.querySelector(selector)) return

  const libraryURL = new URL('vendor/mermaid/mermaid.min.js', document.currentScript.src)
  let library
  let nextId = 0

  function loadMermaid() {
    if (!library) library = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = libraryURL.href
      script.onload = () => {
        try {
          const styles = getComputedStyle(document.documentElement)
          const color = name => styles.getPropertyValue(`--color-${name}`).trim()
          window.mermaid.initialize({
            startOnLoad: false,
            securityLevel: 'strict',
            suppressErrorRendering: true,
            theme: 'base',
            fontFamily: getComputedStyle(document.body).fontFamily,
            fontSize: 14,
            output: { cssVariables: false },
            themeVariables: {
              fontSize: '14px',
              background: color('paper'),
              primaryColor: color('tint'),
              primaryTextColor: color('ink'),
              primaryBorderColor: color('accent'),
              lineColor: color('muted'),
              secondaryColor: color('surface'),
              tertiaryColor: color('paper'),
            },
          })
          resolve(window.mermaid)
        } catch (error) { reject(error) }
      }
      script.onerror = () => reject(new Error('Could not load the diagram renderer'))
      document.head.append(script)
    })
    return library
  }

  async function render(code) {
    const pre = code.parentElement
    if (pre.dataset.diagramState || pre.closest('details:not([open])')) return
    pre.dataset.diagramState = 'pending'
    try {
      await document.fonts.ready
      const mermaid = await loadMermaid()
      const { svg, bindFunctions } = await mermaid.render(`notes-diagram-${++nextId}`, code.textContent)
      const diagram = document.createElement('div')
      diagram.className = 'diagram'
      diagram.innerHTML = svg
      // Allow modest shrinking to fit the column, then scroll to keep labels readable.
      const drawing = diagram.querySelector('svg')
      drawing.style.minWidth = `${drawing.viewBox.baseVal.width * 0.85}px`
      pre.replaceWith(diagram)
      bindFunctions?.(diagram)
    } catch (error) {
      pre.dataset.diagramState = 'error'
      const message = document.createElement('p')
      message.className = 'diagram-error'
      message.textContent = 'This diagram could not be rendered. Its source is shown below.'
      pre.before(message)
      console.error('Diagram rendering failed:', error)
    }
  }

  function renderVisible() {
    document.querySelectorAll(selector).forEach(render)
  }

  // Paper notes start collapsed on folder and topic pages.
  document.addEventListener('toggle', event => {
    if (event.target.matches('details[open]')) renderVisible()
  }, true)
  renderVisible()
})()
