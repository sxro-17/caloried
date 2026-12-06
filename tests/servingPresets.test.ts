import { describe, expect, it } from 'vitest'
import { cupServingPresets } from '../src/servingPresets'
import { isValidFoodEntry } from '../src/dataValidation'

describe('cup serving presets', () => {
  it('provides the approved fractional and whole-cup values', () => {
    expect(cupServingPresets.map((preset) => preset.label)).toEqual(['¼ cup', '⅓ cup', '½ cup', '¾ cup', '1 cup', '1½ cups', '2 cups'])
    expect(cupServingPresets.map((preset) => Number(preset.value))).toEqual([0.25, 0.3333333333, 0.5, 0.75, 1, 1.5, 2])
  })

  it('keeps fractional cup values valid without changing calorie semantics', () => {
    const entry = { id: 'fractional-cup', date: '2026-12-05', foodName: 'Soup', mealCategory: 'Lunch', servingSize: Number(cupServingPresets[1].value), servingUnit: 'cups', calories: 180, protein: null, carbohydrates: null, fat: null }
    expect(isValidFoodEntry(entry)).toBe(true)
    expect(entry.calories).toBe(180)
  })
})
