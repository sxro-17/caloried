import type { MouseEvent, ReactNode } from 'react'
import Logo from './Logo'
import { getLegalHref, getLegalReturnPath, legalRoutes, navigateWithoutReload } from './legalRoutes'
import { useAuth } from './auth/useAuth'
import './LegalPages.css'

const contact = <a href="mailto:hellocaloried@gmail.com">hellocaloried@gmail.com</a>
const effectiveDate = 'December 7, 2026'

function LegalLayout({ title, currentPath, children }: { title: string; currentPath: string; children: ReactNode }) {
  const { user } = useAuth()
  const returnPath = getLegalReturnPath(window.location.search, Boolean(user))
  const returnLabel = returnPath === '/' ? 'Back to Home' : returnPath === '/dashboard' ? 'Back to Dashboard' : `Back to ${returnPath.slice(1).replace('-', ' ').replace(/^./, (letter) => letter.toUpperCase())}`
  function navigate(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault(); navigateWithoutReload(href)
  }
  return <main className="legal-page"><header className="legal-header"><div className="legal-header-top"><Logo className="legal-logo" size="site" href={returnPath} aria-label="Calorie’d home" /><a className="legal-home-link" href={returnPath} onClick={(event) => navigate(event, returnPath)}>← {returnLabel}</a></div><div className="legal-navigation-row"><p className="legal-section-title">Legal &amp; Privacy</p><nav className="legal-tabs" aria-label="Legal navigation"><a className={currentPath === legalRoutes.privacy ? 'active' : ''} aria-current={currentPath === legalRoutes.privacy ? 'page' : undefined} href={getLegalHref(legalRoutes.privacy, returnPath)} onClick={(event) => navigate(event, getLegalHref(legalRoutes.privacy, returnPath))}>Privacy</a><a className={currentPath === legalRoutes.terms ? 'active' : ''} aria-current={currentPath === legalRoutes.terms ? 'page' : undefined} href={getLegalHref(legalRoutes.terms, returnPath)} onClick={(event) => navigate(event, getLegalHref(legalRoutes.terms, returnPath))}>Terms</a><a className={currentPath === legalRoutes.founding ? 'active' : ''} aria-current={currentPath === legalRoutes.founding ? 'page' : undefined} href={getLegalHref(legalRoutes.founding, returnPath)} onClick={(event) => navigate(event, getLegalHref(legalRoutes.founding, returnPath))}>Founding 100</a></nav></div></header><article className="legal-card"><h1>{title}</h1>{children}</article><footer className="legal-footer"><a href="/">Make every bite calculated.</a><span>© 2026 Calorie’d</span></footer></main>
}

