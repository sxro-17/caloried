import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import './Dashboard.css'
import Logo from './Logo'
import { getInitials } from './profileData'
import { useUserData } from './UserDataContext'
import { useAuth } from './auth/useAuth'

type IconName = 'dashboard' | 'food' | 'history' | 'settings' | 'help'

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    dashboard: <><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" /></>,
    food: <><path d="M5 4v16M8 4v6M11 4v6M8 10v10M16 4c2 2 2 5 0 7l-1 1v8" /></>,
    history: <><path d="M4 10a7 7 0 1 0 2-5" /><path d="M4 4v6h6M11 7v4l3 2" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.5-2.3 1a8 8 0 0 0-1.7-1L15 3h-4l-.4 3a8 8 0 0 0-1.7 1l-2.3-1-2 3.5L6.6 11a7 7 0 0 0 0 2l-2 1.5 2 3.5 2.3-1a8 8 0 0 0 1.7 1l.4 3h4l.4-3a8 8 0 0 0 1.7-1l2.3 1 2-3.5-2-1.5c.1-.3.1-.7.1-1Z" /></>,
    help: <><circle cx="12" cy="12" r="8" /><path d="M9.5 9a2.5 2.5 0 1 1 4.3 1.8c-1 .8-1.8 1.2-1.8 2.7M12 16.5v.1" /></>,
  }

  return <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>
}

function AccountIcon({ name }: { name: 'user' | 'logout' | 'globe' | 'login' | 'user-plus' }) {
  return name === 'user'
    ? <svg className="account-menu-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3" /><path d="M5.5 19c.7-3.2 3-5 6.5-5s5.8 1.8 6.5 5" /></svg>
    : name === 'logout' || name === 'login'
      ? <svg className="account-menu-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19H10M14 8l4 4-4 4M9 12h9" /></svg>
      : name === 'globe'
        ? <svg className="account-menu-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
        : <svg className="account-menu-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.6-3.2 2.6-5 5.5-5s4.9 1.8 5.5 5M19 8v6M16 11h6" /></svg>
}

