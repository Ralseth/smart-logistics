import { CURRENT_USER, VAT_RATE } from '@/shared/config/api'
import type {
  AuctionListItem,
  AuctionListRequest,
  AuctionListResponseBase,
  AuctionShowResponse,
  AuctionStatus,
  AuctionType,
  BetItem,
  BetListResponse,
  TradingStatus,
} from '@/shared/types/auction'
import { AUCTION_STATUS_CODE } from '@/shared/types/auction'
import { CITIES, findCityByName } from './cities'

export interface AuctionRecord {
  list: AuctionListItem
  detail: AuctionShowResponse
  bets: BetItem[]
}

let nextBetId = 1000

function noVat(price: number): number {
  return Math.round((price / (1 + VAT_RATE)) * 100) / 100
}

function withVat(price: number): number {
  return Math.round(price * (1 + VAT_RATE) * 100) / 100
}

function uuidFromId(id: number): string {
  const hex = id.toString(16).padStart(12, '0')
  return `3a05d045-0e67-4f85-b20a-${hex}`
}

function makeBet(params: {
  id: number
  auctionId: number
  priceWithVat: number
  subscriberId: number
  organizationId: number
  organizationName: string
  organizationInn: string
  place: number | null
  isWin?: boolean
  isRejected?: boolean
  cancelReason?: string
  createdAt: string
}): BetItem {
  const priceNoVat = noVat(params.priceWithVat)
  return {
    id: params.id,
    created_at: params.createdAt,
    auction_id: params.auctionId,
    subscriber_id: params.subscriberId,
    contact_name: params.subscriberId === CURRENT_USER.subscriberId ? CURRENT_USER.contactName : 'Петров Пётр',
    contact_phone: params.subscriberId === CURRENT_USER.subscriberId ? CURRENT_USER.contactPhone : '+79007654321',
    price_with_vat: params.priceWithVat,
    price_no_vat: priceNoVat,
    organization_id: params.organizationId,
    organization_inn: params.organizationInn,
    organization_name: params.organizationName,
    transporter_comment: null,
    is_rejected: params.isRejected ?? false,
    is_counter: false,
    place: params.place,
    is_win: params.isWin ?? false,
    run_number: 0,
    cancel_reason: params.cancelReason ?? '',
    price_info: {
      price_with_vat: params.priceWithVat,
      price_no_vat: priceNoVat,
      payment_type: 'Безналичная с НДС',
      vat_rate: '20',
    },
  }
}

interface SeedInput {
  id: number
  cargoNum: string
  aucType: AuctionType
  status: AuctionStatus
  statusMobile: TradingStatus
  loadCity: (typeof CITIES)[number]
  unloadCity: (typeof CITIES)[number]
  cargoName: string
  weight: number
  volume: number
  bodyType: string
  currentPrice: number
  step: number
  canSetBet: boolean
  isAvailable: boolean
  isBidder: boolean
  hideBetsHistory: boolean
  hidePoints: boolean
  noViewCargoPrice: boolean
  hasYourBet: boolean
  yourLastBet?: number
  loadDate: string
  unloadDate: string
  distance: number
  bets?: BetItem[]
}

