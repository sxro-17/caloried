import { lazy, Suspense, useEffect, useState } from 'react'
import './App.css'
import Logo from './Logo'
import cookieSrc from './assets/cookie-bite.svg'
import { AuthProvider } from './auth/AuthProvider'
import { UserDataProvider } from './UserDataProvider'
import { FoodEntriesProvider } from './FoodEntriesProvider'
import { GuestDataImportProvider } from './GuestDataImportProvider'
import { FoundingTermsPage, PrivacyPage, TermsPage } from './LegalPages'
import { legalRoutes } from './legalRoutes'

const Dashboard = lazy(() => import('./Dashboard'))
const FoodLog = lazy(() => import('./FoodLog'))
const History = lazy(() => import('./History'))
const Profile = lazy(() => import('./Profile'))
const Settings = lazy(() => import('./Settings'))
const Help = lazy(() => import('./Help'))
const Login = lazy(() => import('./Login'))
const Signup = lazy(() => import('./Signup'))
const ForgotPassword = lazy(() => import('./ForgotPassword'))
const UpdatePassword = lazy(() => import('./UpdatePassword'))
const EmailVerification = lazy(() => import('./EmailVerification'))

const features = [
  { title: 'Track Calories', description: 'Keep track of your daily calorie intake and stay on top of your goals.' },
  { title: 'Track Macros', description: 'Monitor your protein, carbohydrates, and fats for a balanced diet.' },
  { title: 'Meal History', description: 'Review your meals and understand your eating habits over time.' },
  { title: 'Daily Goals', description: 'Set personalized goals and make every day a step toward a healthier you.' },
]

