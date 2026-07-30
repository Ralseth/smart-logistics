import { z } from 'zod'
import type { AuctionListRequest, AuctionStatus, TradingStatus } from '@/shared/types/auction'
import { DEFAULT_PER_PAGE } from '@/shared/config/api'

const tradingStatusEnum = z.enum([
  'NotParticipating',
  'Leading',
  'Losing',
  'OnPending',
  'Confirmed',
  'ChoosingWinner',
  'Winner',
  'Accepted',
  'Unknown',
])

const auctionTypeEnum = z.enum(['Request', 'Up', 'Down', 'FixPrice'])

const boolFromSearch = z
  .union([z.boolean(), z.literal('true'), z.literal('false'), z.literal('1'), z.literal('0')])
  .optional()
  .transform((v) => {
    if (v === undefined) return undefined
    if (typeof v === 'boolean') return v
    return v === 'true' || v === '1'
  })

const numberFromSearch = z
  .union([z.number(), z.string()])
  .optional()
  .transform((v) => {
    if (v === undefined || v === '') return undefined
    const n = typeof v === 'number' ? v : Number(v)
    return Number.isFinite(n) ? n : undefined
  })

const csvNumbers = z
  .union([z.array(z.number()), z.string(), z.array(z.string())])
  .optional()
  .transform((v) => {
    if (v === undefined || v === '') return undefined
    const parts = Array.isArray(v) ? v : String(v).split(',')
    const nums = parts.map((p) => Number(p)).filter((n) => Number.isFinite(n))
    return nums.length ? nums : undefined
  })

const csvStrings = <T extends string>(allowed: readonly T[]) =>
  z
    .union([z.array(z.string()), z.string()])
    .optional()
    .transform((v) => {
      if (v === undefined || v === '') return undefined
      const parts = Array.isArray(v) ? v : String(v).split(',')
      const filtered = parts.filter((p): p is T => (allowed as readonly string[]).includes(p))
      return filtered.length ? filtered : undefined
    })

export const auctionsSearchSchema = z.object({
  page: numberFromSearch.transform((v) => (v && v > 0 ? Math.floor(v) : 1)),
  per_page: numberFromSearch.transform((v) => {
    if (!v || v < 1) return DEFAULT_PER_PAGE
    return Math.min(100, Math.floor(v))
  }),
  cargo_num: z.string().optional().transform((v) => v?.trim() || undefined),
  status: csvStrings(tradingStatusEnum.options).catch(undefined),
  statuses: csvNumbers.catch(undefined),
  auc_type: csvStrings(auctionTypeEnum.options).catch(undefined),
  load_city: z.string().optional().transform((v) => v?.trim() || undefined),
  unload_city: z.string().optional().transform((v) => v?.trim() || undefined),
  load_date_from: z.string().optional().transform((v) => v?.trim() || undefined),
  load_date_to: z.string().optional().transform((v) => v?.trim() || undefined),
  is_available: boolFromSearch.catch(undefined),
  is_bidder: boolFromSearch.catch(undefined),
  current_price_from: numberFromSearch.catch(undefined),
  current_price_to: numberFromSearch.catch(undefined),
})

export type AuctionsSearchParams = z.infer<typeof auctionsSearchSchema>

export const defaultAuctionsSearch: AuctionsSearchParams = {
  page: 1,
  per_page: DEFAULT_PER_PAGE,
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
}

export function parseAuctionsSearch(raw: Record<string, unknown>): AuctionsSearchParams {
  const result = auctionsSearchSchema.safeParse(raw)
  if (result.success) return result.data
  return { ...defaultAuctionsSearch }
}

/** Build OpenAPI AuctionListRequest from validated UI search params. */
export function buildAuctionListRequest(search: AuctionsSearchParams): AuctionListRequest {
  const request: AuctionListRequest = {
    page: search.page,
    per_page: search.per_page,
  }

  if (search.cargo_num) request.cargo_num = search.cargo_num
  if (search.status?.length) request.status = search.status as TradingStatus[]
  if (search.statuses?.length) request.statuses = search.statuses
  if (search.auc_type?.length) request.auc_type = search.auc_type
  if (search.load_city) request.load_city = search.load_city
  if (search.unload_city) request.unload_city = search.unload_city
  if (search.load_date_from) request.load_date_from = toApiDateTime(search.load_date_from, false)
  if (search.load_date_to) request.load_date_to = toApiDateTime(search.load_date_to, true)
  if (typeof search.is_available === 'boolean') request.is_available = search.is_available
  if (typeof search.is_bidder === 'boolean') request.is_bidder = search.is_bidder
  if (search.current_price_from != null) request.current_price_from = search.current_price_from
  if (search.current_price_to != null) request.current_price_to = search.current_price_to

  return request
}

/** Convert date input (YYYY-MM-DD) to ISO-8601 with offset as required by OpenAPI. */
export function toApiDateTime(value: string, endOfDay: boolean): string {
  if (/T/.test(value)) return value
  const time = endOfDay ? '23:59:59' : '00:00:00'
  return `${value}T${time}+03:00`
}

export function searchParamsToUrlRecord(search: AuctionsSearchParams): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {
    page: search.page !== 1 ? String(search.page) : undefined,
    per_page: search.per_page !== DEFAULT_PER_PAGE ? String(search.per_page) : undefined,
    cargo_num: search.cargo_num,
    status: search.status?.join(','),
    statuses: search.statuses?.join(','),
    auc_type: search.auc_type?.join(','),
    load_city: search.load_city,
    unload_city: search.unload_city,
    load_date_from: search.load_date_from,
    load_date_to: search.load_date_to,
    is_available: typeof search.is_available === 'boolean' ? String(search.is_available) : undefined,
    is_bidder: typeof search.is_bidder === 'boolean' ? String(search.is_bidder) : undefined,
    current_price_from:
      search.current_price_from != null ? String(search.current_price_from) : undefined,
    current_price_to: search.current_price_to != null ? String(search.current_price_to) : undefined,
  }
  return out
}

export const AUCTION_STATUS_LABELS: Record<AuctionStatus, string> = {
  Planning: 'Планирование',
  Auction: 'Торги',
  DeterminateWinner: 'Определение победителя',
  WaitDeal: 'Ожидание сделки',
  InProgress: 'В работе',
  Finished: 'Завершён',
  Stopped: 'Остановлен',
  Canceled: 'Отменён',
  Unknown: 'Неизвестно',
}

export const TRADING_STATUS_LABELS: Record<TradingStatus, string> = {
  NotParticipating: 'Не участвует',
  Leading: 'Лидирует',
  Losing: 'Перебит',
  OnPending: 'На рассмотрении',
  Confirmed: 'Подтверждён',
  ChoosingWinner: 'Выбор победителя',
  Winner: 'Победитель',
  Accepted: 'Принят',
  Unknown: 'Неизвестно',
}

export const AUCTION_TYPE_LABELS: Record<string, string> = {
  Request: 'Request',
  Up: 'Up',
  Down: 'Down',
  FixPrice: 'FixPrice',
  Unknown: 'Unknown',
}

export const AUCTION_STATUS_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 1, label: 'Планирование' },
  { value: 2, label: 'Торги' },
  { value: 3, label: 'Определение победителя' },
  { value: 4, label: 'Ожидание сделки' },
  { value: 5, label: 'В работе' },
  { value: 6, label: 'Завершён' },
  { value: 7, label: 'Остановлен' },
  { value: 8, label: 'Отменён' },
]