function buildRecord(seed: SeedInput): AuctionRecord {
  const orderUid = uuidFromId(seed.id)
  const startPrice = seed.currentPrice + seed.step * 2
  const available =
    seed.aucType === 'Down'
      ? seed.currentPrice - seed.step
      : seed.aucType === 'Up'
        ? seed.currentPrice + seed.step
        : seed.currentPrice
  const pricePerKm = seed.distance > 0 ? noVat(seed.currentPrice) / seed.distance : 0
  const loadAddress = seed.hidePoints ? '' : `ул. Транспортная, ${seed.id}`
  const unloadAddress = seed.hidePoints ? '' : `пр. Логистический, ${seed.id}`

  const list: AuctionListItem = {
    main: {
      id: seed.id,
      cargo_num: seed.cargoNum,
      cargo_date: seed.loadDate,
      auc_type: seed.aucType,
      order_uid: orderUid,
      created_at: '2026-05-20T10:00:00',
      priority_sort: 0,
      is_assembly: false,
      price_per_km: Math.round(pricePerKm * 100) / 100,
    },
    organizer: {
      subscriber_id: 98,
      organization_id: 340,
      organization_name: 'ЛИМ',
      organization_inn: '7703769184',
      organization_kpp: '770301001',
      is_hide_organization: false,
    },
    route: {
      load: {
        city: seed.loadCity.name,
        address: loadAddress,
        date: seed.loadDate,
        city_gc_id: seed.loadCity.gc_id,
        points_count: 1,
      },
      unload: {
        city: seed.unloadCity.name,
        address: unloadAddress,
        date: seed.unloadDate,
        city_gc_id: seed.unloadCity.gc_id,
        points_count: 1,
      },
    },
    cargo: {
      name: seed.cargoName,
      weight: seed.weight,
      volume: seed.volume,
      body_type: seed.bodyType,
      truck_count: 1,
      is_cargo: true,
      is_international: false,
      containered: false,
      incoterms: null,
      conics: null,
      belts: 4,
      adr: null,
      coupling: null,
      air_pass: null,
      low_loader: null,
      additional_load: null,
      temp_from: seed.cargoName.toLowerCase().includes('мороз') ? -18 : null,
      temp_to: seed.cargoName.toLowerCase().includes('мороз') ? -18 : null,
      loading_types: { side: true, top: false, rear: true, full: false },
      docs: { tir: false, cmr: false, t1: false, med: false },
      car: {
        type: 'Тентованный',
        weight: 20,
        volume: 82,
        width: 2.4,
        length: 13.6,
        height: 2.7,
      },
    },
    trading: {
      status: seed.status,
      status_mobile: seed.statusMobile,
      start_time: '2026-05-25T09:00:00',
      stop_time: '2026-07-31T18:00:00',
      bid_measurement_type: 'PerRoute',
      can_set_bet: seed.canSetBet,
      allow_counter_bets: true,
      hide_points_address_and_contacts: seed.hidePoints,
      direction: null,
      comment: null,
      is_bidder: seed.isBidder,
      is_available: seed.isAvailable,
      is_accredited: true,
      is_favorite: false,
      price: {
        start: startPrice,
        current: seed.currentPrice,
        current_no_vat: noVat(seed.currentPrice),
      },
      your: {
        bet: seed.hasYourBet,
        last_bet: seed.hasYourBet ? (seed.yourLastBet ?? seed.currentPrice) : null,
      },
      red_bet_with_vat: false,
      red_bet_no_vat: false,
      is_last_bet_with_vat: true,
    },
    payment: {
      form: 'Безналичная с НДС',
      currency_code: '643',
      consignor: null,
      consignee: null,
    },
  }

  const detail: AuctionShowResponse = {
    main: {
      id: seed.id,
      cargo_num: seed.cargoNum,
      cargo_date: seed.loadDate,
      order_uid: orderUid,
      auc_type: seed.aucType,
      created_at: '2026-05-20T10:00:00',
    },
    organizer: {
      subscriber_id: 98,
      subscriber_code: '12345',
      infobase_code: 'RU_Cargo_01',
      organization_name: 'ЛИМ',
      organization_inn: '7703769184',
      organization_kpp: '770301001',
      organization_id: 340,
    },
    contacts: seed.hidePoints
      ? []
      : [
          {
            name: 'Иванов Иван Иванович',
            phone: '+79001234567',
            work_phone: null,
            uid: '550e8400-e29b-41d4-a716-446655440000',
            email: 'ivanov@lim.example.com',
          },
        ],
    cargo: {
      price: seed.noViewCargoPrice ? '0' : String(seed.currentPrice * 2),
      currency: 643,
      is_international: false,
      distance: seed.distance,
      truck_count: 1,
      body_type: seed.bodyType,
      temp_from: list.cargo.temp_from,
      temp_to: list.cargo.temp_to,
      conics: null,
      belts: 4,
      adr: null,
      coupling: null,
      air_pass: null,
      low_loader: null,
      additional_load: null,
      containered: false,
      container_type: null,
      container_size: null,
      loading_types: { side: true, top: false, rear: true, full: false },
      docs: { tir: false, cmr: true, t1: false, med: false },
      car: {
        type: 'Тентованный',
        weight: 20,
        volume: 82,
        width: 2.4,
        length: 13.6,
        height: 2.7,
      },
    },
    trading: {
      status: seed.status,
      status_mobile: seed.statusMobile,
      start_time: '2026-05-25T09:00:00',
      stop_time: '2026-07-31T18:00:00',
      bid_measurement_type: 'PerRoute',
      can_set_bet: seed.canSetBet,
      allow_counter_bets: true,
      hide_bets_history: seed.hideBetsHistory,
      hide_places: seed.hideBetsHistory,
      no_view_cargo_price: seed.noViewCargoPrice,
      hide_points_address_and_contacts: seed.hidePoints,
      is_bidder: seed.isBidder,
      is_favorite: false,
      is_last_bet_with_vat: true,
      red_bet_with_vat: false,
      red_bet_no_vat: false,
      send_deal_before_load: false,
      chat_id: null,
      price: {
        start: startPrice,
        start_no_vat: noVat(startPrice),
        current: seed.currentPrice,
        current_no_vat: noVat(seed.currentPrice),
        available,
        available_no_vat: noVat(available),
        min: seed.aucType === 'Down' ? seed.currentPrice - seed.step * 10 : seed.currentPrice,
        min_no_vat: noVat(seed.aucType === 'Down' ? seed.currentPrice - seed.step * 10 : seed.currentPrice),
        max: seed.aucType === 'Up' ? seed.currentPrice + seed.step * 10 : seed.currentPrice,
        max_no_vat: noVat(seed.aucType === 'Up' ? seed.currentPrice + seed.step * 10 : seed.currentPrice),
        step: seed.step,
        step_no_vat: noVat(seed.step),
        price_per_km: Math.round(pricePerKm * 100) / 100,
      },
      your: {
        bet: seed.hasYourBet,
        last_bet: seed.hasYourBet ? noVat(seed.yourLastBet ?? seed.currentPrice) : null,
        last_bet_with_vat: seed.hasYourBet ? (seed.yourLastBet ?? seed.currentPrice) : null,
        win: seed.statusMobile === 'Winner',
      },
      settings: {
        prolong_after_bet: 10,
        winner_confirm: 1,
        winner_counter_mode: null,
        transmission_time_in: 24,
        coefficient: 10,
      },
    },
    payment: {
      condition: 'По оригиналам накладных (ТН, ТТН, CMR)',
      condition_predefined: 'ПоОригиналамНаладных',
      form: 'Безналичная с НДС',
      delay: 30,
      delay_type: 'CalendarDays',
      currency_code: '643',
      prepay: '0',
    },
    assembly: { num: null, date: null },
    routes: [
      {
        point_num: 1,
        operation: 'Loading',
        date_from: seed.loadDate,
        date_to: seed.loadDate,
        organization: 'ООО Склад Север',
        organization_inn: '7701234567',
        contractor: '',
        contractor_inn: '',
        location: {
          city_name: seed.loadCity.name,
          city_full_name: `${seed.loadCity.name}, Россия`,
          city_gc_id: seed.loadCity.gc_id,
          loading_address: loadAddress || 'Адрес скрыт',
          lon: 37.6 + seed.id / 1000,
          lat: 55.7 + seed.id / 1000,
        },
        cargo: {
          name: seed.cargoName,
          package_name: 'Паллеты',
          weight: seed.weight.toFixed(3),
          volume: seed.volume.toFixed(3),
          length: '0',
          width: '0',
          height: '0',
          oversized: false,
          package_amount: 10,
        },
        contact: seed.hidePoints
          ? { name: '', phone: '' }
          : { name: 'Смирнов А.А.', phone: '+79001112233' },
      },
      {
        point_num: 2,
        operation: 'Unloading',
        date_from: seed.unloadDate,
        date_to: seed.unloadDate,
        organization: 'ООО Склад Юг',
        organization_inn: '7707654321',
        contractor: '',
        contractor_inn: '',
        location: {
          city_name: seed.unloadCity.name,
          city_full_name: `${seed.unloadCity.name}, Россия`,
          city_gc_id: seed.unloadCity.gc_id,
          loading_address: unloadAddress || 'Адрес скрыт',
          lon: 30.3 + seed.id / 1000,
          lat: 59.9 + seed.id / 1000,
        },
        cargo: {
          name: seed.cargoName,
          package_name: 'Паллеты',
          weight: seed.weight.toFixed(3),
          volume: seed.volume.toFixed(3),
          length: '0',
          width: '0',
          height: '0',
          oversized: false,
          package_amount: 10,
        },
        contact: seed.hidePoints
          ? { name: '', phone: '' }
          : { name: 'Козлов Б.Б.', phone: '+79004445566' },
      },
    ],
    admitted_organizations: [
      {
        id: CURRENT_USER.organizationId,
        inn: CURRENT_USER.organizationInn,
        is_main: true,
        name: CURRENT_USER.organizationName,
        full_name: 'Общество с ограниченной ответственностью Перевозчик',
        site: null,
        subscriber_id: CURRENT_USER.subscriberId,
        subscriber_code: '54321',
        subscriber_role: null,
        infobase_code: 'RU_Cargo_01',
        infobase_address: null,
        nalog_key: null,
        hide_me: false,
        current_vat_rate: '20',
      },
    ],
    hide_bets_history: seed.hideBetsHistory,
  }

  return { list, detail, bets: seed.bets ?? [] }
}

