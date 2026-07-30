import type { AuctionShowResponse } from '@/shared/types/auction'
import { Badge } from '@/shared/ui/Badge.component'
import { formatDateTime, formatNumber, formatPrice } from '@/shared/lib/format'
import {
  AUCTION_STATUS_LABELS,
  AUCTION_TYPE_LABELS,
  TRADING_STATUS_LABELS,
} from '@/features/auction-filters/model/search-params'

interface DetailSectionsProps {
  detail: AuctionShowResponse
}

export function AuctionDetailSections({ detail }: DetailSectionsProps) {
  const hideContacts = detail.trading.hide_points_address_and_contacts
  const hideCargoPrice = detail.trading.no_view_cargo_price

  return (
    <div className="detail-sections">
      <section className="panel">
        <h2>Основное</h2>
        <div className="kv-grid">
          <div>
            <span className="muted">Номер заявки</span>
            <div>{detail.main.cargo_num}</div>
          </div>
          <div>
            <span className="muted">Тип</span>
            <div>
              <Badge tone="accent">{AUCTION_TYPE_LABELS[detail.main.auc_type]}</Badge>
            </div>
          </div>
          <div>
            <span className="muted">Статус</span>
            <div>{AUCTION_STATUS_LABELS[detail.trading.status]}</div>
          </div>
          <div>
            <span className="muted">Мой статус</span>
            <div>{TRADING_STATUS_LABELS[detail.trading.status_mobile]}</div>
          </div>
          <div>
            <span className="muted">Торги</span>
            <div>
              {formatDateTime(detail.trading.start_time)} — {formatDateTime(detail.trading.stop_time)}
            </div>
          </div>
          <div>
            <span className="muted">Ограничения</span>
            <div className="chip-row">
              {!detail.trading.can_set_bet ? <Badge>can_set_bet=false</Badge> : null}
              {detail.trading.hide_bets_history ? <Badge tone="warning">hide_bets_history</Badge> : null}
              {hideContacts ? <Badge tone="warning">hide_points_address_and_contacts</Badge> : null}
              {hideCargoPrice ? <Badge tone="warning">no_view_cargo_price</Badge> : null}
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Организатор</h2>
        <div className="kv-grid">
          <div>
            <span className="muted">Организация</span>
            <div>{detail.organizer.organization_name}</div>
          </div>
          <div>
            <span className="muted">ИНН / КПП</span>
            <div>
              {detail.organizer.organization_inn} / {detail.organizer.organization_kpp}
            </div>
          </div>
          <div>
            <span className="muted">Subscriber</span>
            <div>
              {detail.organizer.subscriber_code} (#{detail.organizer.subscriber_id})
            </div>
          </div>
        </div>
        <h3 className="subheading">Контакты</h3>
        {hideContacts || detail.contacts.length === 0 ? (
          <p className="muted">Контакты скрыты или отсутствуют.</p>
        ) : (
          <ul className="simple-list">
            {detail.contacts.map((c, idx) => (
              <li key={c.uid ?? idx}>
                {c.name ?? 'Без имени'}
                {c.phone ? ` · ${c.phone}` : ''}
                {c.email ? ` · ${c.email}` : ''}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <h2>Маршрут</h2>
        <ol className="route-list">
          {detail.routes.map((point) => (
            <li key={point.point_num} className="route-point">
              <div className="route-point__head">
                <Badge tone={point.operation === 'Loading' ? 'accent' : 'info'}>
                  {point.operation === 'Loading' ? 'Погрузка' : 'Выгрузка'} #{point.point_num}
                </Badge>
                <strong>
                  {point.location.city_name}
                  {hideContacts ? '' : ` · ${point.location.loading_address}`}
                </strong>
              </div>
              <div className="muted">
                {formatDateTime(point.date_from)}
                {point.date_to !== point.date_from ? ` — ${formatDateTime(point.date_to)}` : ''}
              </div>
              <div>
                Груз: {point.cargo.name}, {point.cargo.weight} т, {point.cargo.volume} м³
              </div>
              {!hideContacts && (point.contact.name || point.contact.phone) ? (
                <div className="muted">
                  Контакт точки: {point.contact.name} {point.contact.phone}
                </div>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <section className="panel">
        <h2>Груз и ТС</h2>
        <div className="kv-grid">
          <div>
            <span className="muted">Тип кузова</span>
            <div>{detail.cargo.body_type}</div>
          </div>
          <div>
            <span className="muted">Машин</span>
            <div>{detail.cargo.truck_count}</div>
          </div>
          <div>
            <span className="muted">Дистанция</span>
            <div>{detail.cargo.distance != null ? `${detail.cargo.distance} км` : '—'}</div>
          </div>
          <div>
            <span className="muted">Цена груза</span>
            <div>{hideCargoPrice ? 'Скрыта' : detail.cargo.price}</div>
          </div>
          <div>
            <span className="muted">Температура</span>
            <div>
              {detail.cargo.temp_from != null || detail.cargo.temp_to != null
                ? `${detail.cargo.temp_from ?? '—'} … ${detail.cargo.temp_to ?? '—'}`
                : '—'}
            </div>
          </div>
          <div>
            <span className="muted">Требования к ТС</span>
            <div>
              {detail.cargo.car
                ? `${detail.cargo.car.type}, ${formatNumber(detail.cargo.car.weight)} т / ${formatNumber(detail.cargo.car.volume)} м³`
                : '—'}
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Оплата</h2>
        <div className="kv-grid">
          <div>
            <span className="muted">Форма</span>
            <div>{detail.payment.form}</div>
          </div>
          <div>
            <span className="muted">Условие</span>
            <div>{detail.payment.condition ?? '—'}</div>
          </div>
          <div>
            <span className="muted">Отсрочка</span>
            <div>
              {detail.payment.delay != null
                ? `${detail.payment.delay} (${detail.payment.delay_type ?? '—'})`
                : '—'}
            </div>
          </div>
          <div>
            <span className="muted">Валюта</span>
            <div>{detail.payment.currency_code}</div>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Параметры торгов</h2>
        <div className="kv-grid">
          <div>
            <span className="muted">Текущая / доступная</span>
            <div>
              {formatPrice(detail.trading.price.current)} / {formatPrice(detail.trading.price.available)}
            </div>
          </div>
          <div>
            <span className="muted">Min / Max / Step</span>
            <div>
              {formatPrice(detail.trading.price.min)} / {formatPrice(detail.trading.price.max)} /{' '}
              {formatPrice(detail.trading.price.step)}
            </div>
          </div>
          <div>
            <span className="muted">Цена за км</span>
            <div>{formatPrice(detail.trading.price.price_per_km)}</div>
          </div>
          <div>
            <span className="muted">Моя ставка</span>
            <div>
              {detail.trading.your.bet
                ? formatPrice(detail.trading.your.last_bet_with_vat)
                : 'Нет'}
            </div>
          </div>
          <div>
            <span className="muted">Ед. измерения</span>
            <div>{detail.trading.bid_measurement_type}</div>
          </div>
          <div>
            <span className="muted">Продление после ставки</span>
            <div>
              {detail.trading.settings.prolong_after_bet != null
                ? `${detail.trading.settings.prolong_after_bet} мин`
                : '—'}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
