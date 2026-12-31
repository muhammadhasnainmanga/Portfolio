const trackerEndpoint = window.location.hostname === 'hasnainmanga.dev'
  ? 'https://tracker-h4dchebycjdhguf7.eastasia-01.azurewebsites.net/api/events'
  : null

type PortfolioEvent =
  | { type: 'page_view'; page: 'Home' }
  | { type: 'contact_click'; profile: 'Resume' | 'Email' | 'LinkedIn' }
  | { type: 'project_click'; resourceId: 'pastpaper' | 'barber' | 'safekitchen' }

function track(event: PortfolioEvent) {
  if (!trackerEndpoint) return
  fetch(trackerEndpoint, {
    method: 'POST', mode: 'cors', keepalive: true,
    headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(event),
  }).catch(() => {})
}

export function installPortfolioTracking() {
  if (!trackerEndpoint) return () => {}
  track({ type: 'page_view', page: 'Home' })
  const onClick = (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return
    const projectId = event.target.closest('[data-tracker-project]')?.getAttribute('data-tracker-project')
    if (projectId === 'pastpaper' || projectId === 'barber' || projectId === 'safekitchen') {
      track({ type: 'project_click', resourceId: projectId })
      return
    }
    const link = event.target.closest('a[href]')
    if (!(link instanceof HTMLAnchorElement)) return
    if (link.pathname === '/resume.pdf') track({ type: 'contact_click', profile: 'Resume' })
    else if (link.protocol === 'mailto:') track({ type: 'contact_click', profile: 'Email' })
    else if (link.hostname === 'linkedin.com' || link.hostname.endsWith('.linkedin.com')) track({ type: 'contact_click', profile: 'LinkedIn' })
  }
  document.addEventListener('click', onClick, { capture: true, passive: true })
  return () => document.removeEventListener('click', onClick, true)
}
