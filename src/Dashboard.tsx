import './Dashboard.css'
import { useEffect, useState } from 'react'
import DashboardSidebar from './DashboardSidebar'
import { calculateMealCalories, calculateNutritionTotals, dateKey, getEntriesForDate, mealCategories, type MealCategory } from './foodData'
import { FoodEntriesStatus } from './FoodEntriesStatus'
import { useFoodEntries } from './FoodEntriesContext'
import { getInitials } from './profileData'
import { useUserData } from './UserDataContext'
import NutritionGoalsModal from './NutritionGoalsModal'
import { FoundingDashboardPromotion } from './FoundingMemberSection'

function formatNumber(value: number) { return Number.isInteger(value) ? String(value) : value.toFixed(1) }
function formatMacro(value: number | null, completeness: 'empty' | 'complete' | 'partial') { return completeness === 'partial' ? '—' : `${formatNumber(value ?? 0)}g` }
function macroProgress(value: number | null, completeness: 'empty' | 'complete' | 'partial', goal: number) { return completeness === 'complete' && value !== null ? Math.min((value / goal) * 100, 100) : 0 }
function MealIcon({ mealCategory }: { mealCategory: MealCategory }) {
  const icon = mealCategory === 'Breakfast'
    ? <><circle cx="11.5" cy="12.5" r="3.5" /><path d="M3 8c0-3.5 2.5-6 6.5-6 5 0 4.83 3 7.5 5s5 2 5 6c0 4.5-2.5 6.5-7 6.5-2.5 0-2.5 2.5-6 2.5s-7-2-7-5.5c0-3 1.5-3 1.5-5C3.5 10 3 9 3 8" /></>
    : mealCategory === 'Lunch'
      ? <><path d="m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777" /><path d="M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25" /><path d="M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9" /><path d="m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2" /><rect width="20" height="4" x="2" y="11" rx="1" /></>
      : mealCategory === 'Dinner'
        ? <><path d="M11.248 3c.273.1.808.53.747 1.36-.05.83-.938 1.2-.989 2.02-.06.78.333 1.24.727 1.62" /><path d="M16.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.725 1.62" /><path d="M19.5 12 22 6" /><path d="M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z" /><path d="M6.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.735 1.62" /><path d="M7 21h10" /></>
        : <><path d="M11 17h.01" /><path d="M11.496 2c.324-.016.558.292.529.615a4 4 0 0 0 4.235 4.368.713.713 0 0 1 .758.757 4 4 0 0 0 4.366 4.237c.323-.03.63.204.614.527a10 10 0 0 1-2.915 6.566A1 1 0 1 1 4.93 4.918 10 10 0 0 1 11.496 2" /><path d="M12 12h.01" /><path d="M16 16h.01" /><path d="M16 3h.01" /><path d="M21 4h.01" /><path d="M21 8h.01" /><path d="M7 14h.01" /><path d="M9 8h.01" /></>
  return <svg className="meal-icon-svg" viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>
}