function DashboardSidebar({ active }: { active: 'dashboard' | 'food' | 'history' | 'settings' | 'help' | 'profile' }) {
  const { profile, loading: userDataLoading } = useUserData()
  const { user, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const accountMenuRef = useRef<HTMLDivElement>(null)
  const menuItemRefs = useRef<Array<HTMLAnchorElement | HTMLButtonElement | null>>([])
  const profileName = user ? profile?.displayName.trim() || (userDataLoading ? 'Loading…' : 'User') : profile?.displayName.trim() || 'Guest'
  useEffect(() => {
    if (!menuOpen && !accountOpen) return
    function closeOnEscape(event: KeyboardEvent) { if (event.key === 'Escape') { setMenuOpen(false); setAccountOpen(false) } }
    function closeOnOutsideClick(event: MouseEvent) { if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) setAccountOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('mousedown', closeOnOutsideClick)
    return () => { document.removeEventListener('keydown', closeOnEscape); document.removeEventListener('mousedown', closeOnOutsideClick) }
  }, [menuOpen, accountOpen])
  useEffect(() => { menuItemRefs.current = [] }, [user])
  function focusMenuItem(index: number) {
    const items = menuItemRefs.current.filter(Boolean) as Array<HTMLAnchorElement | HTMLButtonElement>
    if (items.length === 0) return
    items[(index + items.length) % items.length]?.focus()
  }
  function handleAccountKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setAccountOpen((open) => !open); return }
    if (event.key === 'ArrowDown') { event.preventDefault(); setAccountOpen(true); window.setTimeout(() => focusMenuItem(0), 0) }
  }
  function handleMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const items = menuItemRefs.current.filter(Boolean) as Array<HTMLAnchorElement | HTMLButtonElement>
    const currentIndex = items.indexOf(document.activeElement as HTMLAnchorElement | HTMLButtonElement)
    if (event.key === 'ArrowDown') { event.preventDefault(); focusMenuItem(currentIndex + 1) }
    else if (event.key === 'ArrowUp') { event.preventDefault(); focusMenuItem(currentIndex - 1) }
    else if (event.key === 'Home') { event.preventDefault(); focusMenuItem(0) }
    else if (event.key === 'End') { event.preventDefault(); focusMenuItem(items.length - 1) }
    else if (event.key === 'Escape') { event.preventDefault(); setAccountOpen(false); accountMenuRef.current?.querySelector<HTMLButtonElement>('.account-card-button')?.focus() }
  }
  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)
    setLogoutError('')
    try {
      const result = await signOut()
      if (result.error) setLogoutError(result.error)
      else window.location.assign('/')
    } catch { setLogoutError('We could not sign you out. Please check your connection and try again.') }
    finally { setLoggingOut(false) }
  }
  return (
    <aside className={`dashboard-sidebar ${menuOpen ? 'menu-open' : ''}`}>
      <Logo className="dashboard-logo" size="dashboard" href="/dashboard" aria-label="Back to Calorie’d home" />
      <button className="dashboard-mobile-menu-button" type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="dashboard-navigation" onClick={() => { setMenuOpen((open) => !open); setAccountOpen(false) }}><span /><span /><span /></button>
      <nav className="dashboard-nav" id="dashboard-navigation" aria-label="Dashboard navigation">
        <a className={`dashboard-nav-item ${active === 'dashboard' ? 'active' : ''}`} href="/dashboard"><Icon name="dashboard" />Dashboard</a>
        <a className={`dashboard-nav-item ${active === 'food' ? 'active' : ''}`} href="/food-log"><Icon name="food" />Food Log</a>
        <a className={`dashboard-nav-item ${active === 'history' ? 'active' : ''}`} href="/history"><Icon name="history" />History</a>
        <a className={`dashboard-nav-item ${active === 'settings' ? 'active' : ''}`} href="/settings"><Icon name="settings" />Settings</a>
        <a className={`dashboard-nav-item ${active === 'help' ? 'active' : ''}`} href="/help"><Icon name="help" />Help</a>
      </nav>
      <div className={`account-menu ${accountOpen ? 'is-open' : ''}`} ref={accountMenuRef}>
        <button className={`account-card-button ${active === 'profile' ? 'active' : ''}`} type="button" aria-label="Open account menu" aria-expanded={accountOpen} aria-haspopup="menu" onClick={() => setAccountOpen((open) => !open)} onKeyDown={handleAccountKeyDown}>
          <span className="profile-avatar">{getInitials(profileName)}</span>
          <span className="account-card-copy"><strong>{profileName}</strong><span>{user ? 'Personal account' : 'Guest mode'}</span></span>
          <svg className="account-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 9 5 5 5-5" /></svg>
        </button>
        {accountOpen && <div className={`account-dropdown ${user ? '' : 'guest-account-dropdown is-visible'}`} role="menu" aria-label="Account actions" onKeyDown={handleMenuKeyDown}>
          <a className={`account-dropdown-item ${active === 'profile' ? 'active' : ''}`} role="menuitem" href="/profile" ref={(element) => { menuItemRefs.current[0] = element }} onClick={() => setMenuOpen(false)}><AccountIcon name="user" />My Profile</a>
          {user ? <button className="account-dropdown-item account-dropdown-logout" role="menuitem" type="button" ref={(element) => { menuItemRefs.current[1] = element }} onClick={() => { setMenuOpen(false); void handleLogout() }} disabled={loggingOut}><AccountIcon name="logout" />{loggingOut ? 'Logging out…' : 'Log out'}</button> : <><a className="account-dropdown-item" role="menuitem" href="/" ref={(element) => { menuItemRefs.current[1] = element }} onClick={() => setMenuOpen(false)}><AccountIcon name="globe" />Back to website</a><div className="account-dropdown-divider" role="separator" /><a className="account-dropdown-item" role="menuitem" href="/login" ref={(element) => { menuItemRefs.current[2] = element }} onClick={() => setMenuOpen(false)}><AccountIcon name="login" />Log in</a><a className="account-dropdown-item account-dropdown-create" role="menuitem" href="/signup" ref={(element) => { menuItemRefs.current[3] = element }} onClick={() => setMenuOpen(false)}><AccountIcon name="user-plus" />Create an account</a></>}
        </div>}
      </div>
      {user && logoutError && <p className="sidebar-logout-error" role="alert">{logoutError}</p>}
    </aside>
  )
}

export default DashboardSidebar
