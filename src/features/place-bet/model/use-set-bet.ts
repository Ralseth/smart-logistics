import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { auctionApi } from '@/entities/auction/api/auction-api'
import { auctionKeys } from '@/entities/auction/api/query-keys'
import { ApiError } from '@/shared/api/client'
import type { ValidationProblem } from '@/shared/types/auction'

export function useSetBetMutation(auctionUuid: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (price: number) => auctionApi.setBet(auctionUuid, { price }),
    onSuccess: async () => {
      toast.success('Ставка принята')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: auctionKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: auctionKeys.detail(auctionUuid) }),
        queryClient.invalidateQueries({ queryKey: auctionKeys.bets(auctionUuid, true) }),
        queryClient.invalidateQueries({ queryKey: auctionKeys.bets(auctionUuid, false) }),
      ])
    },
    onError: (error: unknown) => {
      if (error instanceof ApiError && error.isValidation) {
        const body = error.body as ValidationProblem
        const fieldMsg = body.errors?.[0]?.message
        toast.error(fieldMsg ?? body.message)
        return
      }
      if (error instanceof ApiError) {
        toast.error(error.body.message)
        return
      }
      toast.error('Не удалось установить ставку')
    },
  })
}