export function PrivacyPage() {
  return <LegalLayout currentPath={legalRoutes.privacy} title="Privacy Policy">
    <p><strong>Effective date:</strong> {effectiveDate}</p>
    <p>Calorie’d is an independently operated platform in the Philippines, operated by Calorie’d Team. Privacy requests may be sent to {contact}.</p>
    <h2>Information collected</h2>
    <p>Guest use may store food entries, nutrition goals, a chosen display name or nickname, and guest-import metadata in your browser. Food entries may include food name, date, meal category, serving size, serving unit, calories, protein, carbohydrates, and fat. Nutrition goals may include daily calorie, protein, carbohydrate, and fat targets.</p>
    <p>Authenticated use processes your email address, account identifier, email-verification and account-security status, chosen display name or nickname, food entries, and nutrition goals. Calorie’d does not collect age, birthday, height, weight, or real-name information as account-profile fields, and does not store passwords in its own application tables.</p>
    <h2>Adults aged 18 and above</h2>
    <p>Calorie’d is intended for adults aged 18 and above through self-declaration. Calorie’d does not collect or verify age.</p>
    <h2>Purposes and lawful bases</h2>
    <p>Calorie’d uses information to provide accounts, email verification, password recovery, food logging, nutrition goals, calculations, guest import, Founding 100 administration, support, security, abuse prevention, troubleshooting, and service operation.</p>
    <p>Depending on the activity, processing is based on providing the requested service, your choice to enter and store information, legitimate interests in security and service operation, or applicable legal obligations. Where applicable law requires consent for a particular communication or tracking activity, Calorie’d will use the required consent mechanism.</p>
    <h2>Guest storage and import</h2>
    <p>Guest data is stored in browser local storage and does not automatically follow you to another browser or device. If you sign in, Calorie’d may show an import preview. You choose whether to copy eligible guest food entries, profile information, and nutrition goals. Importing does not automatically delete the original browser data.</p>
    <h2>Cloud storage and safeguards</h2>
    <p>Authenticated data is stored with Supabase. Production Supabase database processing is configured in Sydney, Australia (ap-southeast-2). Calorie’d uses authenticated access controls, account ownership checks, and database row-level security policies. Supabase Auth handles password authentication.</p>
    <h2>Service providers and international processing</h2>
    <p>Supabase provides authentication and cloud database services. Vercel provides hosting and delivery, with Function Region configured as iad1 in the United States. This does not mean all Vercel hosting, operational, support, or infrastructure data is processed exclusively there. Brevo provides transactional email delivery and anonymous email-engagement measurement. These providers may process information outside the Philippines under their own terms, policies, security practices, and processing arrangements.</p>
    <h2>Email engagement tracking</h2>
    <p>Brevo anonymous email-engagement tracking is enabled. Depending on the message and configuration, delivery, bounce, complaint, open, or click activity may be measured. Calorie’d does not use email engagement data to create nutrition profiles or make medical decisions.</p>
    <h2>Cookies, analytics, and operational logs</h2>
    <p>The current application source does not include Vercel Web Analytics or an advertising analytics SDK. Calorie’d uses browser local storage for guest data and related import information. Hosting, authentication, database, and email providers may use operational technologies and maintain logs necessary to deliver, secure, troubleshoot, and measure their services.</p>
    <h2>Retention and deletion</h2>
    <p>Guest data remains in browser storage until it is cleared, overwritten, or removed by the user or browser. Authenticated data is retained as necessary to provide the service, operate security controls, administer Founding 100 benefits, respond to requests, prevent abuse, comply with law, and maintain operational records.</p>
    <p>Food entries can be deleted individually. Account deletion requests are handled manually by email after identity verification. Deleting an account removes account-owned profile, nutrition-goal, food-entry, and entitlement records under the current database relationships. Founding 100 verification and allocation history may retain de-identified operational records needed to preserve allocation integrity; deleting an account does not reopen an allocated slot.</p>
    <p>Supabase Free plan scheduled project backups are not enabled. Calorie’d does not state provider retention periods that it has not independently confirmed. Provider logs, email events, security records, and other operational records may remain according to applicable provider policies and legal requirements.</p>
    <h2>Privacy rights and requests</h2>
    <p>Subject to applicable law, you may have rights to be informed, access, correction, objection, erasure or blocking where applicable, data portability where applicable, withdrawal of consent where applicable, and complaint or other remedies available under law.</p>
    <p>Send access, correction, deletion, or other privacy requests to {contact}. Requests are handled manually with identity verification. Calorie’d targets completion within 30 days, subject to applicable legal deadlines, request complexity, verification, and lawful limitations. Guest data stored only in your browser may not be accessible to Calorie’d.</p>
    <h2>Manual nutrition tracker</h2>
    <p>Calorie’d is a manual nutrition tracker, not a medical service. It does not provide medical advice, diagnosis, treatment, or personalized healthcare recommendations.</p>
  </LegalLayout>
}

