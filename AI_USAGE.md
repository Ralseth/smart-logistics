# AI Usage

## Какие части делались с AI

- Каркас Vite/React/TS и установка зависимостей.
- Черновик FSD-структуры, OpenAPI-типов, MSW handlers/store.
- UI страниц (список / деталь / ставка), фильтры, форма ставки.
- Unit-тесты на search params, request builder, view-model, bet schema, store.
- README и базовая стилизация.

## Какие решения приняты самостоятельно

- **FSD + code-based TanStack Router** вместо file-based plugin — проще контролировать validateSearch и страницы-композиции.
- **Zustand только для UI** (`filtersOpen`), серверный state полностью в TanStack Query.
- **Единый in-memory MSW store**, общий для list/detail/bets, чтобы mutation реально менял данные.
- **Фильтры в URL search params** (не localStorage) + Zod safe parse с fallback.
- Визуальный язык: teal/amber logistics-тема, без типовых «AI-purple» и cream/serif шаблонов.
- Суффикс `*.component.tsx` для всех React-компонентов — по требованию задания.

## Какие AI-предложения были отклонены

- Тяжёлая UI-kit библиотека (MUI/Ant) — избыточно для тестового объёма.
- MobX store «на всё» — дублировал бы TanStack Query.
- Генерация OpenAPI client через codegen — для 4 endpoints ручной typed client читаемее и ближе к контракту.
- File-based routing plugin без необходимости.
- Карточки-дашборд со stat strips в hero списка — сознательно упрощены.

## Что проверялось особенно внимательно

- Соответствие request/response OpenAPI: enums, nullable, meta пагинации, problem+json для 404/422.
- Поведение `can_set_bet`, `hide_bets_history`, `hide_points_address_and_contacts`, `no_view_cargo_price`.
- Инвалидация query keys после `POST /bets`.
- Шаг/min/max валидации ставки на клиенте и в MSW.
- Именование `*.component.tsx`.

## Оставшиеся риски

- MSW worker зависит от `public/mockServiceWorker.js`; при обновлении `msw` файл лучше перегенерировать.
- Zod v4 + `@hookform/resolvers` — работает, но API error messages чуть отличается от Zod 3.
- Мок-логика step/available упрощена относительно реального upstream.
- Нет e2e на регрессии UI после рефакторинга.

## Что улучшить за ещё один день

- Playwright smoke: list → detail → bet → invalidate.
- Более богатые multi-select фильтры (`statuses`, `status`, `auc_type`).
- Визуализация таймера торгов и live-обновление (polling/websocket mock).
- Storybook для card/detail states.
- OpenAPI contract tests (схема ↔ mock fixtures).
