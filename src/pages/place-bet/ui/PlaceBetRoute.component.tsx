import { useParams } from '@tanstack/react-router'
import { PlaceBetPage } from '@/pages/place-bet/ui/PlaceBetPage.component'

export function PlaceBetRoute() {
  const { auctionUuid } = useParams({ from: '/auctions/$auctionUuid/bet' })
  return <PlaceBetPage auctionUuid={auctionUuid} />
}