function Dashboard() {
  const [now, setNow] = useState(() => new Date())
  const [isGoalsModalOpen, setIsGoalsModalOpen] = useState(false)
  useEffect(() => {
    let timerId: number
    const updateAtNextMinute = () => {
      const delay = Math.max(1000, 60000 - (Date.now() % 60000) + 50)
      timerId = window.setTimeout(() => { setNow(new Date()); updateAtNextMinute() }, delay)
    }
    updateAtNextMinute()
    return () => window.clearTimeout(timerId)
  }, [])
  const { entries, loading: foodLoading, error: foodError, refreshEntries } = useFoodEntries()
  const { profile, nutritionGoals: goals, loading: userDataLoading, error: userDataError, retryUserData } = useUserData()
  if (userDataLoading || !profile || !goals || userDataError) return <div className="dashboard-shell"><DashboardSidebar active="dashboard" /><main className="dashboard-main">{userDataLoading && <p role="status">Loading your profile and nutrition goals…</p>}{userDataError && <div className="storage-warning" role="alert"><span>{userDataError}</span><button type="button" onClick={retryUserData}>Try again</button></div>}{!userDataLoading && !userDataError && (!profile || !goals) && <p className="storage-warning" role="alert">Your account data is unavailable. Please refresh and try again.</p>}</main></div>
  const displayName = profile.displayName.trim() || 'User'
  const dashboardCurrentDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(now)
  const dashboardGreeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const todayEntries = getEntriesForDate(entries, dateKey(now))
  const dailyTotals = calculateNutritionTotals(todayEntries)
  const caloriesRemaining = Math.max(goals.calories - dailyTotals.calories, 0)
  const calorieProgress = Math.min((dailyTotals.calories / goals.calories) * 100, 100)
  const macroProgressValues = { protein: macroProgress(dailyTotals.protein, dailyTotals.macroCompleteness.protein, goals.protein), carbohydrates: macroProgress(dailyTotals.carbohydrates, dailyTotals.macroCompleteness.carbohydrates, goals.carbohydrates), fat: macroProgress(dailyTotals.fat, dailyTotals.macroCompleteness.fat, goals.fat) }

  function mealDetail(mealCategory: MealCategory) {
    const count = todayEntries.filter((entry) => entry.mealCategory === mealCategory).length
    return count === 0 ? 'No foods logged yet.' : `${count} ${count === 1 ? 'item' : 'items'} logged today`
  }

  return (
    <div className="dashboard-shell">
      <DashboardSidebar active="dashboard" />
      <main className="dashboard-main">
        <header className="dashboard-header"><div><p className="dashboard-kicker">Your daily overview</p><h1>{dashboardGreeting}, {displayName}<span>!</span></h1><p className="dashboard-date">{dashboardCurrentDate}</p></div><div className="dashboard-header-side"><FoundingDashboardPromotion /><div className="header-avatar">{getInitials(displayName)}</div></div></header>

        <FoodEntriesStatus loading={foodLoading} error={foodError} onRetry={refreshEntries} />
        {!foodLoading && !foodError && <>
        <section className="summary-grid" aria-label="Daily nutrition summary">
          <article className="summary-card calories-card"><div className="card-heading"><span>Daily Calories</span></div><div className="calories-content"><div className="calorie-ring" style={{ background: `conic-gradient(var(--dashboard-deep) ${calorieProgress}%, #e9efeb 0)` }}><div className="calorie-ring-inner"><strong>{formatNumber(dailyTotals.calories)}</strong><span>of {goals.calories.toLocaleString()} kcal</span></div></div><div className="calories-copy"><strong>{formatNumber(caloriesRemaining)}</strong><span>calories remaining</span></div></div><div className="progress-track"><span style={{ width: `${calorieProgress}%` }} /></div></article>
          <article className="summary-card goal-card"><div className="card-heading"><span>Daily Goal</span><button className="goal-edit-button" type="button" onClick={() => setIsGoalsModalOpen(true)} aria-label="Edit nutrition goals" title="Edit nutrition goals"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5 4 4M5 19l3.3-.7L19.8 6.8a2.1 2.1 0 0 0-3-3L5.3 15.3 5 19Z" /></svg></button></div><strong className="goal-number">{formatNumber(caloriesRemaining)}</strong><span className="goal-label">calories remaining</span><p>{todayEntries.length === 0 ? 'No foods logged today.' : 'You’re doing great today.'}<br />{todayEntries.length === 0 ? 'Add a meal to get started.' : 'Keep it up!'}</p></article>
        </section>

        <section className="macros-section"><div className="section-title-row"><div><p className="dashboard-kicker">Your nutrition breakdown</p><h2>Macros</h2></div><span className="date-label"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>Today</span></div><div className="macro-grid">
          <article className="macro-card"><div className="macro-top"><span className="macro-dot protein" /><span>Protein</span><strong>{formatMacro(dailyTotals.protein, dailyTotals.macroCompleteness.protein)}</strong></div><div className="progress-track"><span className="protein-fill" style={{ width: `${macroProgressValues.protein}%` }} /></div><small>{dailyTotals.macroCompleteness.protein === 'partial' ? 'Incomplete data' : `of ${goals.protein}g goal`}</small></article>
          <article className="macro-card"><div className="macro-top"><span className="macro-dot carbs" /><span>Carbs</span><strong>{formatMacro(dailyTotals.carbohydrates, dailyTotals.macroCompleteness.carbohydrates)}</strong></div><div className="progress-track"><span className="carbs-fill" style={{ width: `${macroProgressValues.carbohydrates}%` }} /></div><small>{dailyTotals.macroCompleteness.carbohydrates === 'partial' ? 'Incomplete data' : `of ${goals.carbohydrates}g goal`}</small></article>
          <article className="macro-card"><div className="macro-top"><span className="macro-dot fats" /><span>Fats</span><strong>{formatMacro(dailyTotals.fat, dailyTotals.macroCompleteness.fat)}</strong></div><div className="progress-track"><span className="fats-fill" style={{ width: `${macroProgressValues.fat}%` }} /></div><small>{dailyTotals.macroCompleteness.fat === 'partial' ? 'Incomplete data' : `of ${goals.fat}g goal`}</small></article>
        </div></section>

        <section className="meals-section"><div className="section-title-row"><div><p className="dashboard-kicker">Keep track of your day</p><h2>Today’s Meals</h2></div><a className="add-food-button" href="/food-log">+ Add Food</a></div><div className="meal-list">{mealCategories.map((mealCategory) => <a className={`meal-row ${mealCategory.toLowerCase()}`} href={`/food-log?meal=${encodeURIComponent(mealCategory)}`} key={mealCategory}><div className="meal-icon"><MealIcon mealCategory={mealCategory} /></div><div className="meal-copy"><strong>{mealCategory}</strong><span>{mealDetail(mealCategory)}</span></div><span className="meal-calories">{formatNumber(calculateMealCalories(todayEntries, mealCategory))} kcal</span><span className="meal-arrow" aria-hidden="true">→</span></a>)}</div></section>
        <NutritionGoalsModal open={isGoalsModalOpen} onClose={() => setIsGoalsModalOpen(false)} />
        </>}
      </main>
    </div>
  )
}

export default Dashboard
