import { http, HttpResponse, delay } from 'msw'
import { API_BASE_URL } from '@/shared/config/api'
import type { AuctionListRequest, SetBetRequest } from '@/shared/types/auction'
import { auctionsStore } from '../data/auctions-store'

/** Wildcard host so handlers match regardless of localhost vs 127.0.0.1. */
const api = (path: string) => `*${API_BASE_URL}${path}`

export const handlers = [
  http.post(api('/auctions/list'), async ({ request }) => {
    await delay(350)
    let body: AuctionListRequest = {}
    try {
      const text = await request.text()
      if (text) body = JSON.parse(text) as AuctionListRequest
    } catch {
      return HttpResponse.json(
        {
          code: 'validation_failed',
          title: 'Ошибка валидации',
          message: 'Запрос содержит некорректные поля.',
          trace_id: null,
          errors: [{ field: 'body', message: 'Некорректный JSON.', code: 'invalid' }],
        },
        { status: 422, headers: { 'Content-Type': 'application/problem+json' } },
      )
    }

    if (body.per_page != null && body.per_page > 100) {
      return HttpResponse.json(
        {
          code: 'validation_failed',
          title: 'Ошибка валидации',
          message: 'Запрос содержит некорректные поля.',
          trace_id: null,
          errors: [{ field: 'per_page', message: 'Значение должно быть не больше 100.', code: 'max_value' }],
        },
        { status: 422, headers: { 'Content-Type': 'application/problem+json' } },
      )
    }

    return HttpResponse.json(auctionsStore.list(body))
  }),

  http.get(api('/auctions/:auctionUuid'), async ({ params }) => {
    await delay(300)
    const uuid = String(params.auctionUuid)
    const record = auctionsStore.getByUuid(uuid)
    if (!record) {
      return HttpResponse.json(
        {
          code: 'resource_not_found',
          title: 'Не найдено',
          message: 'Аукцион не найден',
          trace_id: null,
        },
        { status: 404, headers: { 'Content-Type': 'application/problem+json' } },
      )
    }
    return HttpResponse.json(record.detail)
  }),

  http.get(api('/auctions/:auctionUuid/bets'), async ({ params, request }) => {
    await delay(250)
    const uuid = String(params.auctionUuid)
    const url = new URL(request.url)
    const allParam = url.searchParams.get('all')
    const all = allParam == null ? null : allParam === 'true'

    const record = auctionsStore.getByUuid(uuid)
    if (!record) {
      return HttpResponse.json(
        {
          code: 'resource_not_found',
          title: 'Не найдено',
          message: 'Аукцион не найден',
          trace_id: null,
        },
        { status: 404, headers: { 'Content-Type': 'application/problem+json' } },
      )
    }

    return HttpResponse.json(auctionsStore.getBets(uuid, all))
  }),

  http.post(api('/auctions/:auctionUuid/bets'), async ({ params, request }) => {
    await delay(400)
    const uuid = String(params.auctionUuid)
    let body: SetBetRequest
    try {
      body = (await request.json()) as SetBetRequest
    } catch {
      return HttpResponse.json(
        {
          code: 'validation_failed',
          title: 'Ошибка валидации',
          message: 'Запрос содержит некорректные поля.',
          trace_id: null,
          errors: [{ field: 'price', message: 'Цена обязательна.', code: 'required' }],
        },
        { status: 422, headers: { 'Content-Type': 'application/problem+json' } },
      )
    }

    const result = auctionsStore.setBet(uuid, Number(body.price))
    if (!result.ok) {
      return HttpResponse.json(result.body, {
        status: result.status,
        headers: { 'Content-Type': 'application/problem+json' },
      })
    }

    return HttpResponse.json({ success: true })
  }),
]
