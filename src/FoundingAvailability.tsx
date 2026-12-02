import { useEffect, useState } from 'react'
import { loadFoundingProgramStatus, type FoundingProgramStatus } from './foundingMembership'
import './FoundingAvailability.css'

function FoundingAvailability() {
  const [status, setStatus] = useState<FoundingProgramStatus | null>(null)

  useEffect(() => {
    let active = true
    void loadFoundingProgramStatus().then(({ status: nextStatus }) => {
      if (active && nextStatus?.enrollment_open) setStatus(nextStatus)
    })
    return () => { active = false }
  }, [])

  if (!status) return null
  return <p className="founding-availability" role="status">{status.remaining_slots} founding spots currently available. Accounts must be registered and email-verified while enrollment is open. Assignment may take several minutes; availability is advisory and does not reserve a membership.</p>
}

export default FoundingAvailability
