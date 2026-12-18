# PharmaStock: Smart Inventory & Medicine Expiry Management System

A full-stack pharmacy application that tracks medicines and their batches, warns about low stock and expiring medicines, and records multi-item sales that always use the earliest-expiring stock first.

**LNCT – HCL Training Mini Hackathon (17–18 Dec 2026) | Problem Statement 5 | Team-10**

## Features
- Add and edit medicines, each with its first batch, and receive new batches later
- **Low-stock alerts:** unexpired stock at or below the medicine's reorder level
- **Expiry alerts:** batches expiring within a configurable window (30 days by default)
- **Multi-item sales:** several medicines in one sale, with a live running total
- **Earliest-expiry-first (FEFO):** each sale takes stock from the soonest-expiring valid batch
- Expired batches can't be sold, and a sale is rejected if unexpired stock is too low
- **Daily sales report** for any date, with CSV export
- Login and signup with Spring Security (HTTP Basic, BCrypt-hashed passwords)

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, JavaScript, CSS |
| Backend | Java 21, Spring Boot 4, Spring Web MVC, Spring Security, Spring Data JPA / Hibernate |
| Database | MySQL 8 (H2 for tests) |
| Tools | Maven, Postman, GitHub |

## Architecture
```
React (Vite, :5173)  --JSON over HTTP + Basic auth-->  Spring Boot (:8080)  --JPA/Hibernate-->  MySQL
                                                       Controller → Service → Repository → Entity
```
- **Controller:** REST endpoints (`@RestController`)
- **Service:** business rules and transactions (`@Service`, `@Transactional`)
- **Repository:** database access (Spring Data JPA interfaces)
- **Entity:** database tables (`@Entity`)
- **DTO:** request and response records, so entities are never exposed directly

## Database Schema
Database: `medicin_inventory`. Tables are created automatically on startup (`spring.jpa.hibernate.ddl-auto=update`).

| Table | Columns |
|---|---|
| `medicine` | id (PK), name, manufacturer, category, selling_price, reorder_level |
| `batch` | id (PK), batch_number, quantity, expiry_date, medicine_id (FK → medicine) |
| `sale` | id (PK), sale_date_time, total_amount |
| `sale_detail` | id (PK), sale_id (FK → sale), batch_id (FK → batch), quantity, unit_price, line_total |
| `app_users` | id (PK), username (unique), password (BCrypt), role |

**Relationships:** Medicine 1:N Batch, Batch 1:N SaleDetail, Sale 1:N SaleDetail.

Stock is not stored on `medicine`. It is the sum of that medicine's batch quantities. Sale lines keep the unit price, batch number and expiry at the time of sale, so history stays accurate.

## Setup

### Prerequisites
Java 21+, Node.js 18+, MySQL 8 (running)

### 1. Database
```sql
CREATE DATABASE medicin_inventory;
```

### 2. Backend
Open the `Medicin_Inventory` folder.

The default datasource in `application.properties` is `jdbc:mysql://localhost:3306/medicin_inventory` with user `root`. Don't commit your real password. Set your own values with environment variables:
```powershell
$env:SPRING_DATASOURCE_URL="jdbc:mysql://localhost:3306/medicin_inventory"
$env:SPRING_DATASOURCE_USERNAME="root"
$env:SPRING_DATASOURCE_PASSWORD="<your-password>"
.\mvnw.cmd spring-boot:run          # Linux/macOS: ./mvnw spring-boot:run
```
If Maven cannot resolve the `spring-boot` prefix on Windows, use the fully qualified plugin goal:
```powershell
.\mvnw.cmd org.springframework.boot:spring-boot-maven-plugin:4.0.10:run
```
The backend runs at **http://localhost:8080**. On first start it creates the tables, an admin account (`admin` / `admin123`) and 3 demo medicines.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev                          # http://localhost:5173
```
Log in with `admin` / `admin123`, or create an account on the signup form.

## Configuration
| Variable | Used by | Default | Purpose |
|---|---|---|---|
| `SPRING_DATASOURCE_URL / USERNAME / PASSWORD` | Backend | local MySQL | Database connection |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Backend | `admin` / `admin123` | Admin credentials |
| `CORS_ALLOWED_ORIGINS` | Backend | localhost:3000 and 5173 | Allowed frontend origins |
| `PORT` | Backend | `8080` | Server port |
| `VITE_API_BASE_URL` | Frontend (`frontend/.env`) | `http://localhost:8080` | Backend URL |
| `VITE_USE_MOCKS` | Frontend | `false` | `true` = in-browser demo data, no backend needed |
| `VITE_EXPIRY_WARN_DAYS` | Frontend | `30` | Days that count as "expiring soon" |

