import type { AuctionListItem, AuctionShowResponse } from '@/shared/types/auction'
import {
  AUCTION_STATUS_LABELS,
  AUCTION_TYPE_LABELS,
  TRADING_STATUS_LABELS,
} from '@/features/auction-filters/model/search-params'

export type PrimaryActionKind = 'place' | 'change' | 'view-bets' | 'disabled'

export interface AuctionCardViewModel {
  uuid: string
  id: number
  cargoNum: string
  aucType: string
  aucTypeLabel: string
  status: string
  statusLabel: string
  tradingStatus: string
  tradingStatusLabel: string
  loadCity: string
  unloadCity: string
  loadDate: string
  unloadDate: string
  cargoName: string
  weight: number
  volume: number
  bodyType: string
  currentPrice: number | null
  pricePerKm: number | null
  stepHint: string | null
  hasYourBet: boolean
  canSetBet: boolean
  primaryAction: PrimaryActionKind
  primaryActionLabel: string
}

export function mapListItemToCardVm(item: AuctionListItem): AuctionCardViewModel {
  const hasYourBet = Boolean(item.trading.your?.bet)
  const canSetBet = item.trading.can_set_bet
  let primaryAction: PrimaryActionKind = 'disabled'
  let primaryActionLabel = 'Ставка недоступна'

  if (canSetBet && hasYourBet) {
    primaryAction = 'change'
    primaryActionLabel = 'Изменить ставку'
  } else if (canSetBet) {
    primaryAction = 'place'
    primaryActionLabel = 'Сделать ставку'
  } else if (!item.trading.hide_points_address_and_contacts || true) {
    primaryAction = 'view-bets'
    primaryActionLabel = 'Смотреть ставки'
  }

  return {
    uuid: item.main.order_uid,
    id: item.main.id,
    cargoNum: item.main.cargo_num,
    aucType: item.main.auc_type,
    aucTypeLabel: AUCTION_TYPE_LABELS[item.main.auc_type] ?? item.main.auc_type,
    status: item.trading.status,
    statusLabel: AUCTION_STATUS_LABELS[item.trading.status] ?? item.trading.status,
    tradingStatus: item.trading.status_mobile,
    tradingStatusLabel: TRADING_STATUS_LABELS[item.trading.status_mobile] ?? item.trading.status_mobile,
    loadCity: item.route.load.city,
    unloadCity: item.route.unload.city,
    loadDate: item.route.load.date,
    unloadDate: item.route.unload.date,
    cargoName: item.cargo.name,
    weight: item.cargo.weight,
    volume: item.cargo.volume,
    bodyType: item.cargo.body_type,
    currentPrice: item.trading.price?.current ?? null,
    pricePerKm: item.main.price_per_km,
    stepHint: null,
    hasYourBet,
    canSetBet,
    primaryAction,
    primaryActionLabel,
  }
}

export function mapDetailPrimaryAction(detail: AuctionShowResponse): {
  kind: PrimaryActionKind
  label: string
} {
  const hasYourBet = detail.trading.your.bet
  if (detail.trading.can_set_bet && hasYourBet) {
    return { kind: 'change', label: 'Изменить ставку' }
  }
  if (detail.trading.can_set_bet) {
    return { kind: 'place', label: 'Сделать ставку' }
  }
  if (detail.trading.hide_bets_history) {
    return { kind: 'disabled', label: 'История ставок скрыта' }
  }
  return { kind: 'view-bets', label: 'Смотреть ставки' }
}
