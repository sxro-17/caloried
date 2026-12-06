import { nutritionGoalLimits, type NutritionGoals } from './settingsData'

export type GoalField = keyof NutritionGoals
export type GoalForm = Record<GoalField, string>
export type GoalErrors = Partial<Record<GoalField, string>>

export const goalFields: GoalField[] = ['calories', 'protein', 'carbohydrates', 'fat']
export const goalLabels: Record<GoalField, string> = {
  calories: 'Daily calorie target',
  protein: 'Protein target',
  carbohydrates: 'Carbohydrate target',
  fat: 'Fat target',
}
export const goalUnits: Record<GoalField, string> = { calories: 'kcal', protein: 'g', carbohydrates: 'g', fat: 'g' }

export function goalsToForm(goals: NutritionGoals): GoalForm {
  return { calories: String(goals.calories), protein: String(goals.protein), carbohydrates: String(goals.carbohydrates), fat: String(goals.fat) }
}

export function validateGoalForm(form: GoalForm) {
  const errors: GoalErrors = {}
  const values = {} as NutritionGoals
  goalFields.forEach((field) => {
    const value = Number(form[field])
    const limits = nutritionGoalLimits[field]
    if (!form[field].trim() || !Number.isFinite(value) || value <= 0) errors[field] = 'Enter a positive number.'
    else if (value < limits.min || value > limits.max) errors[field] = `Use a value between ${limits.min} and ${limits.max.toLocaleString()}.`
    else values[field] = value
  })
  return { errors, values }
}
