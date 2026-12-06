import type { MouseEvent } from 'react'
import { getLegalHref, navigateWithoutReload } from './legalRoutes'

type LegalIconName = 'privacy' | 'terms' | 'founding'

function LegalIcon({ name }: { name: LegalIconName }) {
  if (name === 'privacy') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5c0 4.6 2.9 8.3 7 10 4.1-1.7 7-5.4 7-10V6l-7-3Z" /><path d="m8.5 12 2.2 2.2 4.8-4.8" /></svg>
  if (name === 'terms') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l3 3v15H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v4h4M8 11h8M8 15h6" /></svg>
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7L12 3Z" /><path d="M5 20h14" /></svg>
}
const legalRows = [
  { href: '/privacy', icon: 'privacy' as const, title: 'Privacy Policy', description: 'How Calorie’d handles your information and privacy rights.' },
  { href: '/terms', icon: 'terms' as const, title: 'Terms of Service', description: 'The terms that apply when you use Calorie’d.' },
  { href: '/founding-terms', icon: 'founding' as const, title: 'Founding 100 Terms', description: 'Membership eligibility, allocation, and lifetime benefits.' },
]

export default function LegalNavigation() {
  function navigate(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigateWithoutReload(href)
  }
  return <nav className="legal-nav-rows" aria-label="Legal information">{legalRows.map((row) => { const href = getLegalHref(row.href); return <a className="legal-nav-row" href={href} key={row.href} onClick={(event) => navigate(event, href)}><span className="legal-nav-icon"><LegalIcon name={row.icon} /></span><span className="legal-nav-copy"><strong>{row.title}</strong><span>{row.description}</span></span><svg className="legal-nav-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></a> })}</nav>
}
