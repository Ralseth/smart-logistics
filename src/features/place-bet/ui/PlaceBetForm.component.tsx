import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import {
  createSetBetSchema,
  type SetBetFormValues,
} from '@/features/place-bet/model/set-bet-schema'
import { useSetBetMutation } from '@/features/place-bet/model/use-set-bet'
import type { AuctionShowResponse } from '@/shared/types/auction'
import { TextField } from '@/shared/ui/Field.component'
import { Button } from '@/shared/ui/Button.component'
import { formatPrice } from '@/shared/lib/format'
import { ApiError } from '@/shared/api/client'
import type { ValidationProblem } from '@/shared/types/auction'

interface PlaceBetFormProps {
  auctionUuid: string
  detail: AuctionShowResponse
}

export function PlaceBetForm({ auctionUuid, detail }: PlaceBetFormProps) {
  const navigate = useNavigate()
  const mutation = useSetBetMutation(auctionUuid)
  const price = detail.trading.price

  const schema = useMemo(
    () =>
      createSetBetSchema({
        min: price.min,
        max: price.max,
        step: price.step,
        available: price.available,
      }),
    [price.min, price.max, price.step, price.available],
  )

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SetBetFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      price: price.available ?? price.current ?? undefined,
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync(values.price)
      void navigate({
        to: '/auctions/$auctionUuid',
        params: { auctionUuid },
        search: { tab: 'bets' },
      })
    } catch (error) {
      if (error instanceof ApiError && error.isValidation) {
        const body = error.body as ValidationProblem
        const priceError = body.errors?.find((e) => e.field === 'price')
        if (priceError) {
          setError('price', { message: priceError.message })
        }
      }
    }
  })

  if (!detail.trading.can_set_bet) {
    return (
      <div className="panel">
        <h2>Ставка недоступна</h2>
        <p className="muted">
          Установка ставки запрещена (`trading.can_set_bet = false`). Можно просмотреть детали аукциона.
        </p>
        <Button
          variant="secondary"
          onClick={() =>
            void navigate({ to: '/auctions/$auctionUuid', params: { auctionUuid } })
          }
        >
          К карточке аукциона
        </Button>
      </div>
    )
  }

  return (
    <form className="panel place-bet-form" onSubmit={onSubmit} noValidate>
      <h2>{detail.trading.your.bet ? 'Изменить ставку' : 'Сделать ставку'}</h2>
      <p className="muted">Заявка {detail.main.cargo_num}</p>

      <div className="place-bet-form__hints">
        <div>
          <span className="muted">Текущая цена</span>
          <div>{formatPrice(price.current)}</div>
        </div>
        <div>
          <span className="muted">Доступная цена</span>
          <div>{formatPrice(price.available)}</div>
        </div>
        <div>
          <span className="muted">Шаг</span>
          <div>{formatPrice(price.step)}</div>
        </div>
        <div>
          <span className="muted">Min / Max</span>
          <div>
            {formatPrice(price.min)} / {formatPrice(price.max)}
          </div>
        </div>
      </div>

      <TextField
        label="Цена ставки (с НДС)"
        type="number"
        step={price.step ?? 1}
        min={price.min ?? 1}
        max={price.max ?? undefined}
        error={errors.price?.message}
        hint={
          price.available != null
            ? `Рекомендуемая доступная цена: ${formatPrice(price.available)}`
            : undefined
        }
        {...register('price', { valueAsNumber: true })}
      />

      <div className="place-bet-form__actions">
        <Button
          type="button"
          variant="ghost"
          onClick={() =>
            void navigate({ to: '/auctions/$auctionUuid', params: { auctionUuid } })
          }
        >
          Отмена
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Отправка…' : 'Подтвердить ставку'}
        </Button>
      </div>
    </form>
  )
}
