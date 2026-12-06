import type { MouseEvent, ReactNode } from 'react'
import Logo from './Logo'
import { getLegalHref, getLegalReturnPath, legalRoutes, navigateWithoutReload } from './legalRoutes'
import { useAuth } from './auth/useAuth'
import './LegalPages.css'

function LegalLayout({ title, currentPath, children }: { title: string; currentPath: string; children: ReactNode }) {
  const { user } = useAuth()
  const returnPath = getLegalReturnPath(window.location.search, Boolean(user))
  const returnLabel = returnPath === '/' ? 'Back to Home' : returnPath === '/dashboard' ? 'Back to Dashboard' : `Back to ${returnPath.slice(1).replace('-', ' ').replace(/^./, (letter) => letter.toUpperCase())}`
  function navigate(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigateWithoutReload(href)
  }
  return (
    <main className="legal-page">
      <header className="legal-header">
        <div className="legal-header-top">
          <Logo className="legal-logo" size="site" href={returnPath} aria-label="Calorie’d home" />
          <a className="legal-home-link" href={returnPath} onClick={(event) => navigate(event, returnPath)}>← {returnLabel}</a>
        </div>
        <div className="legal-navigation-row">
          <p className="legal-section-title">Legal &amp; Privacy</p>
          <nav className="legal-tabs" aria-label="Legal navigation">
            <a className={currentPath === legalRoutes.privacy ? 'active' : ''} aria-current={currentPath === legalRoutes.privacy ? 'page' : undefined} href={getLegalHref(legalRoutes.privacy, returnPath)} onClick={(event) => navigate(event, getLegalHref(legalRoutes.privacy, returnPath))}>Privacy</a>
            <a className={currentPath === legalRoutes.terms ? 'active' : ''} aria-current={currentPath === legalRoutes.terms ? 'page' : undefined} href={getLegalHref(legalRoutes.terms, returnPath)} onClick={(event) => navigate(event, getLegalHref(legalRoutes.terms, returnPath))}>Terms</a>
            <a className={currentPath === legalRoutes.founding ? 'active' : ''} aria-current={currentPath === legalRoutes.founding ? 'page' : undefined} href={getLegalHref(legalRoutes.founding, returnPath)} onClick={(event) => navigate(event, getLegalHref(legalRoutes.founding, returnPath))}>Founding 100</a>
          </nav>
        </div>
      </header>
      <article className="legal-card">
        <h1>{title}</h1>
        <p className="legal-review-note" role="note">Draft for owner review — this page is not final until the operator identity, contact details, and other open decisions below are confirmed.</p>
        {children}
      </article>
      <footer className="legal-footer">
        <a href="/">Make every bite calculated.</a>
        <span>© 2026 Calorie’d</span>
      </footer>
    </main>
  )
}

