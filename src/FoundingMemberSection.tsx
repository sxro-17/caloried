import { useEffect, useState } from 'react'
import { useAuth } from './auth/useAuth'
import { loadFoundingMembership } from './foundingMembership'
import './FoundingMember.css'

function FoundingMemberSection() {
  const { user } = useAuth()
  const [memberUserId, setMemberUserId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    if (!user) return () => { active = false }

    void loadFoundingMembership().then(({ membership }) => {
      if (active && membership?.entitlement_type === 'founding_lifetime') setMemberUserId(user.id)
    })

    return () => { active = false }
  }, [user])

  if (!user || memberUserId !== user.id) return null

  return (
    <section className="founding-member-card" aria-labelledby="founding-member-title">
      <div className="founding-member-orbit founding-member-orbit--one" aria-hidden="true" />
      <div className="founding-member-orbit founding-member-orbit--two" aria-hidden="true" />
      <div className="founding-member-number" aria-hidden="true">100</div>
      <div className="founding-member-content">
        <p className="founding-member-label"><span className="founding-member-crown" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m4 18 1.2-9 4.1 3 2.7-6 2.7 6 4.1-3L20 18H4Z" /><path d="M5 21h14" /></svg></span>Calorie’d · Founding 100</p>
        <h2 id="founding-member-title">Founding Member</h2>
        <p className="founding-member-tagline">Here from the beginning.</p>
        <p className="founding-member-entitlement">Lifetime access to current and future premium features without subscription fees. <a href="/founding-terms">Read the Founding 100 terms.</a></p>
      </div>
      <div className="founding-member-status"><span className="founding-member-infinity" aria-hidden="true">∞</span><span><strong>Lifetime Premium</strong><small>Founding 100 entitlement</small></span></div>
    </section>
  )
}

export default FoundingMemberSection
