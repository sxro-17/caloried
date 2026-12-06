import type { AnchorHTMLAttributes, MouseEvent as ReactMouseEvent } from 'react'
import './Logo.css'

type LogoProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
  size?: 'site' | 'footer' | 'dashboard' | 'auth'
}

function Logo({ size = 'site', className = '', ...props }: LogoProps) {
  const { onClick, ...anchorProps } = props
  const appPaths = ['/dashboard', '/food-log', '/history', '/profile', '/settings', '/help']
  const destination = appPaths.includes(window.location.pathname) ? '/dashboard' : '/'
  function handleClick(event: ReactMouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    window.history.pushState({}, '', destination)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
  return (
    <a {...anchorProps} href={destination} onClick={handleClick} className={`brand-logo brand-logo--${size} ${className}`.trim()} aria-label={anchorProps['aria-label'] ?? 'Calorie’d home'}>
      <span className="brand-logo__wordmark" aria-hidden="true">Calorie<span className="brand-logo__accent">’</span>d</span>
      <span className="sr-only">Calorie’d</span>
    </a>
  )
}

export default Logo
