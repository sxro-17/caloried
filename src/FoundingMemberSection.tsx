import { useEffect, useState, type MouseEvent } from 'react'
import { useAuth } from './auth/useAuth'
import { getLegalHref, navigateWithoutReload } from './legalRoutes'
import { loadFoundingMembership, loadFoundingProgramStatus, type FoundingMembership, type FoundingProgramStatus } from './foundingMembership'
import './FoundingMember.css'

function CrownIcon() {
  return <svg className="founding-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m3 6 3 12h12l3-12-6 4-3-5-3 5-6-4Z" /><path d="M5 21h14" /></svg>
}

function ArrowRightIcon() {
  return <svg className="founding-arrow-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
}

function useFoundingStatus(userId: string | undefined) {
  const [membership, setMembership] = useState<FoundingMembership | null>(null)
  const [programStatus, setProgramStatus] = useState<FoundingProgramStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    const load = userId
      ? Promise.all([loadFoundingMembership(), loadFoundingProgramStatus()])
      : Promise.resolve([null, null] as const).then(async () => [null, await loadFoundingProgramStatus()] as const)
    void load.then(([membershipResult, statusResult]) => {
      if (!active) return
      setMembership(membershipResult?.membership?.entitlement_type === 'founding_lifetime' ? membershipResult.membership : null)
      setProgramStatus(statusResult?.status ?? null)
      setLoading(false)
    })
    return () => { active = false }
  }, [userId])

  return { membership, programStatus, loading }
}

function navigateToFoundingProfile(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  navigateWithoutReload('/profile#founding-100')
}

export function FoundingDashboardPromotion() {
  const { user } = useAuth()
  const { membership, programStatus, loading } = useFoundingStatus(user?.id)

  const remainingSlots = programStatus ? Math.max(0, Math.min(100, programStatus.remaining_slots)) : null
  const exhausted = Boolean(programStatus?.enrollment_open && remainingSlots === 0)
  if (loading) return null

  if (membership) return <a className="founding-promo-card founding-promo-card--member" href="/profile#founding-100" onClick={navigateToFoundingProfile}>
    <span className="founding-promo-shimmer" aria-hidden="true" />
    <span className="founding-promo-copy"><span className="founding-promo-label"><CrownIcon />FOUNDING MEMBER</span><strong>You’re part of our story.</strong><span>Lifetime Premium Access.</span></span>
    <span className="founding-promo-cta">Membership details <ArrowRightIcon /></span>
  </a>

  if (!programStatus || exhausted) return null

  return <a className="founding-promo-card" href="/profile#founding-100" onClick={navigateToFoundingProfile}>
    <span className="founding-promo-shimmer" aria-hidden="true" />
    <span className="founding-promo-copy"><span className="founding-promo-label"><CrownIcon />FOUNDING 100</span><strong>Be part of the beginning.</strong><span>{programStatus.enrollment_open ? '100 members. Lifetime premium access.' : 'Coming soon. 100 members. Lifetime premium access.'}</span></span>
    <span className="founding-promo-cta">Discover your benefits <ArrowRightIcon /></span>
  </a>
}

function FoundingMemberSection() {
  const { user } = useAuth()
  const { membership, programStatus, loading } = useFoundingStatus(user?.id)

  if (loading || !programStatus) return null
  const termsHref = getLegalHref('/founding-terms')
  const handleTermsClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigateWithoutReload(termsHref)
  }

  if (membership) return <section className="founding-member-card" id="founding-100" aria-labelledby="founding-member-title">
    <div className="founding-member-orbit founding-member-orbit--one" aria-hidden="true" />
    <div className="founding-member-orbit founding-member-orbit--two" aria-hidden="true" />
    <div className="founding-member-number" aria-hidden="true">100</div>
    <div className="founding-member-content">
      <p className="founding-member-label"><span className="founding-member-crown" aria-hidden="true"><CrownIcon /></span>Calorie’d · Founding 100</p>
      <h2 id="founding-member-title">You’re part of our story.</h2>
      <p className="founding-member-tagline">Founding Member</p>
      <p className="founding-member-entitlement">Lifetime Premium Access without subscription fees. <a href={termsHref} onClick={handleTermsClick}>Membership details <ArrowRightIcon /></a></p>
    </div>
    <div className="founding-member-status"><span className="founding-member-infinity" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.5 6a4.5 4.5 0 1 0 0 9c1.5 0 2.5-.5 5-3s3.5-3 5-3a4.5 4.5 0 1 1 0 9c-1.5 0-2.5-.5-5-3s-3.5-3-5-3Z" /></svg></span><span><strong>Lifetime Premium</strong><small>Founding 100 entitlement</small></span></div>
  </section>

  const remainingSlots = Math.max(0, Math.min(100, programStatus.remaining_slots))
  const message = !programStatus.enrollment_open
    ? 'Something special awaits.'
    : remainingSlots === 0
      ? 'Our first 100 are here.'
      : 'Be one of our first 100.'
  const detail = !programStatus.enrollment_open
    ? 'Founding 100 enrollment is currently closed. Membership details are available below.'
    : remainingSlots === 0
      ? 'Founding 100 availability is exhausted. Regular Version 2 access remains available.'
      : 'Enrollment is open, subject to eligibility and availability. No membership is reserved until server-side allocation succeeds.'

  return <section className="founding-member-card founding-status-card" id="founding-100" aria-labelledby="founding-status-title" role="status">
    <div className="founding-member-orbit founding-member-orbit--one" aria-hidden="true" />
    <div className="founding-member-orbit founding-member-orbit--two" aria-hidden="true" />
    <div className="founding-member-content">
      <p className="founding-member-label"><span className="founding-member-crown" aria-hidden="true"><CrownIcon /></span>Founding 100 status</p>
      <h2 id="founding-status-title">{message}</h2>
      <p className="founding-status-detail">{detail}</p>
      <p className="founding-member-entitlement"><span className="founding-status-benefit-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.5 6a4.5 4.5 0 1 0 0 9c1.5 0 2.5-.5 5-3s3.5-3 5-3a4.5 4.5 0 1 1 0 9c-1.5 0-2.5-.5-5-3s-3.5-3-5-3Z" /></svg></span><span>Lifetime Premium Access</span> <a href={termsHref} onClick={handleTermsClick}>Membership details <ArrowRightIcon /></a></p>
    </div>
    <div className="founding-member-status"><span className="founding-member-infinity" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.5 6a4.5 4.5 0 1 0 0 9c1.5 0 2.5-.5 5-3s3.5-3 5-3a4.5 4.5 0 1 1 0 9c-1.5 0-2.5-.5-5-3s-3.5-3-5-3Z" /></svg></span><span><strong>Lifetime Premium</strong><small>Available with membership</small></span></div>
  </section>
}

export default FoundingMemberSection
