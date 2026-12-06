import { useEffect, useState } from 'react'
import { loadFoundingProgramStatus, type FoundingProgramStatus } from './foundingMembership'
import './FoundingAvailability.css'

function FoundingAvailability() {
  const [status, setStatus] = useState<FoundingProgramStatus | null>(null)

  useEffect(() => {
    let active = true
    void loadFoundingProgramStatus().then(({ status: nextStatus }) => {
      if (active && nextStatus) setStatus(nextStatus)
    })
    return () => { active = false }
  }, [])

  if (!status) return null

  const remainingSlots = Math.max(0, Math.min(100, status.remaining_slots))
  const slotLabel = remainingSlots === 1 ? 'spot' : 'spots'

  return (
    <section className={`founding-availability ${status.enrollment_open ? '' : 'founding-availability--closed'}`} aria-labelledby="founding-availability-title" role="status">
      <div className="founding-availability-copy">
        <p className="founding-availability-label">Founding 100</p>
        <h2 id="founding-availability-title">Be part of the beginning.</h2>
        <p className="founding-availability-premium">Lifetime premium access for the founding community.</p>
      </div>
      {status.enrollment_open ? <>
        <div className="founding-availability-count"><strong>{remainingSlots}</strong><span>{slotLabel} remaining</span></div>
        <div className="founding-availability-progress" role="img" aria-label={`${remainingSlots} of 100 founding ${slotLabel} remaining`}><span style={{ width: `${remainingSlots}%` }} /></div>
        {remainingSlots === 0 && <p className="founding-availability-full">Our founding community is full.</p>}
        <p className="founding-availability-details">Accounts must be registered and email-verified while enrollment is open. Assignment may take several minutes; availability is advisory and does not reserve a membership. <a href="/founding-terms">Read the Founding 100 terms.</a></p>
        <p className="founding-availability-regular">Regular Version 2 registration remains available.</p>
      </> : <>
        <p className="founding-availability-closed-message">Founding 100 enrollment is currently closed.</p>
        <p className="founding-availability-details">Regular Version 2 registration remains available. When founding enrollment is open, accounts must be registered and email-verified; assignment may take several minutes, and availability is advisory. <a href="/founding-terms">Read the Founding 100 terms.</a></p>
      </>}
    </section>
  )
}

export default FoundingAvailability