function createSeedRecords(): AuctionRecord[] {
  const [moscow, spb, perm, ekb, kazan, novosib, krasnodar, nn, samara, rostov] = CITIES

  const records: AuctionRecord[] = [
    buildRecord({
      id: 1001,
      cargoNum: '00000001059',
      aucType: 'Down',
      status: 'Auction',
      statusMobile: 'NotParticipating',
      loadCity: perm,
      unloadCity: moscow,
      cargoName: 'Мороженое',
      weight: 18,
      volume: 60,
      bodyType: 'рефрижератор',
      currentPrice: 30000,
      step: 500,
      canSetBet: true,
      isAvailable: true,
      isBidder: false,
      hideBetsHistory: false,
      hidePoints: false,
      noViewCargoPrice: false,
      hasYourBet: false,
      loadDate: '2026-07-28T09:00:00',
      unloadDate: '2026-07-30T18:00:00',
      distance: 1400,
      bets: [
        makeBet({
          id: 101,
          auctionId: 1001,
          priceWithVat: 30500,
          subscriberId: 20,
          organizationId: 200,
          organizationName: 'ООО Логистик Плюс',
          organizationInn: '7700000001',
          place: 1,
          createdAt: '2026-05-25T16:05:00',
        }),
      ],
    }),
    buildRecord({
      id: 1002,
      cargoNum: '00000001060',
      aucType: 'Up',
      status: 'Auction',
      statusMobile: 'Leading',
      loadCity: moscow,
      unloadCity: spb,
      cargoName: 'Стройматериалы',
      weight: 20,
      volume: 82,
      bodyType: 'тентованный',
      currentPrice: 45000,
      step: 1000,
      canSetBet: true,
      isAvailable: true,
      isBidder: true,
      hideBetsHistory: false,
      hidePoints: false,
      noViewCargoPrice: false,
      hasYourBet: true,
      yourLastBet: 45000,
      loadDate: '2026-07-29T10:00:00',
      unloadDate: '2026-07-31T12:00:00',
      distance: 700,
    }),
    buildRecord({
      id: 1003,
      cargoNum: '00000001061',
      aucType: 'FixPrice',
      status: 'Auction',
      statusMobile: 'NotParticipating',
      loadCity: kazan,
      unloadCity: ekb,
      cargoName: 'Бытовая техника',
      weight: 12,
      volume: 40,
      bodyType: 'фургон',
      currentPrice: 28000,
      step: 0,
      canSetBet: true,
      isAvailable: true,
      isBidder: false,
      hideBetsHistory: false,
      hidePoints: false,
      noViewCargoPrice: false,
      hasYourBet: false,
      loadDate: '2026-08-01T08:00:00',
      unloadDate: '2026-08-03T20:00:00',
      distance: 900,
      bets: [],
    }),
    buildRecord({
      id: 1004,
      cargoNum: '00000001062',
      aucType: 'Request',
      status: 'Auction',
      statusMobile: 'Losing',
      loadCity: nn,
      unloadCity: samara,
      cargoName: 'Продукты питания',
      weight: 15,
      volume: 50,
      bodyType: 'тентованный',
      currentPrice: 22000,
      step: 500,
      canSetBet: true,
      isAvailable: true,
      isBidder: true,
      hideBetsHistory: false,
      hidePoints: false,
      noViewCargoPrice: false,
      hasYourBet: true,
      yourLastBet: 23000,
      loadDate: '2026-07-27T14:00:00',
      unloadDate: '2026-07-29T10:00:00',
      distance: 550,
    }),
    buildRecord({
      id: 1005,
      cargoNum: '00000001063',
      aucType: 'Down',
      status: 'Auction',
      statusMobile: 'NotParticipating',
      loadCity: rostov,
      unloadCity: krasnodar,
      cargoName: 'Мебель',
      weight: 10,
      volume: 70,
      bodyType: 'тентованный',
      currentPrice: 18000,
      step: 500,
      canSetBet: false,
      isAvailable: false,
      isBidder: false,
      hideBetsHistory: true,
      hidePoints: true,
      noViewCargoPrice: true,
      hasYourBet: false,
      loadDate: '2026-08-05T09:00:00',
      unloadDate: '2026-08-06T18:00:00',
      distance: 280,
      bets: [
        makeBet({
          id: 201,
          auctionId: 1005,
          priceWithVat: 18500,
          subscriberId: 30,
          organizationId: 300,
          organizationName: 'ООО Скрытые Торги',
          organizationInn: '7700000099',
          place: 1,
          createdAt: '2026-05-25T12:00:00',
        }),
      ],
    }),
    buildRecord({
      id: 1006,
      cargoNum: '00000001064',
      aucType: 'Down',
      status: 'Finished',
      statusMobile: 'Winner',
      loadCity: novosib,
      unloadCity: ekb,
      cargoName: 'Металлопрокат',
      weight: 22,
      volume: 30,
      bodyType: 'открытый',
      currentPrice: 52000,
      step: 1000,
      canSetBet: false,
      isAvailable: false,
      isBidder: true,
      hideBetsHistory: false,
      hidePoints: false,
      noViewCargoPrice: false,
      hasYourBet: true,
      yourLastBet: 52000,
      loadDate: '2026-07-20T09:00:00',
      unloadDate: '2026-07-22T18:00:00',
      distance: 1600,
    }),
    buildRecord({
      id: 1007,
      cargoNum: '00000001065',
      aucType: 'Up',
      status: 'Planning',
      statusMobile: 'NotParticipating',
      loadCity: spb,
      unloadCity: moscow,
      cargoName: 'Одежда',
      weight: 8,
      volume: 45,
      bodyType: 'фургон',
      currentPrice: 25000,
      step: 500,
      canSetBet: false,
      isAvailable: false,
      isBidder: false,
      hideBetsHistory: false,
      hidePoints: false,
      noViewCargoPrice: false,
      hasYourBet: false,
      loadDate: '2026-08-10T11:00:00',
      unloadDate: '2026-08-12T11:00:00',
      distance: 700,
      bets: [],
    }),
    buildRecord({
      id: 1008,
      cargoNum: '00000001066',
      aucType: 'Down',
      status: 'DeterminateWinner',
      statusMobile: 'OnPending',
      loadCity: ekb,
      unloadCity: perm,
      cargoName: 'Химия',
      weight: 16,
      volume: 35,
      bodyType: 'цистерна',
      currentPrice: 41000,
      step: 500,
      canSetBet: false,
      isAvailable: false,
      isBidder: true,
      hideBetsHistory: false,
      hidePoints: false,
      noViewCargoPrice: false,
      hasYourBet: true,
      yourLastBet: 41500,
      loadDate: '2026-07-26T08:00:00',
      unloadDate: '2026-07-27T20:00:00',
      distance: 360,
    }),
    buildRecord({
      id: 1009,
      cargoNum: '00000001067',
      aucType: 'Request',
      status: 'WaitDeal',
      statusMobile: 'Confirmed',
      loadCity: samara,
      unloadCity: kazan,
      cargoName: 'Зерно',
      weight: 20,
      volume: 55,
      bodyType: 'зерновоз',
      currentPrice: 33000,
      step: 500,
      canSetBet: false,
      isAvailable: false,
      isBidder: true,
      hideBetsHistory: false,
      hidePoints: false,
      noViewCargoPrice: false,
      hasYourBet: true,
      yourLastBet: 33000,
      loadDate: '2026-07-25T07:00:00',
      unloadDate: '2026-07-26T19:00:00',
      distance: 420,
    }),
    buildRecord({
      id: 1010,
      cargoNum: '00000001068',
      aucType: 'Down',
      status: 'Canceled',
      statusMobile: 'NotParticipating',
      loadCity: krasnodar,
      unloadCity: rostov,
      cargoName: 'Овощи',
      weight: 14,
      volume: 48,
      bodyType: 'рефрижератор',
      currentPrice: 19000,
      step: 500,
      canSetBet: false,
      isAvailable: false,
      isBidder: false,
      hideBetsHistory: false,
      hidePoints: false,
      noViewCargoPrice: false,
      hasYourBet: false,
      loadDate: '2026-07-21T09:00:00',
      unloadDate: '2026-07-22T18:00:00',
      distance: 280,
      bets: [
        makeBet({
          id: 301,
          auctionId: 1010,
          priceWithVat: 20000,
          subscriberId: 40,
          organizationId: 400,
          organizationName: 'ООО Отмена',
          organizationInn: '7700000400',
          place: null,
          isRejected: true,
          cancelReason: 'Отмена организатором',
          createdAt: '2026-05-24T10:00:00',
        }),
      ],
    }),
    buildRecord({
      id: 1011,
      cargoNum: '00000001069',
      aucType: 'FixPrice',
      status: 'InProgress',
      statusMobile: 'Accepted',
      loadCity: moscow,
      unloadCity: nn,
      cargoName: 'Автозапчасти',
      weight: 9,
      volume: 25,
      bodyType: 'фургон',
      currentPrice: 21000,
      step: 0,
      canSetBet: false,
      isAvailable: false,
      isBidder: true,
      hideBetsHistory: false,
      hidePoints: false,
      noViewCargoPrice: false,
      hasYourBet: true,
      yourLastBet: 21000,
      loadDate: '2026-07-24T12:00:00',
      unloadDate: '2026-07-25T12:00:00',
      distance: 420,
    }),
    buildRecord({
      id: 1012,
      cargoNum: '00000001070',
      aucType: 'Up',
      status: 'Stopped',
      statusMobile: 'NotParticipating',
      loadCity: perm,
      unloadCity: ekb,
      cargoName: 'Бумага',
      weight: 11,
      volume: 60,
      bodyType: 'тентованный',
      currentPrice: 17000,
      step: 500,
      canSetBet: false,
      isAvailable: false,
      isBidder: false,
      hideBetsHistory: false,
      hidePoints: false,
      noViewCargoPrice: false,
      hasYourBet: false,
      loadDate: '2026-08-02T09:00:00',
      unloadDate: '2026-08-03T18:00:00',
      distance: 360,
      bets: [],
    }),
  ]

  // Fill bets for auctions that have your bet but no explicit bets array
  for (const record of records) {
    if (record.bets.length === 0 && record.list.trading.your?.bet) {
      const price = record.list.trading.your.last_bet ?? record.list.trading.price?.current ?? 0
      record.bets.push(
        makeBet({
          id: nextBetId++,
          auctionId: record.list.main.id,
          priceWithVat: price,
          subscriberId: CURRENT_USER.subscriberId,
          organizationId: CURRENT_USER.organizationId,
          organizationName: CURRENT_USER.organizationName,
          organizationInn: CURRENT_USER.organizationInn,
          place: 1,
          isWin: record.list.trading.status_mobile === 'Winner',
          createdAt: '2026-05-25T15:00:00',
        }),
      )
      if (record.list.trading.status_mobile === 'Losing') {
        record.bets.unshift(
          makeBet({
            id: nextBetId++,
            auctionId: record.list.main.id,
            priceWithVat: (record.list.trading.price?.current ?? price) - 500,
            subscriberId: 55,
            organizationId: 555,
            organizationName: 'ООО Конкурент',
            organizationInn: '7700000555',
            place: 1,
            createdAt: '2026-05-25T16:00:00',
          }),
        )
        record.bets[1].place = 2
      }
    } else if (record.list.trading.your?.bet) {
      const exists = record.bets.some((b) => b.subscriber_id === CURRENT_USER.subscriberId)
      if (!exists) {
        record.bets.push(
          makeBet({
            id: nextBetId++,
            auctionId: record.list.main.id,
            priceWithVat: record.list.trading.your.last_bet ?? 0,
            subscriberId: CURRENT_USER.subscriberId,
            organizationId: CURRENT_USER.organizationId,
            organizationName: CURRENT_USER.organizationName,
            organizationInn: CURRENT_USER.organizationInn,
            place: record.bets.length + 1,
            isWin: record.list.trading.status_mobile === 'Winner',
            createdAt: '2026-05-25T15:30:00',
          }),
        )
      }
    }
  }

  return records
}

