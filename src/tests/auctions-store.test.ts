import { beforeEach, describe, expect, it } from 'vitest'
import { auctionsStore } from '@/shared/mocks/data/auctions-store'

describe('auctionsStore mutations', () => {
  beforeEach(() => {
    auctionsStore.reset()
  })

  it('lists auctions with pagination meta', () => {
    const result = auctionsStore.list({ page: 1, per_page: 5 })
    expect(result.data).toHaveLength(5)
    expect(result.meta.per_page).toBe(5)
    expect(result.meta.total).toBeGreaterThan(5)
  })

  it('filters by cargo_num and load_city', () => {
    const result = auctionsStore.list({ cargo_num: '00000001059', load_city: 'Пермь' })
    expect(result.data).toHaveLength(1)
    expect(result.data[0].main.cargo_num).toBe('00000001059')
  })

  it('updates price and user status after setBet', () => {
    const listBefore = auctionsStore.list({ cargo_num: '00000001059' })
    const uuid = listBefore.data[0].main.order_uid
    const detailBefore = auctionsStore.getByUuid(uuid)!
    const available = detailBefore.detail.trading.price.available ?? 29000

    const result = auctionsStore.setBet(uuid, available)
    expect(result.ok).toBe(true)

    const detailAfter = auctionsStore.getByUuid(uuid)!
    expect(detailAfter.detail.trading.your.bet).toBe(true)
    expect(detailAfter.detail.trading.your.last_bet_with_vat).toBe(available)
    expect(detailAfter.detail.trading.is_bidder).toBe(true)
    expect(['Leading', 'Losing']).toContain(detailAfter.detail.trading.status_mobile)
    expect(detailAfter.list.trading.price?.current).toBe(available)

    const bets = auctionsStore.getBets(uuid, true)
    expect(bets?.bets.some((b) => b.price_with_vat === available)).toBe(true)
  })

  it('returns 422 for invalid price', () => {
    const uuid = auctionsStore.list({ cargo_num: '00000001059' }).data[0].main.order_uid
    const result = auctionsStore.setBet(uuid, 0)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.status).toBe(422)
    }
  })
})
