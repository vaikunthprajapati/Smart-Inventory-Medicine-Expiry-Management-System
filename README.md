# Smart Inventory - Medicine Expiry Management

A beginner-friendly Spring Boot backend for managing pharmacy medicines, batches, sales, low-stock alerts, and expiry dates.

## Requirements

- Java 21 or newer
- Internet access the first time Maven downloads dependencies

## Run the backend

In PowerShell, open the `Medicin_Inventory` project folder and run:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at `http://localhost:8080`. All API routes require HTTP Basic login. The demo credentials are `admin` / `admin123`.

The current `application.properties` is configured to connect to a local MySQL database named `medicin_inventory`. Make sure MySQL is running and the database exists before starting the application. Review the datasource settings for your machine. Before pushing to the public repository, move database credentials out of the properties file and into environment variables.

## Main API routes

All API routes require HTTP Basic login using the configured admin account.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/auth/check` | Check admin login |
| GET, POST | `/api/medicines` | List or add a medicine with its first batch |
| GET, PUT | `/api/medicines/{id}` | View or update medicine details |
| POST | `/api/medicines/{id}/batches` | Receive another medicine batch |
| GET | `/api/medicines/low-stock` | List medicines at/below reorder level |
| GET | `/api/medicines/expiring?days=30` | List in-stock batches expiring soon |
| POST, GET | `/api/sales` | Record a sale or list previous sales |
| GET | `/api/reports/daily-sales?date=YYYY-MM-DD` | Get a daily sales report (defaults to today) |

Sales automatically use the earliest-expiring unexpired batches first. Expired stock is excluded from available quantities and cannot be sold. Updating a medicine does not change its batches; receive additional stock through the batch route.

## Admin settings

The demo credentials are configurable with `ADMIN_USERNAME` and `ADMIN_PASSWORD` environment variables. Change the default password before using the app beyond a local demonstration.

This is a local/demo application. Do not expose it to the public internet without HTTPS and a production-ready authentication and configuration review.