export function PrivacyPage() {
  return (
    <LegalLayout currentPath={legalRoutes.privacy} title="Privacy Policy">
      <p>This draft describes the information Calorie’d Version 2 collects and how the current application uses it. It is based on the current implementation and is pending owner and legal review.</p>

      <h2>Who operates Calorie’d</h2>
      <p>Calorie’d is operated by an independent developer. <strong>Operator legal name, registered address, and Data Protection Officer details, if applicable:</strong> pending owner confirmation. The official support and privacy contact is <a href="mailto:hellocaloried@gmail.com">hellocaloried@gmail.com</a>.</p>

      <h2>Information collected</h2>
      <p>When you create an account, Calorie’d receives your email address for authentication through Supabase Auth. The application does not store your password in its own tables. You may choose a display name, including a nickname; a real name, age, height, or weight is not required or collected as profile information.</p>
      <p>You may also enter food and nutrition information, including food name, date, meal category, serving size, serving unit, calories, protein, carbohydrates, and fat. Nutrition goals include daily calories, protein, carbohydrates, and fat targets.</p>

      <h2>Guest data and account data</h2>
      <p>Guest food entries, profile information, and nutrition goals are stored in your browser’s localStorage. Guest data does not automatically follow you to another browser or device.</p>
      <p>When you sign in, account profile data, nutrition goals, and food entries are stored with your Calorie’d account in Supabase. You can optionally preview and import eligible guest data. The import uses source identifiers to avoid importing the same guest food record twice and does not delete the original browser data.</p>

      <h2>How information is used</h2>
      <ul>
        <li>To create and authenticate your account.</li>
        <li>To save, display, edit, and delete your food entries.</li>
        <li>To display your profile, nutrition goals, dashboard, food history, and manually entered nutrition summaries.</li>
        <li>To send account confirmation and password-recovery messages.</li>
        <li>To administer the Founding 100 program when it is open.</li>
        <li>To respond to privacy or support requests sent to the official contact.</li>
      </ul>

      <h2>Service providers</h2>
      <p>Current infrastructure uses Supabase for authentication and cloud database services, Vercel for hosting and delivery, and Brevo for transactional email delivery. Brevo may process email delivery events and, depending on the configured email-tracking settings, may process open or click events. The owner must confirm the actual Brevo tracking configuration before publication.</p>

      <h2>Cookies, analytics, and tracking</h2>
      <p>The application does not create its own cookies, use sessionStorage, or include an analytics or advertising SDK. It uses browser localStorage for guest data and authentication persistence. Hosting, authentication, database, and email providers may maintain their own operational logs under their respective terms and policies.</p>

      <h2>Nutrition information is manual</h2>
      <p>Calorie’d is a manual nutrition tracking tool, not a medical service. You enter food and nutrition records and define your own nutrition goals. Calorie’d calculates totals, remaining calories, progress, and seven-day history from those records. It does not provide personalized dietary recommendations, medical advice, diagnosis, or treatment.</p>

      <h2>Retention and deletion</h2>
      <p>Guest data remains in browser storage until it is cleared or overwritten. Authenticated data is retained as necessary to operate the service and meet applicable legal obligations. Authenticated food entries can be deleted individually in the Food Log. There is currently no self-service account deletion, profile deletion, nutrition-goal deletion, or data-export feature in the application.</p>
      <p>The specific retention periods and procedures for Supabase data, authentication records, provider logs, transactional email records, backups, and legal records remain subject to owner and legal review.</p>

      <h2>Your privacy rights</h2>
      <p>Subject to applicable law, including the Philippine Data Privacy Act of 2012 and its implementing rules, data subjects may have rights to be informed, access, correct, object to certain processing, request erasure or blocking where applicable, request data portability, and file a complaint with the National Privacy Commission. Requests may require reasonable identity verification and may be subject to lawful limitations.</p>
      <p>To submit a privacy request for account deletion, data access, or correction, email <a href="mailto:hellocaloried@gmail.com">hellocaloried@gmail.com</a>. Requests are subject to identity verification and applicable legal limitations. The application does not currently provide self-service deletion or export controls.</p>

      <h2>Owner decisions required before publication</h2>
      <ul>
        <li>Operator legal name and registered address.</li>
        <li>Whether a Data Protection Officer is required and, if so, the applicable details.</li>
        <li>Confirmed lawful bases and consent wording.</li>
        <li>Confirmed Brevo open/click tracking configuration.</li>
        <li>Retention periods and deletion procedures for application data and provider records.</li>
        <li>Final legal review for Philippine and any other applicable jurisdictions.</li>
      </ul>
    </LegalLayout>
  )
}

