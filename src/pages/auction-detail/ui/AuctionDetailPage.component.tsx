import { Link } from '@tanstack/react-router'
import { useAuctionBets, useAuctionDetail } from '@/entities/auction/api/hooks'
import { mapDetailPrimaryAction } from '@/entities/auction/lib/view-model'
import { AuctionDetailSections } from '@/widgets/auction-detail-sections/ui/AuctionDetailSections.component'
import { BetsList } from '@/widgets/bets-list/ui/BetsList.component'
import { SkeletonList } from '@/shared/ui/Skeleton.component'
import { ErrorState } from '@/shared/ui/StatePanel.component'
import { Button } from '@/shared/ui/Button.component'
import { Badge } from '@/shared/ui/Badge.component'
import {
  AUCTION_STATUS_LABELS,
  AUCTION_TYPE_LABELS,
  TRADING_STATUS_LABELS,
} from '@/features/auction-filters/model/search-params'
import { formatPrice } from '@/shared/lib/format'

interface AuctionDetailPageProps {
  auctionUuid: string
  tab: 'overview' | 'bets'
  onTabChange: (tab: 'overview' | 'bets') => void
}

export function AuctionDetailPage({ auctionUuid, tab, onTabChange }: AuctionDetailPageProps) {
  const detailQuery = useAuctionDetail(auctionUuid)
  const betsQuery = useAuctionBets(auctionUuid, true)

  if (detailQuery.isLoading) {
    return (
      <div className="page">
        <SkeletonList rows={3} />
      </div>
    )
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <div className="page">
        <ErrorState
          title="Аукцион не найден"
          description={
            detailQuery.error instanceof Error
              ? detailQuery.error.message
              : 'Проверьте ссылку или вернитесь к списку'
          }
          actionLabel="К списку"
          onAction={() => {
            window.location.href = '/'
          }}
        />
      </div>
    )
  }

  const detail = detailQuery.data
  const action = mapDetailPrimaryAction(detail)
  const hideBets = detail.trading.hide_bets_history || Boolean(detail.hide_bets_history)

  return (
    <div className="page">
      <div className="breadcrumbs">
        <Link to="/">Аукционы</Link>
        <span>/</span>
        <span>{detail.main.cargo_num}</span>
      </div>

      <header className="page-header page-header--detail">
        <div>
          <p className="eyebrow">Детальная карточка</p>
          <h1>Заявка {detail.main.cargo_num}</h1>
          <div className="chip-row">
            <Badge tone="accent">{AUCTION_TYPE_LABELS[detail.main.auc_type]}</Badge>
            <Badge>{AUCTION_STATUS_LABELS[detail.trading.status]}</Badge>
            <Badge tone="info">{TRADING_STATUS_LABELS[detail.trading.status_mobile]}</Badge>
            <Badge tone={detail.trading.your.bet ? 'success' : 'neutral'}>
              {detail.trading.your.bet ? 'Моя ставка есть' : 'Моей ставки нет'}
            </Badge>
          </div>
          <p className="page-header__subtitle">
            Текущая цена: {formatPrice(detail.trading.price.current)} · доступная:{' '}
            {formatPrice(detail.trading.price.available)}
          </p>
        </div>
        <div className="page-header__actions">
          {action.kind === 'place' || action.kind === 'change' ? (
            <Link
              to="/auctions/$auctionUuid/bet"
              params={{ auctionUuid }}
              className="btn btn--primary"
            >
              {action.label}
            </Link>
          ) : (
            <Button disabled variant="secondary">
              {action.label}
            </Button>
          )}
        </div>
      </header>

      <div className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          className={tab === 'overview' ? 'tabs__item tabs__item--active' : 'tabs__item'}
          aria-selected={tab === 'overview'}
          onClick={() => onTabChange('overview')}
        >
          Обзор
        </button>
        <button
          type="button"
          role="tab"
          className={tab === 'bets' ? 'tabs__item tabs__item--active' : 'tabs__item'}
          aria-selected={tab === 'bets'}
          onClick={() => onTabChange('bets')}
        >
          Ставки
        </button>
      </div>

      {tab === 'overview' ? <AuctionDetailSections detail={detail} /> : null}

      {tab === 'bets' ? (
        <section className="panel">
          <div className="panel__head">
            <h2>История ставок</h2>
            {!hideBets ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => void betsQuery.refetch()}
                disabled={betsQuery.isFetching}
              >
                Обновить
              </Button>
            ) : null}
          </div>
          {betsQuery.isLoading ? <SkeletonList rows={2} /> : null}
          {betsQuery.isError ? (
            <ErrorState
              title="Не удалось загрузить ставки"
              description={
                betsQuery.error instanceof Error ? betsQuery.error.message : 'Ошибка запроса'
              }
              actionLabel="Повторить"
              onAction={() => void betsQuery.refetch()}
            />
          ) : null}
          {!betsQuery.isLoading && !betsQuery.isError ? (
            <BetsList bets={betsQuery.data?.bets ?? []} hidden={hideBets} />
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