let store: AuctionRecord[] = createSeedRecords()

function matchesFilters(item: AuctionListItem, request: AuctionListRequest): boolean {
  if (request.cargo_num && !item.main.cargo_num.includes(request.cargo_num)) return false

  if (request.status?.length && !request.status.includes(item.trading.status_mobile)) return false

  if (request.statuses?.length) {
    const code = AUCTION_STATUS_CODE[item.trading.status]
    if (!request.statuses.includes(code)) return false
  }

  if (request.auc_type?.length && !request.auc_type.includes(item.main.auc_type as 'Request' | 'Up' | 'Down' | 'FixPrice')) {
    return false
  }

  if (request.load_city) {
    const city = findCityByName(request.load_city)
    if (city) {
      if (item.route.load.city_gc_id !== city.gc_id) return false
    } else if (!item.route.load.city.toLowerCase().includes(request.load_city.toLowerCase())) {
      return false
    }
  }

  if (request.unload_city) {
    const city = findCityByName(request.unload_city)
    if (city) {
      if (item.route.unload.city_gc_id !== city.gc_id) return false
    } else if (!item.route.unload.city.toLowerCase().includes(request.unload_city.toLowerCase())) {
      return false
    }
  }

  if (request.load_date_from) {
    if (new Date(item.route.load.date) < new Date(request.load_date_from)) return false
  }
  if (request.load_date_to) {
    if (new Date(item.route.load.date) > new Date(request.load_date_to)) return false
  }

  if (typeof request.is_available === 'boolean' && item.trading.is_available !== request.is_available) {
    return false
  }
  if (typeof request.is_bidder === 'boolean' && item.trading.is_bidder !== request.is_bidder) {
    return false
  }
  if (typeof request.is_favorite === 'boolean' && item.trading.is_favorite !== request.is_favorite) {
    return false
  }

  const current = item.trading.price?.current
  if (request.current_price_from != null && current != null && current < request.current_price_from) return false
  if (request.current_price_to != null && current != null && current > request.current_price_to) return false

  if (request.customer) {
    const q = request.customer.toLowerCase()
    const match =
      item.organizer.organization_name.toLowerCase().includes(q) ||
      item.organizer.organization_inn.includes(q)
    if (!match) return false
  }

  return true
}

