import { useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { AuctionDetailPage } from '@/pages/auction-detail/ui/AuctionDetailPage.component'

export function AuctionDetailRoute() {
  const { auctionUuid } = useParams({ from: '/auctions/$auctionUuid' })
  const { tab } = useSearch({ from: '/auctions/$auctionUuid' })
  const navigate = useNavigate({ from: '/auctions/$auctionUuid' })

  return (
    <AuctionDetailPage
      auctionUuid={auctionUuid}
      tab={tab ?? 'overview'}
      onTabChange={(next) => {
        void navigate({ search: { tab: next } })
      }}
    />
  )
}
