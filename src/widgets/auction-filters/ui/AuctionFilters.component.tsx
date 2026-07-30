import type { AuctionsSearchParams } from '@/features/auction-filters/model/search-params'
import {
  AUCTION_STATUS_OPTIONS,
  TRADING_STATUS_LABELS,
} from '@/features/auction-filters/model/search-params'
import { CITIES } from '@/shared/mocks/data/cities'
import { TextField, SelectField } from '@/shared/ui/Field.component'
import { Button } from '@/shared/ui/Button.component'
import { useUiStore } from '@/shared/lib/ui-store'

interface AuctionFiltersProps {
  value: AuctionsSearchParams
  onChange: (next: AuctionsSearchParams) => void
  onReset: () => void
}

const TRADING_STATUS_OPTIONS = Object.entries(TRADING_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}))

export function AuctionFilters({ value, onChange, onReset }: AuctionFiltersProps) {
  const { filtersOpen, setFiltersOpen } = useUiStore()

  const patch = (partial: Partial<AuctionsSearchParams>) => {
    onChange({ ...value, ...partial, page: 1 })
  }

  return (
    <section className="filters">
      <div className="filters__bar">
        <TextField
          label="Номер заявки"
          name="cargo_num"
          placeholder="00000001059"
          value={value.cargo_num ?? ''}
          onChange={(e) => patch({ cargo_num: e.target.value || undefined })}
        />
        <SelectField
          label="Город погрузки"
          name="load_city"
          value={value.load_city ?? ''}
          onChange={(e) => patch({ load_city: e.target.value || undefined })}
        >
          <option value="">Все</option>
          {CITIES.map((city) => (
            <option key={city.gc_id} value={city.name}>
              {city.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Город выгрузки"
          name="unload_city"
          value={value.unload_city ?? ''}
          onChange={(e) => patch({ unload_city: e.target.value || undefined })}
        >
          <option value="">Все</option>
          {CITIES.map((city) => (
            <option key={city.gc_id} value={city.name}>
              {city.name}
            </option>
          ))}
        </SelectField>
        <div className="filters__actions">
          <Button variant="ghost" onClick={() => setFiltersOpen(!filtersOpen)}>
            {filtersOpen ? 'Скрыть фильтры' : 'Ещё фильтры'}
          </Button>
          <Button variant="secondary" onClick={onReset}>
            Сбросить
          </Button>
        </div>
      </div>

      {filtersOpen ? (
        <div className="filters__extra">
          <SelectField
            label="Тип аукциона"
            name="auc_type"
            value={value.auc_type?.[0] ?? ''}
            onChange={(e) =>
              patch({
                auc_type: e.target.value
                  ? [e.target.value as 'Request' | 'Up' | 'Down' | 'FixPrice']
                  : undefined,
              })
            }
          >
            <option value="">Все</option>
            <option value="Request">Request</option>
            <option value="Up">Up</option>
            <option value="Down">Down</option>
            <option value="FixPrice">FixPrice</option>
          </SelectField>

          <SelectField
            label="Статус аукциона"
            name="statuses"
            value={value.statuses?.[0] != null ? String(value.statuses[0]) : ''}
            onChange={(e) =>
              patch({
                statuses: e.target.value ? [Number(e.target.value)] : undefined,
              })
            }
          >
            <option value="">Все</option>
            {AUCTION_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </SelectField>

          <SelectField
            label="Торговый статус"
            name="status"
            value={value.status?.[0] ?? ''}
            onChange={(e) =>
              patch({
                status: e.target.value
                  ? ([e.target.value] as NonNullable<AuctionsSearchParams['status']>)
                  : undefined,
              })
            }
          >
            <option value="">Все</option>
            {TRADING_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </SelectField>

          <TextField
            label="Погрузка от"
            name="load_date_from"
            type="date"
            value={value.load_date_from ?? ''}
            onChange={(e) => patch({ load_date_from: e.target.value || undefined })}
          />
          <TextField
            label="Погрузка до"
            name="load_date_to"
            type="date"
            value={value.load_date_to ?? ''}
            onChange={(e) => patch({ load_date_to: e.target.value || undefined })}
          />
          <TextField
            label="Цена от"
            name="current_price_from"
            type="number"
            min={0}
            value={value.current_price_from ?? ''}
            onChange={(e) =>
              patch({
                current_price_from: e.target.value === '' ? undefined : Number(e.target.value),
              })
            }
          />
          <TextField
            label="Цена до"
            name="current_price_to"
            type="number"
            min={0}
            value={value.current_price_to ?? ''}
            onChange={(e) =>
              patch({
                current_price_to: e.target.value === '' ? undefined : Number(e.target.value),
              })
            }
          />
          <SelectField
            label="Доступен для ставки"
            name="is_available"
            value={value.is_available == null ? '' : String(value.is_available)}
            onChange={(e) =>
              patch({
                is_available: e.target.value === '' ? undefined : e.target.value === 'true',
              })
            }
          >
            <option value="">Все</option>
            <option value="true">Да</option>
            <option value="false">Нет</option>
          </SelectField>
          <SelectField
            label="Я участник"
            name="is_bidder"
            value={value.is_bidder == null ? '' : String(value.is_bidder)}
            onChange={(e) =>
              patch({
                is_bidder: e.target.value === '' ? undefined : e.target.value === 'true',
              })
            }
          >
            <option value="">Все</option>
            <option value="true">Да</option>
            <option value="false">Нет</option>
          </SelectField>
        </div>
      ) : null}
    </section>
  )
}
