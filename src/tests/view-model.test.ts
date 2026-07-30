import { describe, expect, it } from 'vitest'
import { mapListItemToCardVm, mapDetailPrimaryAction } from '@/entities/auction/lib/view-model'
import type { AuctionListItem, AuctionShowResponse } from '@/shared/types/auction'

function makeListItem(overrides?: {
  canSetBet?: boolean
  hasBet?: boolean
}): AuctionListItem {
  return {
    main: {
      id: 1,
      cargo_num: '0001',
      cargo_date: '2026-07-01T00:00:00',
      auc_type: 'Down',
      order_uid: '3a05d045-0e67-4f85-b20a-000000000001',
      created_at: '2026-07-01T00:00:00',
      priority_sort: 0,
      is_assembly: false,
      price_per_km: 10,
    },
    organizer: {
      subscriber_id: 1,
      organization_id: 1,
      organization_name: 'Org',
      organization_inn: '1',
      organization_kpp: '1',
      is_hide_organization: false,
    },
    route: {
      load: { city: 'A', address: '', date: '2026-07-01T00:00:00', city_gc_id: 1, points_count: 1 },
      unload: { city: 'B', address: '', date: '2026-07-02T00:00:00', city_gc_id: 2, points_count: 1 },
    },
    cargo: {
      name: 'Cargo',
      weight: 1,
      volume: 1,
      body_type: 'тент',
      truck_count: 1,
      is_cargo: true,
      is_international: false,
      containered: false,
      incoterms: null,
      conics: null,
      belts: null,
      adr: null,
      coupling: null,
      air_pass: null,
      low_loader: null,
      additional_load: null,
      temp_from: null,
      temp_to: null,
      loading_types: { side: false, top: false, rear: false, full: false },
      docs: { tir: false, cmr: false, t1: false, med: false },
      car: null,
    },
    trading: {
      status: 'Auction',
      status_mobile: 'NotParticipating',
      start_time: '2026-07-01T00:00:00',
      stop_time: '2026-07-02T00:00:00',
      bid_measurement_type: 'PerRoute',
      can_set_bet: overrides?.canSetBet ?? true,
      allow_counter_bets: true,
      hide_points_address_and_contacts: false,
      direction: null,
      comment: null,
      is_bidder: Boolean(overrides?.hasBet),
      is_available: true,
      is_accredited: true,
      is_favorite: false,
      price: { start: 100, current: 100, current_no_vat: 80 },
      your: { bet: Boolean(overrides?.hasBet), last_bet: overrides?.hasBet ? 100 : null },
      red_bet_with_vat: false,
      red_bet_no_vat: false,
      is_last_bet_with_vat: true,
    },
    payment: {
      form: 'Безналичная с НДС',
      currency_code: '643',
      consignor: null,
      consignee: null,
    },
  }
}

describe('mapListItemToCardVm', () => {
  it('maps place / change / view-bets actions', () => {
    expect(mapListItemToCardVm(makeListItem({ canSetBet: true, hasBet: false })).primaryAction).toBe(
      'place',
    )
    expect(mapListItemToCardVm(makeListItem({ canSetBet: true, hasBet: true })).primaryAction).toBe(
      'change',
    )
    expect(mapListItemToCardVm(makeListItem({ canSetBet: false, hasBet: false })).primaryAction).toBe(
      'view-bets',
    )
  })
})

describe('mapDetailPrimaryAction', () => {
  it('disables action when bets history is hidden and bet cannot be set', () => {
    const detail = {
      trading: {
        can_set_bet: false,
        hide_bets_history: true,
        your: { bet: false },
      },
    } as AuctionShowResponse

    expect(mapDetailPrimaryAction(detail)).toEqual({
      kind: 'disabled',
      label: 'История ставок скрыта',
    })
  })
})