function recomputePlaces(bets: BetItem[], aucType: AuctionType): void {
  const active = bets.filter((b) => !b.is_rejected)
  const sorted = [...active].sort((a, b) => {
    if (aucType === 'Up') return b.price_with_vat - a.price_with_vat
    return a.price_with_vat - b.price_with_vat
  })
  sorted.forEach((bet, index) => {
    bet.place = index + 1
  })
  for (const bet of bets) {
    if (bet.is_rejected) bet.place = null
  }
}

export const auctionsStore = {
  reset() {
    nextBetId = 1000
    store = createSeedRecords()
  },

  list(request: AuctionListRequest = {}): AuctionListResponseBase {
    const filtered = store.map((r) => r.list).filter((item) => matchesFilters(item, request))
    const page = request.page && request.page > 0 ? request.page : 1
    const perPage = request.per_page && request.per_page > 0 ? request.per_page : 10
    const lastPage = Math.max(1, Math.ceil(filtered.length / perPage))
    const safePage = Math.min(page, lastPage)
    const start = (safePage - 1) * perPage
    const slice = filtered.slice(start, start + perPage)
    const from = filtered.length === 0 ? 0 : start + 1
    const to = filtered.length === 0 ? 0 : start + slice.length

    return {
      data: slice,
      meta: {
        current_page: safePage,
        from,
        last_page: lastPage,
        per_page: perPage,
        to,
        total: filtered.length,
      },
    }
  },

  getByUuid(uuid: string): AuctionRecord | undefined {
    return store.find((r) => r.list.main.order_uid === uuid)
  },

  getBets(uuid: string, all?: boolean | null): BetListResponse | null {
    const record = this.getByUuid(uuid)
    if (!record) return null
    if (record.detail.trading.hide_bets_history || record.detail.hide_bets_history) {
      return { bets: [] }
    }
    const bets = all ? record.bets : record.bets.filter((b) => !b.is_rejected)
    return { bets: [...bets] }
  },

  setBet(
    uuid: string,
    price: number,
  ):
    | { ok: true }
    | { ok: false; status: 404; body: { code: string; title: string; message: string; trace_id: string | null } }
    | {
        ok: false
        status: 422
        body: {
          code: string
          title: string
          message: string
          trace_id: string | null
          errors: Array<{ field: string; message: string; code: string | null }>
        }
      } {
    const record = this.getByUuid(uuid)
    if (!record) {
      return {
        ok: false,
        status: 404,
        body: {
          code: 'resource_not_found',
          title: 'Не найдено',
          message: 'Аукцион не найден',
          trace_id: null,
        },
      }
    }

    if (!record.detail.trading.can_set_bet) {
      return {
        ok: false,
        status: 422,
        body: {
          code: 'validation_failed',
          title: 'Ошибка валидации',
          message: 'Запрос содержит некорректные поля.',
          trace_id: null,
          errors: [{ field: 'price', message: 'Ставка недоступна для этого аукциона.', code: 'forbidden' }],
        },
      }
    }

    if (!(price > 0)) {
      return {
        ok: false,
        status: 422,
        body: {
          code: 'validation_failed',
          title: 'Ошибка валидации',
          message: 'Запрос содержит некорректные поля.',
          trace_id: null,
          errors: [{ field: 'price', message: 'Цена должна быть больше 0.', code: 'min_value' }],
        },
      }
    }

    const { min, max, step, available } = record.detail.trading.price
    if (min != null && price < min) {
      return {
        ok: false,
        status: 422,
        body: {
          code: 'validation_failed',
          title: 'Ошибка валидации',
          message: 'Запрос содержит некорректные поля.',
          trace_id: null,
          errors: [{ field: 'price', message: `Цена не может быть меньше ${min}.`, code: 'min_value' }],
        },
      }
    }
    if (max != null && price > max) {
      return {
        ok: false,
        status: 422,
        body: {
          code: 'validation_failed',
          title: 'Ошибка валидации',
          message: 'Запрос содержит некорректные поля.',
          trace_id: null,
          errors: [{ field: 'price', message: `Цена не может быть больше ${max}.`, code: 'max_value' }],
        },
      }
    }
    if (step != null && step > 0 && available != null) {
      const diff = Math.abs(price - available)
      if (Math.round((diff / step) * 1000) % 1000 !== 0 && price !== available) {
        // allow any price that aligns with step from available
        const offset = Math.abs(price - (min ?? available))
        if (Math.abs(offset / step - Math.round(offset / step)) > 1e-6) {
          return {
            ok: false,
            status: 422,
            body: {
              code: 'validation_failed',
              title: 'Ошибка валидации',
              message: 'Запрос содержит некорректные поля.',
              trace_id: null,
              errors: [{ field: 'price', message: `Цена должна соответствовать шагу ${step}.`, code: 'step' }],
            },
          }
        }
      }
    }

    const aucType = record.detail.main.auc_type
    const existing = record.bets.find(
      (b) => b.subscriber_id === CURRENT_USER.subscriberId && !b.is_rejected,
    )
    const now = new Date().toISOString().replace(/\.\d{3}Z$/, '')

    if (existing) {
      existing.price_with_vat = price
      existing.price_no_vat = noVat(price)
      existing.price_info.price_with_vat = price
      existing.price_info.price_no_vat = noVat(price)
      existing.created_at = now
    } else {
      record.bets.push(
        makeBet({
          id: nextBetId++,
          auctionId: record.list.main.id,
          priceWithVat: price,
          subscriberId: CURRENT_USER.subscriberId,
          organizationId: CURRENT_USER.organizationId,
          organizationName: CURRENT_USER.organizationName,
          organizationInn: CURRENT_USER.organizationInn,
          place: 1,
          createdAt: now,
        }),
      )
    }

    recomputePlaces(record.bets, aucType)

    const best = record.bets
      .filter((b) => !b.is_rejected)
      .sort((a, b) => (aucType === 'Up' ? b.price_with_vat - a.price_with_vat : a.price_with_vat - b.price_with_vat))[0]

    const currentPrice = best?.price_with_vat ?? price
    const nextAvailable =
      aucType === 'Down'
        ? currentPrice - (record.detail.trading.price.step ?? 500)
        : aucType === 'Up'
          ? currentPrice + (record.detail.trading.price.step ?? 500)
          : currentPrice
    const distance = record.detail.cargo.distance ?? 0
    const pricePerKm = distance > 0 ? noVat(currentPrice) / distance : 0

    record.list.trading.price = {
      start: record.list.trading.price?.start ?? currentPrice,
      current: currentPrice,
      current_no_vat: noVat(currentPrice),
    }
    record.list.trading.your = { bet: true, last_bet: price }
    record.list.trading.is_bidder = true
    record.list.trading.is_available = true
    record.list.trading.can_set_bet = true
    record.list.trading.status_mobile =
      best?.subscriber_id === CURRENT_USER.subscriberId ? 'Leading' : 'Losing'
    record.list.main.price_per_km = Math.round(pricePerKm * 100) / 100

    record.detail.trading.price.current = currentPrice
    record.detail.trading.price.current_no_vat = noVat(currentPrice)
    record.detail.trading.price.available = nextAvailable
    record.detail.trading.price.available_no_vat = noVat(nextAvailable)
    record.detail.trading.price.price_per_km = Math.round(pricePerKm * 100) / 100
    record.detail.trading.your = {
      bet: true,
      last_bet: noVat(price),
      last_bet_with_vat: price,
      win: false,
    }
    record.detail.trading.is_bidder = true
    record.detail.trading.status_mobile =
      best?.subscriber_id === CURRENT_USER.subscriberId ? 'Leading' : 'Losing'
    record.detail.trading.can_set_bet = true

    return { ok: true }
  },
}

export { withVat, noVat }
