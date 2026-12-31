const trackerEndpoint = window.location.hostname === 'hasnainmanga.dev'
  ? 'https://tracker-h4dchebycjdhguf7.eastasia-01.azurewebsites.net/api/events'
  : null

const visitorKey = 'portfolio:tracker-visitor-v1'
const sessionKey = 'portfolio:tracker-session-v1'
const sessionTimeout = 30 * 60 * 1000
let cachedVisitorId = ''
let cachedSession = { id: '', lastSeen: 0 }

type ProjectId = 'pastpaper' | 'barber' | 'safekitchen'
type SectionId = 'projects' | 'skills' | 'about' | 'achievements' | 'education' | 'interests' | 'contact'
type TrackingEvent =
  | { type: 'page_view'; page: 'Home' }
  | { type: 'contact_click'; profile: 'Resume' | 'Email' | 'LinkedIn' }
  | { type: 'profile_click'; profile: 'GitHub' | 'LeetCode' | 'Codeforces' | 'HackerRank' }
  | { type: 'project_click' | 'project_expand' | 'project_live_click' | 'project_repo_click' | 'project_explore_click' | 'project_select'; resourceId: ProjectId }
  | { type: 'section_open' | 'section_view'; resourceId: SectionId }
  | { type: 'view_switch'; resourceId: '3d' | 'portfolio' }
  | { type: 'certificate_open'; resourceId: string }
  | { type: 'load_failure'; resourceType: 'site'; resourceId: string }

function newId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID()
  const bytes = window.crypto?.getRandomValues?.(new Uint8Array(16)) ?? Uint8Array.from({ length: 16 }, () => Math.floor(Math.random() * 256))
  const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function deviceType() {
  const ua = navigator.userAgent || ''
  if (/ipad|tablet|playbook|silk/i.test(ua)) return 'tablet'
  const mobileHint = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile
  if (mobileHint || /iphone|ipod|android.*mobile|windows phone/i.test(ua)) return 'mobile'
  return ua ? 'desktop' : 'unknown'
}

function context() {
  const now = Date.now()
  let visitorId = cachedVisitorId
  let session = cachedSession
  try {
    visitorId = localStorage.getItem(visitorKey) || visitorId || newId()
    localStorage.setItem(visitorKey, visitorId)
    const stored = JSON.parse(localStorage.getItem(sessionKey) || 'null')
    if (stored?.id && Number.isFinite(stored.lastSeen) && now - stored.lastSeen < sessionTimeout) session = stored
    else session = { id: newId(), lastSeen: now }
    session.lastSeen = now
    localStorage.setItem(sessionKey, JSON.stringify(session))
  } catch {
    if (!visitorId) visitorId = newId()
    if (!session.id || now - session.lastSeen >= sessionTimeout) session = { id: newId(), lastSeen: now }
    session.lastSeen = now
  }
  cachedVisitorId = visitorId
  cachedSession = session
  return { visitorId, sessionId: session.id, deviceType: deviceType() }
}

export function trackPortfolioEvent(event: TrackingEvent) {
  if (!trackerEndpoint) return
  fetch(trackerEndpoint, {
    method: 'POST', mode: 'cors', keepalive: true,
    headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...event, ...context() }),
  }).catch(() => {})
}

export function installPortfolioTracking() {
  if (!trackerEndpoint) return () => {}
  trackPortfolioEvent({ type: 'page_view', page: 'Home' })
  const onClick = (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return
    const action = event.target.closest<HTMLElement>('[data-tracker-action]')
    if (action) {
      const resourceId = action.dataset.trackerProject || action.dataset.trackerItem || ''
      const type = action.dataset.trackerAction
      if (type === 'project_expand' || type === 'project_live_click' || type === 'project_repo_click' || type === 'project_explore_click' || type === 'project_select') {
        if (type === 'project_expand' && action.getAttribute('aria-expanded') === 'true') return
        if (resourceId === 'pastpaper' || resourceId === 'barber' || resourceId === 'safekitchen') trackPortfolioEvent({ type, resourceId })
      } else if (type === 'section_open' && ['projects', 'skills', 'about', 'achievements', 'education', 'interests'].includes(resourceId)) {
        trackPortfolioEvent({ type, resourceId: resourceId as SectionId })
      } else if (type === 'certificate_open' && /^[a-z0-9_-]{1,80}$/i.test(resourceId)) {
        trackPortfolioEvent({ type, resourceId })
      }
      return
    }
    const projectId = event.target.closest('[data-tracker-project]')?.getAttribute('data-tracker-project')
    if (projectId === 'pastpaper' || projectId === 'barber' || projectId === 'safekitchen') {
      trackPortfolioEvent({ type: 'project_click', resourceId: projectId })
      return
    }
    const link = event.target.closest('a[href]')
    if (!(link instanceof HTMLAnchorElement)) return
    if (link.pathname === '/resume.pdf') trackPortfolioEvent({ type: 'contact_click', profile: 'Resume' })
    else if (link.protocol === 'mailto:') trackPortfolioEvent({ type: 'contact_click', profile: 'Email' })
    else if (link.hostname === 'linkedin.com' || link.hostname.endsWith('.linkedin.com')) trackPortfolioEvent({ type: 'contact_click', profile: 'LinkedIn' })
    else if (link.hostname === 'github.com' || link.hostname.endsWith('.github.com')) trackPortfolioEvent({ type: 'profile_click', profile: 'GitHub' })
    else if (link.hostname === 'leetcode.com' || link.hostname.endsWith('.leetcode.com')) trackPortfolioEvent({ type: 'profile_click', profile: 'LeetCode' })
    else if (link.hostname === 'codeforces.com' || link.hostname.endsWith('.codeforces.com')) trackPortfolioEvent({ type: 'profile_click', profile: 'Codeforces' })
    else if (link.hostname === 'hackerrank.com' || link.hostname.endsWith('.hackerrank.com')) trackPortfolioEvent({ type: 'profile_click', profile: 'HackerRank' })
  }
  const onResourceError = (event: Event) => {
    const target = event.target
    if (!(target instanceof HTMLImageElement) || !target.src) return
    try {
      if (new URL(target.src).origin === window.location.origin) {
        trackPortfolioEvent({ type: 'load_failure', resourceType: 'site', resourceId: 'image_load' })
      }
    } catch { /* Ignore malformed image URLs. */ }
  }
  document.addEventListener('click', onClick, { capture: true, passive: true })
  window.addEventListener('error', onResourceError, true)
  return () => {
    document.removeEventListener('click', onClick, true)
    window.removeEventListener('error', onResourceError, true)
  }
}
