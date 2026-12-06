import { describe, expect, it } from 'vitest'
import { goalsToForm, validateGoalForm } from '../src/nutritionGoalForm'

describe('nutrition goal editing', () => {
  it('prefills all goal fields from saved nutrition goals', () => {
    expect(goalsToForm({ calories: 2200, protein: 128, carbohydrates: 310, fat: 76 })).toEqual({ calories: '2200', protein: '128', carbohydrates: '310', fat: '76' })
  })

  it('accepts valid targets and converts them to numbers', () => {
    expect(validateGoalForm({ calories: '2000', protein: '120', carbohydrates: '250', fat: '70' })).toEqual({ errors: {}, values: { calories: 2000, protein: 120, carbohydrates: 250, fat: 70 } })
  })

  it('returns field errors without discarding valid values', () => {
    const result = validateGoalForm({ calories: '', protein: '120', carbohydrates: '9999', fat: '70' })
    expect(result.errors).toEqual({ calories: 'Enter a positive number.', carbohydrates: 'Use a value between 0.01 and 1,000.' })
    expect(result.values).toEqual({ protein: 120, fat: 70 })
  })
})
