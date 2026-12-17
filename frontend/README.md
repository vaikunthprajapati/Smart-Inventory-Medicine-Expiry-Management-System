# PharmaStock: Pharmacy Inventory Frontend (Problem Statement 5)

React 18 + Vite + React Router. Frontend only; connects to your existing Spring Boot backend.

## Run
```
npm install
cp .env.example .env     # then edit values
npm run dev              # http://localhost:5173
npm run build            # production build in dist/
```

## Environment variables
| Variable | Meaning |
|---|---|
| VITE_API_BASE_URL | Backend URL, e.g. http://localhost:8080 |
| VITE_USE_MOCKS | `true` = in-browser demo data (login admin / admin123). `false` = real backend |
| VITE_EXPIRY_WARN_DAYS | Days that count as "expiring soon" (default 30) |

## Connecting your backend
1. Set `VITE_USE_MOCKS=false` and `VITE_API_BASE_URL`.
2. Enable CORS in Spring Boot for `http://localhost:5173`.
3. All HTTP calls live in `src/api/*Service.js` via `src/api/client.js` (adds `Authorization: Bearer <token>`; a 401 logs the user out).
4. Demo data lives only in `src/mocks/db.js`.

## Endpoints used (from the PDF, plus assumptions)
| Method | Endpoint | Notes |
|---|---|---|
| POST | /api/auth/login | **ASSUMED** (not in PDF). Body `{username,password}` -> `{token}` (JWT) |
| GET | /api/medicines | array of `{id,name,batchNumber,quantity,expiryDate:"YYYY-MM-DD",price}` |
| POST | /api/medicines | same fields without `id` |
| PUT | /api/medicines/{id} | same fields |
| POST | /api/sales | body `{items:[{medicineId,quantity}]}` -> `{id,saleDate,totalAmount,items}`. Backend must reject expired/insufficient stock with `{message}` and a 4xx status |
| GET | /api/medicines/low-stock | array of medicines (threshold decided by backend) |
| GET | /api/medicines/expiring | array of medicines (may include already-expired ones) |
| GET | /api/reports/daily-sales?date=YYYY-MM-DD | `{date,totalAmount,totalItems,sales:[{id,time:"HH:mm",totalAmount,items:[{medicineName,batchNumber,quantity,unitPrice}]}]}` |

Errors: the UI shows `message` from the JSON error body. If your DTOs differ, change only the matching service file.

## Structure
```
src/api/        client + service per resource
src/mocks/      demo data (separate from API logic)
src/pages/      Login, Dashboard, Inventory, NewSale, Alerts, Reports
src/components/ Layout, MedicineForm, ui (badges, states, drawer)
src/context/    Auth, Toast
src/hooks/      useAsync
src/utils/      date/currency helpers
```
