import type { ReactNode } from 'react'
import Logo from '../Logo'
import FoundingAvailability from '../FoundingAvailability'
import { legalRoutes } from '../legalRoutes'

function AuthLayout({ title, eyebrow, description, legalLinks = false, children }: { title: string; eyebrow: string; description: string; legalLinks?: boolean; children: ReactNode }) {
  return (
    <main className="auth-page">
      <Logo className="auth-logo" size="auth" href="/" aria-label="Back to Calorie’d home" />
      <section className={`auth-card ${title === 'Create an account' ? 'auth-card-signup' : ''}`} aria-labelledby="auth-title">
        <p className="auth-eyebrow">{eyebrow}</p>
        <h1 id="auth-title">{title}</h1>
        <p className="auth-description">{description}</p>
        {title === 'Create an account' && <FoundingAvailability />}
        {children}
      </section>
      {legalLinks && <nav className="auth-legal-links" aria-label="Legal links"><a href={legalRoutes.privacy}>Privacy Policy</a><span aria-hidden="true">·</span><a href={legalRoutes.terms}>Terms of Service</a></nav>}
      <p className="auth-note">Guest data stays in this browser. Account data is stored with your Calorie’d account and can be accessed when you sign in.</p>
    </main>
  )
}

export default AuthLayout
