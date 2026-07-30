import { z } from 'zod'

export interface BetPriceConstraints {
  min?: number | null
  max?: number | null
  step?: number | null
  available?: number | null
}

export function createSetBetSchema(constraints: BetPriceConstraints = {}) {
  return z.object({
    price: z
      .number({ error: 'Укажите цену' })
      .gt(0, 'Цена должна быть больше 0')
      .superRefine((value, ctx) => {
        if (constraints.min != null && value < constraints.min) {
          ctx.addIssue({
            code: 'custom',
            message: `Минимальная цена: ${constraints.min}`,
          })
        }
        if (constraints.max != null && value > constraints.max) {
          ctx.addIssue({
            code: 'custom',
            message: `Максимальная цена: ${constraints.max}`,
          })
        }
        if (constraints.step != null && constraints.step > 0) {
          const base = constraints.min ?? constraints.available ?? 0
          const offset = Math.abs(value - base)
          const steps = offset / constraints.step
          if (Math.abs(steps - Math.round(steps)) > 1e-6) {
            ctx.addIssue({
              code: 'custom',
              message: `Цена должна соответствовать шагу ${constraints.step}`,
            })
          }
        }
      }),
  })
}

export type SetBetFormValues = z.infer<ReturnType<typeof createSetBetSchema>>
