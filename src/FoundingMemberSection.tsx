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
      <div>
        <p className="dashboard-kicker">Your membership</p>
        <h2 id="founding-member-title">Founding Member</h2>
        <p>Lifetime access to current and future premium features, subject to Calorie’d fair-use terms.</p>
      </div>
      <span className="founding-member-badge">Lifetime</span>
    </section>
  )
}

export default FoundingMemberSection