## REST API
All routes require HTTP Basic auth, except login and signup.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Log in, returns `{token}` |
| POST | `/api/auth/signup` | Create an account (password of 6 or more characters) |
| GET | `/api/auth/check` | Check the current login |
| POST | `/api/medicines` | Add a medicine with its first batch |
| GET | `/api/medicines` | List medicines with their batches and stock |
| GET | `/api/medicines/{id}` | Get one medicine |
| PUT | `/api/medicines/{id}` | Update a medicine. If batch fields are sent, its earliest-expiring batch is updated too |
| POST | `/api/medicines/{id}/batches` | Receive a new batch |
| GET | `/api/medicines/low-stock` | Medicines at or below their reorder level |
| GET | `/api/medicines/expiring?days=30` | In-stock batches expiring within N days (0–365) |
| POST | `/api/sales` | Record a sale |
| GET | `/api/sales` | List sales, newest first |
| GET | `/api/reports/daily-sales?date=YYYY-MM-DD` | Daily report (defaults to today) |

**Example: record a sale**
```json
POST /api/sales
{ "items": [ { "medicineId": 1, "quantity": 10 }, { "medicineId": 3, "quantity": 2 } ] }
```
Errors return `400` for invalid input or insufficient unexpired stock, and `404` when a medicine is not found, each with a `message`.

## How a sale works
1. **Validate:** at least one item, each with a positive quantity
2. **Check stock:** add up the quantity in batches that have not expired
3. **Allocate:** take units from the earliest-expiring batch first, then the next
4. **Record:** save a `sale_detail` line per batch used, deduct the batch stock and update the sale total

All of this runs in one transaction, so a failed sale changes nothing.

## Project Structure
```
Medicin_Inventory/
├── src/main/java/.../Medicin_Inventory/
│   ├── controller/   Auth, Medicine, Sales controllers + exception handler
│   ├── service/      MedicineService, SalesService, UserDetailsServiceImpl, DemoDataLoader
│   ├── repository/   Medicine, Batch, Sale, SaleDetail, UserAccount repositories
│   ├── entity/       Medicine, Batch, Sale, SaleDetail, UserAccount
│   ├── dto/          Request and response records
│   └── config/       SecurityConfig (auth + CORS), DataInitializer (admin user)
├── src/main/resources/application.properties
├── src/test/         Tests for the FEFO and expired-stock rules
└── frontend/src/
    ├── pages/        Login, Dashboard, Inventory, NewSale, Alerts, Reports
    ├── api/          client.js (HTTP client) + one service file per area
    ├── components/   Layout, MedicineForm, shared UI
    └── context/      Auth and toast state
```

## Testing
- **Unit tests:** `.\mvnw.cmd test` runs the sale rules (earliest-expiry-first, expired stock never sold).
- **API testing:** Postman collection of 11 requests, all returning 200 OK (average response about 151 ms).

## Security Notes
- Passwords are BCrypt-hashed, and the API is stateless with CORS limited to configured origins.
- This is a demo project. The login token is Base64 `username:password` (HTTP Basic), so use HTTPS before any real deployment.
- Change the default admin password, and keep database credentials out of Git.

## Future Scope
Role-based access and JWT login, email/SMS alerts for expiring and low stock, supplier and purchase-order management, and more automated API tests.

## Team
**Team-10**

LNCT × HCL Mini Hackathon project team.