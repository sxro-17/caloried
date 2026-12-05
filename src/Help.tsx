import { useState } from 'react'
import DashboardSidebar from './DashboardSidebar'
import './Help.css'

const faqs = [
  {
    question: 'How do I add a food entry?',
    answer: 'Open Food Log, choose the meal you want to update, and select Add Food. Enter the food details, including calories and optional macros for the selected serving amount, then save the entry. The food will be included in that date’s meal and daily totals.',
  },
  {
    question: 'How do I edit or delete a food entry?',
    answer: 'In Food Log, open the three-dot menu beside an entry. Choose Edit to update its details, or choose Delete and confirm when prompted. Your totals update automatically after either action.',
  },
  {
    question: 'How do I change my daily nutrition goals?',
    answer: 'Open Settings from the sidebar, update your calorie or macro goals, and select Save Goals. The updated goals are used across your Dashboard, Food Log, History, and Profile.',
  },
  {
    question: 'How do I view previous meals through History?',
    answer: 'Open History from the sidebar to see your last seven days. Select a daily record to open Food Log for that specific date and review the meals logged there.',
  },
  {
    question: 'How does localStorage save my information?',
    answer: 'Guest food entries, profile details, and nutrition goals stay in this browser’s localStorage. When you are signed in, your account data synchronizes through your account instead.',
  },
  {
    question: 'Why does my data not synchronize across devices?',
    answer: 'Guest-mode information is stored only in the browser you are using. Signed-in account data can synchronize through your account, while guest data remains isolated until you choose to import it.',
  },
  {
    question: 'Does Calorie’d look up nutrition automatically?',
    answer: 'No. Calorie’d is a manual nutrition tracking tool. Enter the calories and optional macros for the serving amount you selected; Calorie’d calculates totals and progress from those values.',
  },
]

function Help() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  return (
    <div className="dashboard-shell">
      <DashboardSidebar active="help" />
      <main className="dashboard-main help-main">
        <header className="help-header">
          <p className="dashboard-kicker">We’re here to help</p>
          <h1>Help Center</h1>
          <p>Find quick answers about using Calorie’d and keeping your nutrition information organized.</p>
        </header>

        <section className="help-card" aria-labelledby="faq-heading">
          <div className="help-section-heading">
            <p className="dashboard-kicker">Common questions</p>
            <h2 id="faq-heading">Frequently Asked Questions</h2>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index
              const answerId = `faq-answer-${index}`
              return (
                <div className={`faq-item ${isOpen ? 'open' : ''}`} key={faq.question}>
                  <button className="faq-question" type="button" aria-expanded={isOpen} aria-controls={answerId} onClick={() => setOpenFaq(isOpen ? null : index)}>
                    <span>{faq.question}</span>
                    <span className="faq-icon" aria-hidden="true">+</span>
                  </button>
                  <div className="faq-answer" id={answerId} hidden={!isOpen}>
                    <p>{faq.answer}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="good-to-know" aria-labelledby="good-to-know-heading">
          <div className="good-to-know-mark" aria-hidden="true">i</div>
          <div><p className="dashboard-kicker">A helpful reminder</p><h2 id="good-to-know-heading">Good to Know</h2><p>Nutrition information is entered manually, so check serving sizes and nutrition values for accuracy before saving an entry.</p></div>
        </section>
        <section className="help-card help-legal-card" aria-labelledby="help-legal-heading"><div className="help-section-heading"><p className="dashboard-kicker">Legal &amp; Privacy</p><h2 id="help-legal-heading">Information and service terms</h2></div><p>Review the information Calorie’d handles, your privacy rights, and the terms for using the service.</p><nav className="legal-nav-rows" aria-label="Legal information"><a className="legal-nav-row" href="/privacy"><span className="legal-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3.5h9l3 3V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><path d="M14 3.5V7h4M8 11h8M8 15h6" /></svg></span><span className="legal-nav-copy"><strong>Privacy Policy</strong><span>How Calorie’d handles your information and privacy rights.</span></span><svg className="legal-nav-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></a><a className="legal-nav-row" href="/terms"><span className="legal-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3.5h9l3 3V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><path d="M14 3.5V7h4M8 11h8M8 15h8" /></svg></span><span className="legal-nav-copy"><strong>Terms of Service</strong><span>The terms that apply when you use Calorie’d.</span></span><svg className="legal-nav-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></a><a className="legal-nav-row" href="/founding-terms"><span className="legal-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" /></svg></span><span className="legal-nav-copy"><strong>Founding 100 Terms</strong><span>Membership eligibility, allocation, and lifetime benefits.</span></span><svg className="legal-nav-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></a></nav></section>
      </main>
    </div>
  )
}

export default Help