export function TermsPage() {
  return (
    <LegalLayout currentPath={legalRoutes.terms} title="Terms of Service">
      <p>These draft terms describe the current Calorie’d Version 2 service and are pending owner and legal review.</p>

      <h2>Using Calorie’d</h2>
      <p>Calorie’d provides a manual tool for recording food entries, user-defined nutrition goals, a user-chosen display name, and related summaries. Version 2 remains free for everyone. You are responsible for the accuracy of information you enter and for maintaining access to your account.</p>

      <h2>Manual nutrition tracking</h2>
      <p>You enter calories and optional macros for the serving amount you select. Calorie’d calculates totals and progress from your entries; it does not automatically determine nutrition content and is not a medical service. Do not rely on the service as a substitute for professional medical or dietary advice.</p>

      <h2>Guest and account data</h2>
      <p>Guest data is stored in the browser. Account data is stored with your Calorie’d account. Optional guest import can copy eligible guest records into an account and is designed to avoid duplicate food imports.</p>

      <h2>Account and service availability</h2>
      <p>You must use an email address you control and keep your account credentials confidential. The owner must confirm the final rules for account suspension, termination, service changes, acceptable use, dispute handling, governing law, and liability before publication. No additional policies are being invented in this draft.</p>

      <h2>Privacy</h2>
      <p>Use of Calorie’d is also subject to the <a href={legalRoutes.privacy}>Privacy Policy</a>, which remains pending owner review.</p>

      <h2>Contact and owner decisions</h2>
      <p>Support and privacy requests may be sent to <a href="mailto:hellocaloried@gmail.com">hellocaloried@gmail.com</a>. Calorie’d is operated by an independent developer; the operator’s legal name and address remain pending confirmation. These Terms are governed by the laws of the Philippines, subject to final legal review. The effective date, dispute process, warranty language, and final limitation-of-liability language also require confirmation before publication.</p>
    </LegalLayout>
  )
}

export function FoundingTermsPage() {
  return (
    <LegalLayout currentPath={legalRoutes.founding} title="Founding 100 Membership Terms">
      <p>These draft terms describe the approved Founding 100 promise and current allocation logic. They are pending owner and legal review.</p>

      <h2>Program size and eligibility</h2>
      <p>There are a maximum of 100 eligible Founding 100 memberships. To qualify, an account must be registered and its email must be verified while Founding 100 enrollment is open. Registration or verification outside the open enrollment window does not qualify under the current program logic.</p>

      <h2>Allocation</h2>
      <p>Eligible accounts are considered in email-verification order. Allocation is performed by the server-side membership worker and may take several minutes because of processing delay and concurrency handling. The availability counter is advisory only and does not reserve a membership.</p>
      <p>Once all 100 memberships have been allocated, later eligible accounts are not allocated a Founding 100 membership. Deleting an account does not restore or reopen an allocated slot.</p>

      <h2>Benefit</h2>
      <p>A qualifying account receives lifetime access to all future Calorie’d premium features without subscription fees. Version 2 remains free for everyone.</p>
      <p>The membership benefit is associated with the qualifying Calorie’d account. Membership is non-transferable and cannot be moved to another account. Account deletion does not restore or reopen the allocated founding slot. The owner must approve any final account recovery, fraud, abuse, suspension, or post-allocation revocation policy before publication.</p>

      <h2>Program administration</h2>
      <p>The current implementation records email-verification events, allocates each slot once, prevents duplicate entitlements, and excludes accounts that are administratively listed as ineligible before allocation. No additional revocation rules are stated here because none are implemented or approved in the current project.</p>

      <h2>Owner decisions required before publication</h2>
      <ul>
        <li>Operator legal name and address.</li>
        <li>Membership-support contact confirmation; the current official contact is <a href="mailto:hellocaloried@gmail.com">hellocaloried@gmail.com</a>.</li>
        <li>Effective date and governing-law language.</li>
        <li>Final policy for account recovery, transfer requests, fraud, abuse, suspension, and any post-allocation revocation.</li>
        <li>Final legal review of the lifetime premium promise.</li>
      </ul>
      <p>For privacy details, see the <a href={legalRoutes.privacy}>Privacy Policy</a>. General service rules are in the <a href={legalRoutes.terms}>Terms of Service</a>.</p>
    </LegalLayout>
  )
}
