## Backend HTTP APIs

Unless otherwise noted, endpoints require a Bearer access token in the `Authorization` header.

- Base URL: http://localhost:3000 (adjust per your deployment)
- Auth header: `Authorization: Bearer <accessToken>`

### Health
- GET `/health`
  - Auth: not required
  - Response: `{ "status": "ok" }`

### Auth
- POST `/auth/register`
  - Body (JSON): `{ firstName, lastName, email, password }`
  - Response: `{ accessToken, refreshToken }`
  - Example:
    ```bash
    curl -X POST http://localhost:3000/auth/register \
      -H 'Content-Type: application/json' \
      -d '{"firstName":"Ada","lastName":"Lovelace","email":"ada@example.com","password":"secret123"}'
    ```
- POST `/auth/login`
  - Throttled: up to 5 requests per minute
  - Body (JSON): `{ email, password }`
  - Response: `{ accessToken, refreshToken }`
- POST `/auth/refresh`
  - Body (JSON): `{ refreshToken }`
  - Response: `{ accessToken, refreshToken }`
- POST `/auth/logout`
  - Response: `{ ok: true }`

### Users
- GET `/users/me`
  - Auth: required
  - Response: `{ id, email, locale|null, currency|null }`
- PATCH `/users/me`
  - Auth: required
  - Body (JSON): any subset of `{ locale, currency, avatarUrl }`
  - Response: `{ id, email, locale|null, currency|null }`

### Categories
- GET `/categories`
  - Returns global and user categories visible to the current user
- POST `/categories`
  - Body: `{ name, color?, type? }` where `type` ∈ `EXPENSE | INCOME`
- PATCH `/categories/:id`
  - Body: partial `{ name?, color?, type? }`
- DELETE `/categories/:id`

### Budgets
- GET `/budgets`
- POST `/budgets`
  - Body: `{ categoryId?, limitAmount, periodType?, startDate, alerts? }`
    - `periodType` ∈ `MONTHLY | WEEKLY | YEARLY` (default: `MONTHLY`)
- PATCH `/budgets/:id`
  - Body: partial fields from POST
- DELETE `/budgets/:id`

Example create budget:
```bash
curl -X POST http://localhost:3000/budgets \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"limitAmount":500,"startDate":"2024-01-01","categoryId":null}'
```

### Transactions
All endpoints require auth.

- POST `/transactions`
  - Body: `{ merchant, amount, date, currency?, accountId?, categoryId? }`
  - Response: created transaction
- GET `/transactions`
  - Query: future filtering may be added; returns all for the user
- PATCH `/transactions/bulk`
  - Body: `{ ids: string[], categoryId: string | null }`
  - Response: `{ count }`
- POST `/transactions/reconcile/preview`
  - Body: `{ csv: string, accountId?: string, mapping: { merchant: string; amount: string; date: string } }`
  - Response: `{ suggestions: string[], unreconciled: number }`
- POST `/transactions/reconcile/confirm`
  - Body: `{ ids: string[] }`
  - Response: `{ count }`
- POST `/transactions/import/preview`
  - Body: `{ csv: string }`
  - Response: `{ count: number, preview: object[] }` (first 20 rows)
- POST `/transactions/import/confirm`
  - Body: `{ csv: string, mapping: { merchant: string; amount: string; date: string; currency?: string; accountId?: string; categoryId?: string } }`
  - Response: `{ created: number }`
- GET `/transactions/:id`
- PATCH `/transactions/:id`
  - Body: partial transaction fields
- DELETE `/transactions/:id`

CSV import preview example:
```bash
CSV='merchant,amount,date\nCoffee,4.50,2024-03-01\nGroceries,80.12,2024-03-02'
curl -X POST http://localhost:3000/transactions/import/preview \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d "{\"csv\":\"$CSV\"}"
```

### Dashboard
- GET `/dashboard/summary?start=YYYY-MM-DD&end=YYYY-MM-DD`
  - Response:
    - `range: { start, end }`
    - `totalsByCategory: Record<categoryId|'uncategorized', number>`
    - `totalsByAccount: Record<accountId|'unknown', number>`
    - `budgetsStatus: Array<{ id, limitAmount, spent, usage }>`

### Uploads
- POST `/api/uploads/signed-url`
  - Body: `{ contentType: string, size: number }`
  - Response: `{ key, url, method: 'PUT', headers }` (mock URL for local dev)
- POST `/api/uploads/register`
  - Body: `{ key: string, ownerType: string, ownerId: string }`
  - Response: `{ id, status }`

### Notifications (HTTP trigger)
- POST `/notifications/emit`
  - Body: `{ type: 'budget_alert', payload: any }`
  - Effect: emits a `budget_alert` event over WebSocket for the current user
  - Response: `{ ok: true }`

### Authentication Notes
- Pass `Authorization: Bearer <accessToken>` for any route decorated with JWT guard.
- Tokens are issued by `/auth/login` or `/auth/register` and refreshed via `/auth/refresh`.