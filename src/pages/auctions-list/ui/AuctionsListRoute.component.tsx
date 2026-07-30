import { useNavigate, useSearch } from '@tanstack/react-router'
import { AuctionsListPage } from '@/pages/auctions-list/ui/AuctionsListPage.component'
import {
  defaultAuctionsSearch,
  parseAuctionsSearch,
} from '@/features/auction-filters/model/search-params'

export function AuctionsListRoute() {
  const search = useSearch({ from: '/' })
  const navigate = useNavigate({ from: '/' })
  const normalized = parseAuctionsSearch(search)

  return (
    <AuctionsListPage
      search={normalized}
      onSearchChange={(next) => {
        void navigate({
          search: {
            ...defaultAuctionsSearch,
            ...next,
          },
        })
      }}
    />
  )
}
