import { apiFetch } from '@/shared/api/client'
import type {
  AuctionListRequest,
  AuctionListResponseBase,
  AuctionShowResponse,
  BetListResponse,
  SetBetRequest,
} from '@/shared/types/auction'

export const auctionApi = {
  list(request: AuctionListRequest = {}) {
    return apiFetch<AuctionListResponseBase>('/auctions/list', {
      method: 'POST',
      body: JSON.stringify(request),
    })
  },

  getByUuid(auctionUuid: string) {
    return apiFetch<AuctionShowResponse>(`/auctions/${auctionUuid}`)
  },

  listBets(auctionUuid: string, all?: boolean) {
    const query = all == null ? '' : `?all=${all}`
    return apiFetch<BetListResponse>(`/auctions/${auctionUuid}/bets${query}`)
  },

  setBet(auctionUuid: string, body: SetBetRequest) {
    return apiFetch<unknown>(`/auctions/${auctionUuid}/bets`, {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },
}
