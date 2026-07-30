import { Link } from '@tanstack/react-router'
import { useAuctionsList } from '@/entities/auction/api/hooks'
import { mapListItemToCardVm } from '@/entities/auction/lib/view-model'
import {
  buildAuctionListRequest,
  defaultAuctionsSearch,
  type AuctionsSearchParams,
} from '@/features/auction-filters/model/search-params'
import { AuctionFilters } from '@/widgets/auction-filters/ui/AuctionFilters.component'
import { AuctionCard } from '@/widgets/auction-card/ui/AuctionCard.component'
import { SkeletonList } from '@/shared/ui/Skeleton.component'
import { EmptyState, ErrorState } from '@/shared/ui/StatePanel.component'
import { Button } from '@/shared/ui/Button.component'

interface AuctionsListPageProps {
  search: AuctionsSearchParams
  onSearchChange: (next: AuctionsSearchParams) => void
}

export function AuctionsListPage({ search, onSearchChange }: AuctionsListPageProps) {
  const request = buildAuctionListRequest(search)
  const { data, isLoading, isError, error, refetch, isFetching } = useAuctionsList(request)

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Smart Logistics</p>
          <h1>Грузовые аукционы</h1>
          <p className="page-header__subtitle">
            Список, детали, история ставок и установка ставки по OpenAPI-контракту.
          </p>
        </div>
        <Link to="/" className="btn btn--ghost btn--sm">
          Обновить список
        </Link>
      </header>

      <AuctionFilters
        value={search}
        onChange={onSearchChange}
        onReset={() => onSearchChange({ ...defaultAuctionsSearch })}
      />

      {isLoading ? <SkeletonList rows={5} /> : null}

      {isError ? (
        <ErrorState
          title="Не удалось загрузить аукционы"
          description={error instanceof Error ? error.message : 'Неизвестная ошибка'}
          actionLabel="Повторить"
          onAction={() => void refetch()}
        />
      ) : null}

      {!isLoading && !isError && data?.data.length === 0 ? (
        <EmptyState
          title="Аукционы не найдены"
          description="Измените фильтры или сбросьте параметры поиска."
          actionLabel="Сбросить фильтры"
          onAction={() => onSearchChange({ ...defaultAuctionsSearch })}
        />
      ) : null}

      {!isLoading && !isError && data && data.data.length > 0 ? (
        <>
          <div className="list-meta">
            <span>
              Показано {data.meta.from}–{data.meta.to} из {data.meta.total}
              {isFetching ? ' · обновление…' : ''}
            </span>
          </div>
          <div className="auction-list">
            {data.data.map((item) => (
              <AuctionCard key={item.main.order_uid} vm={mapListItemToCardVm(item)} />
            ))}
          </div>
          <div className="pagination">
            <Button
              variant="secondary"
              size="sm"
              disabled={data.meta.current_page <= 1}
              onClick={() => onSearchChange({ ...search, page: search.page - 1 })}
            >
              Назад
            </Button>
            <span>
              Стр. {data.meta.current_page} / {data.meta.last_page}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={data.meta.current_page >= data.meta.last_page}
              onClick={() => onSearchChange({ ...search, page: search.page + 1 })}
            >
              Вперёд
            </Button>
          </div>
        </>
      ) : null}
    </div>
  )
}
