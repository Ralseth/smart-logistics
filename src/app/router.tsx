import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router'
import { z } from 'zod'
import { AppShell } from '@/app/AppShell.component'
import { AuctionsListRoute } from '@/pages/auctions-list/ui/AuctionsListRoute.component'
import { AuctionDetailRoute } from '@/pages/auction-detail/ui/AuctionDetailRoute.component'
import { PlaceBetRoute } from '@/pages/place-bet/ui/PlaceBetRoute.component'
import {
  auctionsSearchSchema,
  defaultAuctionsSearch,
  parseAuctionsSearch,
} from '@/features/auction-filters/model/search-params'

/** All-optional search shape so links do not require search props; defaults applied in validateSearch. */
export type AuctionsRouteSearch = {
  page?: number
  per_page?: number
  cargo_num?: string
  status?: string[]
  statuses?: number[]
  auc_type?: Array<'Request' | 'Up' | 'Down' | 'FixPrice'>
  load_city?: string
  unload_city?: string
  load_date_from?: string
  load_date_to?: string
  is_available?: boolean
  is_bidder?: boolean
  current_price_from?: number
  current_price_to?: number
}

export type DetailRouteSearch = {
  tab?: 'overview' | 'bets'
}

const detailSearchSchema = z.object({
  tab: z.enum(['overview', 'bets']).optional().catch('overview'),
})

const rootRoute = createRootRoute({
  component: AppShell,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: (search: Record<string, unknown>): AuctionsRouteSearch =>
    parseAuctionsSearch(search),
  component: AuctionsListRoute,
})

const auctionDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auctions/$auctionUuid',
  validateSearch: (search: Record<string, unknown>): DetailRouteSearch => {
    const parsed = detailSearchSchema.safeParse(search)
    return parsed.success ? { tab: parsed.data.tab ?? 'overview' } : { tab: 'overview' }
  },
  component: AuctionDetailRoute,
})

const placeBetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auctions/$auctionUuid/bet',
  component: PlaceBetRoute,
})

const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '*',
  beforeLoad: () => {
    throw redirect({ to: '/' })
  },
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  auctionDetailRoute,
  placeBetRoute,
  notFoundRoute,
])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

export { defaultAuctionsSearch, auctionsSearchSchema }