export function TermsPage() {
  return <LegalLayout currentPath={legalRoutes.terms} title="Terms of Service">
    <p><strong>Effective date:</strong> {effectiveDate}</p>
    <p>These Terms govern use of Calorie’d at <a href="https://caloried.site">caloried.site</a>. Calorie’d is independently operated in the Philippines by Calorie’d Team. By using the service, you agree to these Terms and the <a href={legalRoutes.privacy}>Privacy Policy</a>.</p>
    <h2>Eligibility</h2><p>Calorie’d is intended for adults aged 18 and above. By using Calorie’d, you declare that you are at least 18. Calorie’d does not collect or verify age, birthday, height, weight, or real-name information.</p>
    <h2>The service</h2><p>Calorie’d is a free manual nutrition tracker for recording food information, setting user-defined nutrition goals, viewing calculated totals and history, using guest storage, creating an account, and importing eligible guest data. Version 2 remains free for everyone.</p>
    <h2>Manual nutrition information</h2><p>You are responsible for information you enter. Calorie’d does not independently verify nutrition values and is not a medical service or substitute for professional medical or dietary advice.</p>
    <h2>Accounts and acceptable use</h2><p>Use an email address you control and protect your credentials. Do not access another person’s account or data, bypass security, disrupt the service, upload malicious code, violate law or rights, interfere with Founding 100 allocation, or misrepresent eligibility.</p>
    <h2>Availability and account closure</h2><p>Calorie’d may modify, suspend, or discontinue features for maintenance, security, legal, abuse-prevention, or operational reasons. You may stop using the service or request account deletion by contacting {contact}. Calorie’d may restrict access for abuse, fraud, security threats, unlawful activity, Terms violations, or legal requirements.</p>
    <h2>Privacy</h2><p>Information processing is described in the <a href={legalRoutes.privacy}>Privacy Policy</a>.</p>
    <h2>Disclaimers and liability</h2><p>To the extent permitted by Philippine law, Calorie’d is provided on an “as available” basis and does not guarantee uninterrupted, complete, accurate, or error-free operation. Nothing in these Terms excludes rights or remedies that cannot lawfully be excluded or limited.</p><p>To the extent permitted by law, Calorie’d Team is not responsible for indirect, incidental, special, consequential, or punitive loss arising from use of the service. This does not exclude liability that cannot legally be excluded or limited.</p>
    <h2>Governing law and contact</h2><p>These Terms are governed by the laws of the Philippines. Disputes are subject to courts or tribunals with proper jurisdiction in the Philippines, subject to mandatory rights and remedies. Questions may be sent to {contact}.</p>
  </LegalLayout>
}

export function FoundingTermsPage() {
  return <LegalLayout currentPath={legalRoutes.founding} title="Founding 100 Membership Terms">
    <p><strong>Effective date:</strong> {effectiveDate}</p>
    <p>These Terms apply to the Calorie’d Founding 100 program. Version 2 remains free for everyone.</p>
    <h2>Program limit and eligibility</h2><p>The program is limited to a maximum of 100 memberships. To qualify, you must register a Calorie’d account, verify its email, and complete registration and verification while enrollment is open. Registration or verification outside the enrollment window does not qualify.</p>
    <h2>Allocation</h2><p>Eligible accounts are considered in email-verification order. Server-side processing may take time after verification. The availability counter is advisory and does not reserve a membership. After all 100 memberships are allocated, later eligible accounts do not receive a membership.</p>
    <h2>Lifetime premium benefit</h2><p>A qualifying account receives lifetime access to all future Calorie’d premium features without subscription fees. The benefit is associated with the qualifying account.</p>
    <h2>Non-transferability and deletion</h2><p>Membership may not be sold, assigned, transferred, exchanged, or moved to another account. Deleting an account does not restore, reopen, or reassign an allocated slot and may permanently end access to the benefit.</p>
    <h2>Program administration</h2><p>Calorie’d may maintain records needed to verify eligibility, process allocation, prevent duplicate memberships, and address fraud or abuse. These records are handled according to the <a href={legalRoutes.privacy}>Privacy Policy</a>.</p>
    <h2>Contact</h2><p>Founding 100 questions may be sent to {contact}.</p>
  </LegalLayout>
}
