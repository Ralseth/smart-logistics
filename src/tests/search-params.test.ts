import { describe, expect, it } from 'vitest'
import {
  buildAuctionListRequest,
  parseAuctionsSearch,
  toApiDateTime,
} from '@/features/auction-filters/model/search-params'

describe('parseAuctionsSearch', () => {
  it('applies safe defaults for empty input', () => {
    const result = parseAuctionsSearch({})
    expect(result.page).toBe(1)
    expect(result.per_page).toBe(10)
    expect(result.cargo_num).toBeUndefined()
  })

  it('parses csv enums and booleans with fallbacks', () => {
    const result = parseAuctionsSearch({
      page: '2',
      status: 'Leading,Losing,NotARealStatus',
      auc_type: 'Down,Up',
      statuses: '2,8',
      is_available: 'true',
      is_bidder: 'false',
      current_price_from: '1000',
      cargo_num: ' 00059 ',
    })

    expect(result.page).toBe(2)
    expect(result.status).toEqual(['Leading', 'Losing'])
    expect(result.auc_type).toEqual(['Down', 'Up'])
    expect(result.statuses).toEqual([2, 8])
    expect(result.is_available).toBe(true)
    expect(result.is_bidder).toBe(false)
    expect(result.current_price_from).toBe(1000)
    expect(result.cargo_num).toBe('00059')
  })

  it('falls back on completely invalid page values', () => {
    const result = parseAuctionsSearch({ page: 'abc', per_page: '0' })
    expect(result.page).toBe(1)
    expect(result.per_page).toBe(10)
  })
})

describe('buildAuctionListRequest', () => {
  it('maps UI search params to OpenAPI request body', () => {
    const request = buildAuctionListRequest({
      page: 2,
      per_page: 20,
      cargo_num: '00000001059',
      status: ['Leading'],
      statuses: [2],
      auc_type: ['Down'],
      load_city: 'Пермь',
      unload_city: 'Москва',
      load_date_from: '2026-07-01',
      load_date_to: '2026-07-31',
      is_available: true,
      is_bidder: false,
      current_price_from: 10000,
      current_price_to: 50000,
    })

    expect(request).toMatchObject({
      page: 2,
      per_page: 20,
      cargo_num: '00000001059',
      status: ['Leading'],
      statuses: [2],
      auc_type: ['Down'],
      load_city: 'Пермь',
      unload_city: 'Москва',
      is_available: true,
      is_bidder: false,
      current_price_from: 10000,
      current_price_to: 50000,
    })
    expect(request.load_date_from).toBe(toApiDateTime('2026-07-01', false))
    expect(request.load_date_to).toBe(toApiDateTime('2026-07-31', true))
  })

  it('omits empty optional filters', () => {
    const request = buildAuctionListRequest({
      page: 1,
      per_page: 10,
      cargo_num: undefined,
      status: undefined,
      statuses: undefined,
      auc_type: undefined,
      load_city: undefined,
      unload_city: undefined,
      load_date_from: undefined,
      load_date_to: undefined,
      is_available: undefined,
      is_bidder: undefined,
      current_price_from: undefined,
      current_price_to: undefined,
    })

    expect(request).toEqual({ page: 1, per_page: 10 })
  })
})
