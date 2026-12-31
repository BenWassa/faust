// WAI-ARIA tabs behaviour with automatic activation: one tab stop, arrow keys,
// Home and End move between tabs, and focus follows the selected tab.
export function initTabs(
  tablist: Element | null,
  onSelect: (tab: HTMLElement) => void
): ((tab: HTMLElement, moveFocus?: boolean) => void) | null {
  const tabs = Array.from(tablist?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])
  if (!tablist || !tabs.length) return null

  function select(tab: HTMLElement, moveFocus = false) {
    tabs.forEach((other) => {
      const active = other === tab
      other.setAttribute('aria-selected', String(active))
      other.tabIndex = active ? 0 : -1
    })
    const panelId = tab.getAttribute('aria-controls')
    if (panelId) document.getElementById(panelId)?.setAttribute('aria-labelledby', tab.id)
    onSelect(tab)
    if (moveFocus) tab.focus()
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab))
    tab.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const last = tabs.length - 1
      let next: number
      switch (event.key) {
        case 'ArrowDown':
        case 'ArrowRight':
          next = index === last ? 0 : index + 1
          break
        case 'ArrowUp':
        case 'ArrowLeft':
          next = index === 0 ? last : index - 1
          break
        case 'Home':
          next = 0
          break
        case 'End':
          next = last
          break
        default:
          return
      }
      event.preventDefault()
      select(tabs[next], true)
    })
  })

  return select
}
