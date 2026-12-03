import { describe, expect, it } from 'vitest'
import { calculateFields, calculateFormula } from './formulas'

describe('calculateFormula', () => {
  it('uses arithmetic precedence and parentheses', () => {
    expect(calculateFormula('10 + 4 * 3', {})).toBe(22)
    expect(calculateFormula('(10 + 4) * 3', {})).toBe(42)
  })

  it('uses numeric input values by their field keys', () => {
    expect(calculateFormula('tripMileage * fuelRate / 100', { tripMileage: '120', fuelRate: '21' })).toBe(25.2)
  })

  it('rejects unknown values and division by zero', () => {
    expect(() => calculateFormula('missingValue + 1', {})).toThrow('має містити число')
    expect(() => calculateFormula('1 / 0', {})).toThrow('Неможливо обчислити')
  })
})

describe('calculateFields', () => {
  it('calculates the engine-hours template results', () => {
    const fields = [
      { key: 'finalMileage', kind: 'calculated', formula: 'startMileage + tripMileage' },
      { key: 'fuelUsed', kind: 'calculated', formula: 'tripMileage * fuelRate / 100 + engineHours * engineHourRate' },
      { key: 'remainingFuel', kind: 'calculated', formula: 'startFuel - fuelUsed' }
    ]
    const result = calculateFields(fields, { startMileage: 12, tripMileage: 12, startFuel: 1212, fuelRate: 21, engineHours: 2, engineHourRate: 4 })

    expect(result.finalMileage).toBe(24)
    expect(result.fuelUsed).toBe(10.52)
    expect(result.remainingFuel).toBe(1201.48)
  })

  it('supports calculated fields that use another calculated field', () => {
    const fields = [
      { key: 'fuelUsed', kind: 'calculated', formula: 'tripMileage * rate / 100' },
      { key: 'remainingFuel', kind: 'calculated', formula: 'startFuel - fuelUsed' }
    ]
    expect(calculateFields(fields, { tripMileage: 100, rate: 20, startFuel: 60 })).toMatchObject({ fuelUsed: 20, remainingFuel: 40 })
  })

  it('adds refueled fuel to the remaining fuel calculation', () => {
    const fields = [{ key: 'remainingFuel', kind: 'calculated', formula: 'startFuel + refueledFuel - fuelUsed' }]
    expect(calculateFields(fields, { startFuel: 40, refueledFuel: 25, fuelUsed: 18 })).toMatchObject({ remainingFuel: 47 })
  })
})
