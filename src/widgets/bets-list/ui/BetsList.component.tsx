import type { BetItem } from '@/shared/types/auction'
import { Badge } from '@/shared/ui/Badge.component'
import { EmptyState } from '@/shared/ui/StatePanel.component'
import { formatDateTime, formatPrice } from '@/shared/lib/format'
import { CURRENT_USER } from '@/shared/config/api'

interface BetsListProps {
  bets: BetItem[]
  hidden?: boolean
}

export function BetsList({ bets, hidden }: BetsListProps) {
  if (hidden) {
    return (
      <EmptyState
        title="История ставок скрыта"
        description="Организатор ограничил просмотр истории ставок (hide_bets_history)."
      />
    )
  }

  if (bets.length === 0) {
    return (
      <EmptyState title="Ставок пока нет" description="Станьте первым участником торгов." />
    )
  }

  const participants = new Set(bets.filter((b) => !b.is_rejected).map((b) => b.subscriber_id)).size

  return (
    <div className="bets">
      <div className="bets__meta">
        <span>Участников: {participants}</span>
        <span>Ставок: {bets.length}</span>
      </div>
      <ul className="bets__list">
        {bets.map((bet) => {
          const isMine = bet.subscriber_id === CURRENT_USER.subscriberId
          return (
            <li key={bet.id} className={`bet-item ${isMine ? 'bet-item--mine' : ''}`}>
              <div className="bet-item__top">
                <div>
                  <strong>{bet.organization_name || 'Перевозчик скрыт'}</strong>
                  <div className="muted">
                    {bet.contact_name}
                    {bet.contact_phone ? ` · ${bet.contact_phone}` : ''}
                  </div>
                </div>
                <div className="bet-item__flags">
                  {bet.place != null ? <Badge tone="info">Место {bet.place}</Badge> : null}
                  {bet.is_win ? <Badge tone="success">Победитель</Badge> : null}
                  {bet.is_rejected ? <Badge tone="danger">Отменена</Badge> : null}
                  {isMine ? <Badge tone="accent">Моя</Badge> : null}
                </div>
              </div>
              <div className="bet-item__prices">
                <div>
                  <span className="muted">С НДС</span>
                  <div>{formatPrice(bet.price_with_vat)}</div>
                </div>
                <div>
                  <span className="muted">Без НДС</span>
                  <div>{formatPrice(bet.price_no_vat)}</div>
                </div>
                <div>
                  <span className="muted">Дата</span>
                  <div>{formatDateTime(bet.created_at)}</div>
                </div>
              </div>
              {bet.is_rejected && bet.cancel_reason ? (
                <p className="bet-item__cancel">Причина отмены: {bet.cancel_reason}</p>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
