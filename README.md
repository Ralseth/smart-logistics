# Smart Logistics — SPA грузовых аукционов

Frontend SPA по OpenAPI-схеме `openapi.auctions.v0.json`: список аукционов, детальная карточка, история ставок и установка ставки.

## Стек

- React + TypeScript + Vite
- TanStack Router / TanStack Query
- React Hook Form + Zod
- MSW (in-memory store с реальными mutations)
- Feature-Sliced Design
- Zustand (UI-state фильтров)
- Vitest (чистая логика)

## Запуск

```bash
npm install
npm run dev
```

Открыть [http://localhost:5173](http://localhost:5173).

MSW поднимается автоматически в `dev` и перехватывает `/api/v1/*`.

## Скрипты

| Команда | Описание |
|---|---|
| `npm run dev` | локальный dev-сервер |
| `npm run build` | typecheck + production build |
| `npm run preview` | превью production-сборки |
| `npm test` | unit-тесты |
| `npm run lint` | ESLint |

## Маршруты

- `/` — список аукционов (фильтры в URL search params)
- `/auctions/:auctionUuid` — детальная страница (`?tab=overview|bets`)
- `/auctions/:auctionUuid/bet` — форма ставки (доступна по прямой ссылке)

## Архитектура (FSD)

```
src/
  app/          # providers, router, styles
  pages/        # страницы-композиции
  widgets/      # карточка, фильтры, ставки, секции детали
  features/     # фильтры (search params), place-bet
  entities/     # auction API/hooks/view-model
  shared/       # api client, ui, mocks, types, config
```

Все React-компоненты именованы с суффиксом `*.component.tsx`.

## API / MSW

Реализованы endpoints из OpenAPI:

- `POST /api/v1/auctions/list`
- `GET /api/v1/auctions/{auctionUuid}`
- `GET /api/v1/auctions/{auctionUuid}/bets`
- `POST /api/v1/auctions/{auctionUuid}/bets`

Мок-store:

- фильтрует и пагинирует список
- обновляет `current/available/your/status_mobile/bets` после ставки
- отдаёт `404` / `422` в формате `ProblemDetail` / `ValidationProblem`
- покрывает edge cases: `hide_bets_history`, `hide_points_address_and_contacts`, `no_view_cargo_price`, `can_set_bet=false`, пустые ставки

Словарь городов: `src/shared/mocks/data/cities.ts`.

Текущий пользователь (для «моей ставки»): subscriber `13`, org `ООО Перевозчик`.

## Что проверялось вручную

1. Список: skeleton → данные, empty после жёсткого фильтра, error retry (через DevTools offline не обязателен — проверка UI states есть).
2. Фильтры в URL: `cargo_num`, города, статус, тип, даты, цена, `is_available`, `is_bidder`; refresh страницы сохраняет состояние.
3. Prefetch детали по hover на карточке (Network: повторный вход в detail без лишнего ожидания).
4. Деталь: организатор, контакты/адреса при hide-флагах, маршрут, оплата, trading constraints.
5. Вкладка ставок: участники, НДС/без НДС, место, winner/cancel reason; empty; скрытая история на заявке `00000001063`.
6. Форма ставки по URL `/auctions/.../bet`: валидация min/max/step, success toast, инвалидация list/detail/bets, обновление цены и статуса.
7. 422: ставка `0` / вне step — ошибка поля + toast.
8. Адаптив: desktop/mobile ширина фильтров и карточек.

## Ограничения

- Backend отсутствует: всё через MSW.
- Auth/Bearer не моделируется (401 из схемы не эмулируется в happy-path).
- Сортировка `sort`/`is_oldest` из OpenAPI в UI не выведена (поле поддержано в типах/request builder при необходимости).
- E2E (Playwright/Cypress) не добавлены — только unit-тесты чистой логики.

## Тесты

```bash
npm test
```

Покрыто:

- parsing search params + fallback
- request builder OpenAPI body
- view-model primary actions
- Zod-схема ставки
- MSW store list/filter/setBet
