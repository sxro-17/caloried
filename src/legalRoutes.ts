export const legalRoutes = {
  privacy: '/privacy',
  terms: '/terms',
  founding: '/founding-terms',
} as const

export const publicLegalPaths = Object.values(legalRoutes)

export const applicationPaths = ['/dashboard', '/food-log', '/history', '/profile', '/settings', '/help'] as const
export type ApplicationPath = typeof applicationPaths[number]
const authReturnPaths = ['/login', '/signup'] as const

export function isApplicationPath(value: string | null): value is ApplicationPath {
  return Boolean(value && applicationPaths.includes(value as ApplicationPath))
}

export function getLegalHref(path: string, originPath = typeof window === 'undefined' ? '/' : window.location.pathname) {
  return isApplicationPath(originPath) || authReturnPaths.includes(originPath as typeof authReturnPaths[number]) ? `${path}?from=${encodeURIComponent(originPath)}` : path
}

export function getLegalReturnPath(search: string, authenticated: boolean) {
  const originPath = new URLSearchParams(search).get('from')
  if (isApplicationPath(originPath)) return originPath
  if (originPath && authReturnPaths.includes(originPath as typeof authReturnPaths[number])) return originPath
  return authenticated ? '/dashboard' : '/'
}

export function navigateWithoutReload(href: string) {
  window.history.pushState({}, '', href)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
