import { Link } from '@tanstack/react-router'
import { Badge } from '@/shared/ui/Badge.component'
import { formatDateTime, formatPrice } from '@/shared/lib/format'
import type { AuctionCardViewModel } from '@/entities/auction/lib/view-model'
import { usePrefetchAuction } from '@/entities/auction/api/hooks'

function tradingTone(status: string): 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent' {
  switch (status) {
    case 'Leading':
    case 'Winner':
    case 'Accepted':
    case 'Confirmed':
      return 'success'
    case 'Losing':
      return 'warning'
    case 'NotParticipating':
      return 'neutral'
    default:
      return 'info'
  }
}

function statusTone(status: string): 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent' {
  switch (status) {
    case 'Auction':
      return 'accent'
    case 'Finished':
      return 'success'
    case 'Canceled':
    case 'Stopped':
      return 'danger'
    default:
      return 'neutral'
  }
}

interface AuctionCardProps {
  vm: AuctionCardViewModel
}

export function AuctionCard({ vm }: AuctionCardProps) {
  const prefetch = usePrefetchAuction()

  return (
    <article
      className="auction-card"
      onMouseEnter={() => prefetch(vm.uuid)}
      onFocus={() => prefetch(vm.uuid)}
    >
      <div className="auction-card__top">
        <div>
          <Link
            to="/auctions/$auctionUuid"
            params={{ auctionUuid: vm.uuid }}
            className="auction-card__title"
            onFocus={() => prefetch(vm.uuid)}
          >
            Заявка {vm.cargoNum}
          </Link>
          <p className="auction-card__route">
            {vm.loadCity} → {vm.unloadCity}
          </p>
        </div>
        <div className="auction-card__badges">
          <Badge tone="accent">{vm.aucTypeLabel}</Badge>
          <Badge tone={statusTone(vm.status)}>{vm.statusLabel}</Badge>
          <Badge tone={tradingTone(vm.tradingStatus)}>{vm.tradingStatusLabel}</Badge>
        </div>
      </div>

      <div className="auction-card__grid">
        <div>
          <span className="muted">Погрузка</span>
          <div>{formatDateTime(vm.loadDate)}</div>
        </div>
        <div>
          <span className="muted">Разгрузка</span>
          <div>{formatDateTime(vm.unloadDate)}</div>
        </div>
        <div>
          <span className="muted">Груз</span>
          <div>
            {vm.cargoName} · {vm.weight} т · {vm.volume} м³ · {vm.bodyType}
          </div>
        </div>
        <div>
          <span className="muted">Цена</span>
          <div className="auction-card__price">{formatPrice(vm.currentPrice)}</div>
          <div className="muted">за км: {formatPrice(vm.pricePerKm)}</div>
        </div>
      </div>

      <div className="auction-card__footer">
        <span className={vm.hasYourBet ? 'chip chip--ok' : 'chip'}>
          {vm.hasYourBet ? 'Моя ставка есть' : 'Моей ставки нет'}
        </span>
        <div className="auction-card__actions">
          <Link
            to="/auctions/$auctionUuid"
            params={{ auctionUuid: vm.uuid }}
            className="btn btn--ghost btn--sm"
            onMouseEnter={() => prefetch(vm.uuid)}
          >
            Подробнее
          </Link>
          {vm.primaryAction === 'place' || vm.primaryAction === 'change' ? (
            <Link
              to="/auctions/$auctionUuid/bet"
              params={{ auctionUuid: vm.uuid }}
              className="btn btn--primary btn--sm"
            >
              {vm.primaryActionLabel}
            </Link>
          ) : vm.primaryAction === 'disabled' ? (
            <span className="btn btn--secondary btn--sm btn--disabled">{vm.primaryActionLabel}</span>
          ) : (
            <Link
              to="/auctions/$auctionUuid"
              params={{ auctionUuid: vm.uuid }}
              search={{ tab: 'bets' }}
              className="btn btn--secondary btn--sm"
            >
              {vm.primaryActionLabel}
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
