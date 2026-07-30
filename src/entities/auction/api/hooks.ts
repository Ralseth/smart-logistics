import { useQuery, useQueryClient } from '@tanstack/react-query'
import { auctionApi } from '@/entities/auction/api/auction-api'
import { auctionKeys } from '@/entities/auction/api/query-keys'
import type { AuctionListRequest } from '@/shared/types/auction'

export function useAuctionsList(request: AuctionListRequest) {
  return useQuery({
    queryKey: auctionKeys.list(request),
    queryFn: () => auctionApi.list(request),
  })
}

export function useAuctionDetail(uuid: string) {
  return useQuery({
    queryKey: auctionKeys.detail(uuid),
    queryFn: () => auctionApi.getByUuid(uuid),
    enabled: Boolean(uuid),
  })
}

export function useAuctionBets(uuid: string, all = true) {
  return useQuery({
    queryKey: auctionKeys.bets(uuid, all),
    queryFn: () => auctionApi.listBets(uuid, all),
    enabled: Boolean(uuid),
  })
}

export function usePrefetchAuction() {
  const queryClient = useQueryClient()

  return (uuid: string) => {
    void queryClient.prefetchQuery({
      queryKey: auctionKeys.detail(uuid),
      queryFn: () => auctionApi.getByUuid(uuid),
      staleTime: 30_000,
    })
  }
}
