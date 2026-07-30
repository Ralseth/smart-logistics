import { Link } from '@tanstack/react-router'
import { useAuctionDetail } from '@/entities/auction/api/hooks'
import { PlaceBetForm } from '@/features/place-bet/ui/PlaceBetForm.component'
import { SkeletonList } from '@/shared/ui/Skeleton.component'
import { ErrorState } from '@/shared/ui/StatePanel.component'

interface PlaceBetPageProps {
  auctionUuid: string
}

export function PlaceBetPage({ auctionUuid }: PlaceBetPageProps) {
  const detailQuery = useAuctionDetail(auctionUuid)

  return (
    <div className="page">
      <div className="breadcrumbs">
        <Link to="/">Аукционы</Link>
        <span>/</span>
        <Link to="/auctions/$auctionUuid" params={{ auctionUuid }}>
          Карточка
        </Link>
        <span>/</span>
        <span>Ставка</span>
      </div>

      {detailQuery.isLoading ? <SkeletonList rows={2} /> : null}

      {detailQuery.isError || (!detailQuery.isLoading && !detailQuery.data) ? (
        <ErrorState
          title="Не удалось открыть форму ставки"
          description={
            detailQuery.error instanceof Error ? detailQuery.error.message : 'Аукцион не найден'
          }
        />
      ) : null}

      {detailQuery.data ? (
        <PlaceBetForm auctionUuid={auctionUuid} detail={detailQuery.data} />
      ) : null}
    </div>
  )
}
