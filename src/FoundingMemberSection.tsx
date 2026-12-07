import { useEffect, useState, type MouseEvent } from 'react'
import { useAuth } from './auth/useAuth'
import { getLegalHref, navigateWithoutReload } from './legalRoutes'
import { loadFoundingMembership, loadFoundingProgramStatus, loadMyFoundingMembershipStatus, type FoundingMembership, type FoundingMembershipStatus, type FoundingProgramStatus } from './foundingMembership'
import './FoundingMember.css'

function CrownIcon() { return <svg className="founding-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m3 6 3 12h12l3-12-6 4-3-5-3 5-6-4Z" /><path d="M5 21h14" /></svg> }
function ArrowRightIcon() { return <svg className="founding-arrow-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg> }
function CheckIcon() { return <svg className="founding-check-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg> }
function ClockIcon() { return <svg className="founding-clock-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></svg> }
function InfinityIcon() { return <svg className="founding-infinity-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6a4.5 4.5 0 1 0 0 9c1.5 0 2.5-.5 5-3s3.5-3 5-3a4.5 4.5 0 1 1 0 9c-1.5 0-2.5-.5-5-3s-3.5-3-5-3Z" /></svg> }

function useFoundingStatus(userId: string | undefined) {
  const [membership, setMembership] = useState<FoundingMembership | null>(null)
  const [programStatus, setProgramStatus] = useState<FoundingProgramStatus | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let active = true
    setLoading(true)
    const load = userId ? Promise.all([loadFoundingMembership(), loadFoundingProgramStatus()]) : Promise.resolve([null, null] as const).then(async () => [null, await loadFoundingProgramStatus()] as const)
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

function useProfileFoundingStatus(userId: string | undefined) {
  const [status, setStatus] = useState<FoundingMembershipStatus | null>(null)
  const [programStatus, setProgramStatus] = useState<FoundingProgramStatus | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let active = true
    setLoading(true)
    void Promise.all([loadFoundingProgramStatus(), userId ? loadMyFoundingMembershipStatus() : Promise.resolve({ status: null, error: null })]).then(([programResult, membershipResult]) => {
      if (!active) return
      setProgramStatus(programResult.status)
      setStatus(membershipResult.status)
      setLoading(false)
    })
    return () => { active = false }
  }, [userId])
  useEffect(() => {
    if (!userId || status?.status !== 'pending') return
    let active = true
    const timer = window.setInterval(() => { void loadMyFoundingMembershipStatus().then((result) => { if (active && result.status) setStatus(result.status) }) }, 30000)
    return () => { active = false; window.clearInterval(timer) }
  }, [status?.status, userId])
  return { status, programStatus, loading }
}

function navigateToFoundingProfile(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault(); navigateWithoutReload('/profile#founding-100')
}

export function FoundingDashboardPromotion() {
  const { user } = useAuth()
  const { membership, programStatus, loading } = useFoundingStatus(user?.id)
  const remainingSlots = programStatus ? Math.max(0, Math.min(100, programStatus.remaining_slots)) : null
  if (loading) return null
  if (membership) return <a className="founding-promo-card founding-promo-card--member" href="/profile#founding-100" onClick={navigateToFoundingProfile}><span className="founding-promo-shimmer" aria-hidden="true" /><span className="founding-promo-copy"><span className="founding-promo-label"><CrownIcon />FOUNDING MEMBER</span><strong>You’re part of our story.</strong><span>Lifetime Premium Access.</span></span><span className="founding-promo-cta">Membership details <ArrowRightIcon /></span></a>
  if (!programStatus || (programStatus.enrollment_open && remainingSlots === 0)) return null
  return <a className="founding-promo-card" href="/profile#founding-100" onClick={navigateToFoundingProfile}><span className="founding-promo-shimmer" aria-hidden="true" /><span className="founding-promo-copy"><span className="founding-promo-label"><CrownIcon />FOUNDING 100</span><strong>Be part of the beginning.</strong><span>{programStatus.enrollment_open ? '100 members. Lifetime premium access.' : 'Coming soon. 100 members. Lifetime premium access.'}</span></span><span className="founding-promo-cta">Discover your benefits <ArrowRightIcon /></span></a>
}

function FoundingMemberSection() {
  const { user } = useAuth()
  const { status, programStatus, loading } = useProfileFoundingStatus(user?.id)
  const termsHref = getLegalHref('/founding-terms')
  function handleTermsClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault(); navigateWithoutReload(termsHref)
  }
  if (loading) return null
  const remainingSlots = programStatus ? Math.max(0, Math.min(100, programStatus.remaining_slots)) : 0
  const joinAvailable = Boolean(programStatus?.enrollment_open && remainingSlots > 0)
  if (user && status?.status === 'confirmed') return <section className="founding-member-card founding-confirmed-card" id="founding-100" aria-labelledby="founding-member-title" aria-live="polite"><span className="founding-member-shimmer" aria-hidden="true" /><div className="founding-member-orbit founding-member-orbit--one" aria-hidden="true" /><div className="founding-member-orbit founding-member-orbit--two" aria-hidden="true" /><div className="founding-member-number" aria-hidden="true">100</div><div className="founding-member-content"><p className="founding-member-label"><span className="founding-member-crown" aria-hidden="true"><CrownIcon /></span>Calorie’d · Founding 100</p><h2 id="founding-member-title">You're officially a Founding Member!</h2><p className="founding-member-confirmed"><CheckIcon />Membership confirmed.</p><p className="founding-member-entitlement"><InfinityIcon /><span><strong>Lifetime Premium Access</strong><small>Enjoy all future premium features without subscription fees.</small></span></p><a className="founding-member-details-link" href={termsHref} onClick={handleTermsClick}>Membership details <ArrowRightIcon /></a></div></section>
  if (user && status?.status === 'pending') return <section className="founding-member-card founding-pending-card" id="founding-100" aria-labelledby="founding-pending-title" aria-live="polite"><div className="founding-pending-icon"><ClockIcon /></div><div className="founding-member-content"><p className="founding-status-label">MEMBERSHIP PENDING</p><h2 id="founding-pending-title">You're being considered!</h2><p className="founding-status-detail">Membership processing may take a few minutes after email verification. We’ll keep checking and update this status automatically.</p><a className="founding-member-details-link" href={termsHref} onClick={handleTermsClick}>Membership details <ArrowRightIcon /></a></div></section>
  if (user && status?.status === 'not_member') return <section className="founding-member-card founding-standard-card" id="founding-100" aria-labelledby="founding-standard-title"><div className="founding-member-content"><p className="founding-status-label">STANDARD MEMBERSHIP</p><h2 id="founding-standard-title">You're part of Calorie’d.</h2><p className="founding-status-detail">Your account is not part of the Founding 100 program. You can still enjoy all Version 2 features for free.</p><a className="founding-member-details-link" href={termsHref} onClick={handleTermsClick}>Membership details <ArrowRightIcon /></a></div></section>
  if (user && status?.status === 'unresolved') return <section className="founding-member-card founding-unresolved-card" id="founding-100" aria-labelledby="founding-unresolved-title" role="status"><div className="founding-member-content"><p className="founding-status-label">STATUS UNAVAILABLE</p><h2 id="founding-unresolved-title">Membership status is unavailable.</h2><p className="founding-status-detail">We couldn’t confirm your Founding 100 status right now. Please try again later.</p><a className="founding-member-details-link" href={termsHref} onClick={handleTermsClick}>Membership details <ArrowRightIcon /></a></div></section>
  if (!user && !programStatus) return null
  if (!user) return <section className="founding-member-card founding-standard-card founding-guest-card" id="founding-100" aria-labelledby="founding-guest-title"><div className="founding-member-content"><p className="founding-status-label">FOUNDING 100</p><h2 id="founding-guest-title">Join the Founding 100.</h2><p className="founding-status-detail">Create an account and verify your email to qualify, subject to availability. Clicking the button does not reserve a slot.</p>{joinAvailable && <a className="founding-join-button" href="/signup">Join the Founding 100</a>}<a className="founding-member-details-link" href={termsHref} onClick={handleTermsClick}>Membership details <ArrowRightIcon /></a></div></section>
  return <section className="founding-member-card founding-unresolved-card" id="founding-100" aria-labelledby="founding-unresolved-title" role="status"><div className="founding-member-content"><p className="founding-status-label">STATUS UNAVAILABLE</p><h2 id="founding-unresolved-title">Membership status is unavailable.</h2><p className="founding-status-detail">We couldn’t confirm your Founding 100 status right now. Please try again later.</p><a className="founding-member-details-link" href={termsHref} onClick={handleTermsClick}>Membership details <ArrowRightIcon /></a></div></section>
}

export default FoundingMemberSection
