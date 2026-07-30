import { describe, expect, it } from 'vitest'
import { createSetBetSchema } from '@/features/place-bet/model/set-bet-schema'

describe('createSetBetSchema', () => {
  it('requires price > 0', () => {
    const schema = createSetBetSchema()
    expect(schema.safeParse({ price: 0 }).success).toBe(false)
    expect(schema.safeParse({ price: -1 }).success).toBe(false)
    expect(schema.safeParse({ price: 1000 }).success).toBe(true)
  })

  it('validates min/max/step constraints', () => {
    const schema = createSetBetSchema({
      min: 20000,
      max: 30000,
      step: 500,
      available: 29000,
    })

    expect(schema.safeParse({ price: 19000 }).success).toBe(false)
    expect(schema.safeParse({ price: 31000 }).success).toBe(false)
    expect(schema.safeParse({ price: 29250 }).success).toBe(false)
    expect(schema.safeParse({ price: 29000 }).success).toBe(true)
    expect(schema.safeParse({ price: 28500 }).success).toBe(true)
  })
})
