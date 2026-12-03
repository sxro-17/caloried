import type { AnchorHTMLAttributes } from 'react'
import './Logo.css'

type LogoProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
  size?: 'site' | 'footer' | 'dashboard' | 'auth'
}

function Logo({ size = 'site', className = '', ...props }: LogoProps) {
  return (
    <a {...props} className={`brand-logo brand-logo--${size} ${className}`.trim()} aria-label={props['aria-label'] ?? 'Calorie’d home'}>
      <span className="brand-logo__wordmark" aria-hidden="true">Calorie<span className="brand-logo__accent">’</span>d</span>
      <span className="sr-only">Calorie’d</span>
    </a>
  )
}

export default Logo