function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  useEffect(() => {
    const shell = document.querySelector<HTMLElement>('.site-shell')
    if (!shell) return

    shell.classList.add('motion-ready')
    shell.querySelectorAll<HTMLElement>('.eyebrow, h1, h2, .hero-description, .about-copy > p:not(.eyebrow), .button').forEach((element) => element.classList.add('reveal'))
    const animatedElements = shell.querySelectorAll<HTMLElement>('.reveal')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion || !('IntersectionObserver' in window)) {
      animatedElements.forEach((element) => element.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        currentObserver.unobserve(entry.target)
      })
    }, { threshold: 0.12 })

    animatedElements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!mobileMenuOpen) return
    function closeOnEscape(event: KeyboardEvent) { if (event.key === 'Escape') setMobileMenuOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [mobileMenuOpen])
  function closeMobileMenu() { setMobileMenuOpen(false) }

  return (
    <div className="site-shell">
      <header className="site-header">
        <Logo className="header-logo" href="/" aria-label="Calorie’d home" />
        <nav className={`main-nav ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <button className="mobile-menu-toggle" type="button" aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={mobileMenuOpen} aria-controls="landing-navigation" onClick={() => setMobileMenuOpen((open) => !open)}><span /><span /><span /></button>
          <div className="landing-navigation-links" id="landing-navigation">
          <a onClick={closeMobileMenu} className="active" href="#home">Home</a>
          <a onClick={closeMobileMenu} href="#features">Features</a>
          <a onClick={closeMobileMenu} href="#about">About</a>
          <a onClick={closeMobileMenu} className="auth-nav-link" href="/login">Log in</a>
          <a onClick={closeMobileMenu} className="auth-nav-link" href="/signup">Sign up</a>
          <a onClick={closeMobileMenu} className="nav-cta" href="/dashboard">Get Started</a>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-copy">
            <p className="eyebrow reveal">A simpler way to eat well</p>
            <h1 className="reveal">make every bite <em>calculated.</em></h1>
            <p className="hero-description">Calorie’d makes manual food tracking feel clear, calm, and completely yours. Enter the nutrition for your serving, and we’ll calculate your totals.</p>
            <a className="button button-dark" href="/dashboard">Get Started</a>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-circle" />
            <div className="stats-card stats-card-back" />
            <div className="stats-card stats-card-front">
              <span className="card-label">today’s intake</span>
              <strong>1,842</strong>
              <span className="card-unit">calories</span>
              <div className="card-progress"><span /></div>
              <div className="card-macros"><span>protein <b>92g</b></span><span>carbs <b>211g</b></span></div>
            </div>
            <img className="cookie cookie-hero-large" src={cookieSrc} alt="" />
            <img className="cookie cookie-hero-small" src={cookieSrc} alt="" />
          </div>
        </section>

        <section className="features-section" id="features">
          <img className="cookie cookie-features-left" src={cookieSrc} alt="" aria-hidden="true" />
          <img className="cookie cookie-features-right" src={cookieSrc} alt="" aria-hidden="true" />
          <div className="section-heading">
            <p className="eyebrow reveal">Everything in one place</p>
            <h2 className="reveal">Small choices.<br /><em>Big difference.</em></h2>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature-card reveal" key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-art" aria-hidden="true">
            <img className="cookie cookie-about-main" src={cookieSrc} alt="" />
            <img className="cookie cookie-about-small" src={cookieSrc} alt="" />
            <span>eat<br /><em>well.</em></span>
          </div>
          <div className="about-copy">
            <p className="eyebrow">About Calorie’d</p>
            <h2 className="reveal">A little more mindful.<br /><em>A lot more you.</em></h2>
            <p>Calorie’d is a simple calorie-tracking tool designed to help you understand your food, reach your goals, and build healthier habits one meal at a time.</p>
            <a className="text-link" href="#get-started">Learn more about us <span aria-hidden="true">↗</span></a>
          </div>
        </section>

        <section className="cta-section" id="get-started">
          <img className="cookie cookie-cta-left" src={cookieSrc} alt="" aria-hidden="true" />
          <img className="cookie cookie-cta-right" src={cookieSrc} alt="" aria-hidden="true" />
          <p className="eyebrow reveal">Ready when you are</p>
          <h2 className="reveal">Start making<br /><em>every bite count.</em></h2>
          <a className="button button-light" href="/dashboard">Get Started</a>
        </section>
      </main>

      <footer className="site-footer-shell">
        <div className="site-footer">
        <div className="site-footer-brand"><Logo className="header-logo" size="footer" href="/" aria-label="Calorie’d home" /><p>Make every bite calculated.</p></div>
        <nav className="site-footer-legal" aria-label="Legal links"><a href={legalRoutes.privacy}>Privacy</a><span aria-hidden="true">•</span><a href={legalRoutes.terms}>Terms</a><span aria-hidden="true">•</span><a href={legalRoutes.founding}>Founding 100</a></nav>
        <div className="site-footer-bottom"><span>© 2026 Calorie’d</span></div>
        </div>
      </footer>
    </div>
  )
}

function AppRoutes() {
  const [pathname, setPathname] = useState(window.location.pathname)
  useEffect(() => {
    function handlePopState() { setPathname(window.location.pathname) }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])
  useEffect(() => {
    const publicMeta: Record<string, { title: string; description: string }> = {
      '/': { title: 'Calorie’d — Free Calorie & Nutrition Tracker', description: 'Calorie’d is a free, manual calorie and nutrition tracker for logging meals, setting goals, and understanding your daily intake.' },
      '/privacy': { title: 'Privacy Policy — Calorie’d', description: 'Learn how Calorie’d handles guest data, account information, nutrition entries, privacy requests, and service providers.' },
      '/terms': { title: 'Terms of Service — Calorie’d', description: 'Review the terms for using Calorie’d, a free manual calorie and nutrition tracker for adults 18 and above.' },
      '/founding-terms': { title: 'Founding 100 Terms — Calorie’d', description: 'Review the eligibility, allocation, non-transferability, and lifetime premium terms for Calorie’d Founding 100.' },
    }
    const metadata = publicMeta[pathname]
    const title = metadata?.title ?? 'Calorie’d — Calorie & Nutrition Tracker'
    const description = metadata?.description ?? 'Calorie’d is a free, manual calorie and nutrition tracker.'
    const robots = metadata ? 'index,follow' : 'noindex,nofollow'
    document.title = title
    function setMeta(selector: string, attribute: string, value: string) {
      let element = document.head.querySelector<HTMLMetaElement>(selector)
      if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, selector.includes('property=') ? selector.split('"')[1] : selector.split('"')[1]); document.head.appendChild(element) }
      element.setAttribute('content', value)
    }
    setMeta('meta[name="description"]', 'name', description)
    setMeta('meta[name="robots"]', 'name', robots)
    setMeta('meta[property="og:title"]', 'property', title)
    setMeta('meta[property="og:description"]', 'property', description)
    setMeta('meta[property="og:url"]', 'property', `https://caloried.site${pathname === '/' ? '/' : pathname}`)
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical) }
    canonical.href = `https://caloried.site${pathname === '/' ? '/' : pathname}`
  }, [pathname])
  let route = <LandingPage />
  if (pathname === '/login') route = <Login />
  else if (pathname === '/signup') route = <Signup />
  else if (pathname === '/forgot-password') route = <ForgotPassword />
  else if (pathname === '/update-password') route = <UpdatePassword />
  else if (pathname === '/verify-email') route = <EmailVerification />
  else if (pathname === '/dashboard') route = <Dashboard />
  else if (pathname === '/food-log') route = <FoodLog />
  else if (pathname === '/history') route = <History />
  else if (pathname === '/profile') route = <Profile />
  else if (pathname === '/settings') route = <Settings />
  else if (pathname === '/help') route = <Help />
  else if (pathname === legalRoutes.privacy) route = <PrivacyPage />
  else if (pathname === legalRoutes.terms) route = <TermsPage />
  else if (pathname === legalRoutes.founding) route = <FoundingTermsPage />
  return <Suspense fallback={<main className="route-loading" aria-live="polite">Loading…</main>}>{route}</Suspense>
}

function App() {
  return <AuthProvider><UserDataProvider><FoodEntriesProvider><GuestDataImportProvider><AppRoutes /></GuestDataImportProvider></FoodEntriesProvider></UserDataProvider></AuthProvider>
}

export default App
