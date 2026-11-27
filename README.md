# Warehouse Inventory and Stock Movement System

A full-stack inventory management application for maintaining item and warehouse masters, recording receipts/issues/transfers, and viewing live stock-on-hand derived from the movement ledger.

## Tech Stack

- **Frontend:** Angular 18 (standalone components, SCSS, Reactive Forms, Angular Router, HttpClient)
- **Backend:** Spring Boot 3.3.5, Java 17, Spring Data JPA, Bean Validation
- **Database:** MySQL 8.x (InnoDB)
- **Build tools:** Maven, Angular CLI / npm

## Core Features

- **Dashboard:** total items, warehouses, low-stock count, pending/completed transfers, totals received/issued, recent movements, warehouse distribution, low-stock alerts.
- **Item master:** create, list/search/filter, view details, edit, activate/deactivate, delete.
- **Warehouse master:** create, list/search/filter, view details, edit, activate/deactivate, delete.
- **Stock receipts:** record inbound stock; full CRUD; edits/deletes are validated against downstream stock impact.
- **Stock issues:** record outbound stock; full CRUD; rejected when stock is insufficient.
- **Stock transfers:** create pending/completed transfers, edit, complete/cancel/reopen via status update, delete. Completed transfers move stock from source to destination.
- **Stock balances:** live balances by item + warehouse, filter by warehouse/search/low-stock, never directly editable.
- **Business rules:** no negative stock, no direct balance edits, duplicate business identifiers rejected, source != destination for transfers, completed transfer reversals validated.

## Project Structure

```text
.
├── backend/                  # Spring Boot REST API
│   ├── pom.xml
│   └── src/main/java/com/warehouse/inventory/
│       ├── config/           # CORS config
│       ├── controller/       # REST controllers
│       ├── dto/              # Request/response records
│       ├── entity/           # JPA entities (5 main entities)
│       ├── exception/        # Business/API exceptions + handler
│       ├── repository/       # Spring Data JPA repositories
│       └── service/          # Business logic + ledger balance calculation
├── frontend/                 # Angular application
│   └── src/app/
│       ├── core/             # Models, API services, toast/confirm, interceptor
│       ├── layout/           # Shell/sidebar/topbar
│       ├── pages/            # Dashboard, Items, Warehouses, Receipts, Issues, Transfers, Balances
│       └── shared/           # Reusable UI components
├── database/
│   ├── schema.sql            # MySQL schema (InnoDB, PK/FK/unique constraints)
│   └── sample-data.sql       # Sample demo data
├── postman/
│   └── Warehouse-Inventory.postman_collection.json
└── README.md
```

## Entity Relationship Diagram

```mermaid
erDiagram
    ITEM ||--o{ STOCK_RECEIPT : "received"
    WAREHOUSE ||--o{ STOCK_RECEIPT : "stored at"
    ITEM ||--o{ STOCK_ISSUE : "issued"
    WAREHOUSE ||--o{ STOCK_ISSUE : "issued from"
    ITEM ||--o{ STOCK_TRANSFER : "transferred"
    WAREHOUSE ||--o{ STOCK_TRANSFER : "from"
    WAREHOUSE ||--o{ STOCK_TRANSFER : "to"

    ITEM {
        BIGINT item_id PK
        VARCHAR item_code UK
        VARCHAR item_name
        VARCHAR category
        VARCHAR unit
        DECIMAL reorder_level
        BOOLEAN active
    }
    WAREHOUSE {
        BIGINT warehouse_id PK
        VARCHAR warehouse_code UK
        VARCHAR warehouse_name
        VARCHAR address
        VARCHAR city
        VARCHAR contact_person
        BOOLEAN active
    }
    STOCK_RECEIPT {
        BIGINT receipt_id PK
        VARCHAR receipt_number UK
        BIGINT item_id FK
        BIGINT warehouse_id FK
        DATE receipt_date
        DECIMAL quantity
        VARCHAR reference_number
        VARCHAR remarks
    }
    STOCK_ISSUE {
        BIGINT issue_id PK
        VARCHAR issue_number UK
        BIGINT item_id FK
        BIGINT warehouse_id FK
        DATE issue_date
        DECIMAL quantity
        VARCHAR issued_to
        VARCHAR purpose
    }
    STOCK_TRANSFER {
        BIGINT transfer_id PK
        VARCHAR transfer_number UK
        BIGINT item_id FK
        BIGINT from_warehouse_id FK
        BIGINT to_warehouse_id FK
        DATE transfer_date
        DECIMAL quantity
        VARCHAR status
    }
```

## Stock Balance Logic

Balances are **not stored** as editable fields. `StockBalanceService` computes on-hand stock from the ledger:

```text
balance(item, warehouse) =
  + SUM(receipts.quantity)
  - SUM(issues.quantity)
  + SUM(completed transfers in)
  - SUM(completed transfers out)
```

Transaction updates/deletes reverse the original effect and apply the new effect inside a database transaction. Operations that would make stock negative are rejected.

## Prerequisites

- Java 17+
- Maven 3.9+
- Node.js 18+ and npm
- MySQL 8+

## Windows Install Guide (PowerShell)

### 1. Install required software

Install these and make sure they are available in a new PowerShell window:

- **Java 17 JDK** (Temurin/Microsoft/OpenJDK). Verify: `java -version`
- **Maven 3.9+**. Verify: `mvn -version`
- **Node.js 18+ (LTS recommended)**. Verify: `node -v` and `npm -v`
- **MySQL 8+** (MySQL Installer / Community Server). Verify: `mysql --version`

Optional (winget):

```powershell
winget install EclipseAdoptium.Temurin.17.JDK
winget install Apache.Maven
winget install OpenJS.NodeJS.LTS
winget install Oracle.MySQL
```

> If a command is not found after install, close and reopen PowerShell, or add the tool's `bin` folder to your PATH.

### 2. Clone/open the project

```powershell
git clone https://github.com/vaibhav-rm/StockFlow.git
cd StockFlow
```

If you already have the folder, open PowerShell in the project root.

### 3. Set up MySQL database

Start the MySQL service (MySQL Installer usually installs it as a Windows service). Then run the schema and sample data.

**Command Prompt (cmd):**

```cmd
mysql -u root -p < database\schema.sql
mysql -u root -p < database\sample-data.sql
```

**PowerShell:**

```powershell
Get-Content .\database\schema.sql -Raw | mysql -u root -p
Get-Content .\database\sample-data.sql -Raw | mysql -u root -p
```

This creates/uses `warehouse_db` and loads demo data.

> `schema.sql` drops and recreates application tables. Run it only on a fresh/dev database.

### 4. Configure backend environment variables

In the same PowerShell session where you will run the backend:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/warehouse_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME = "root"          # or your MySQL user
$env:DB_PASSWORD = "your_password" # your MySQL password
$env:SERVER_PORT = "8080"
```

Use the MySQL user/password that has access to `warehouse_db`. If your MySQL runs on a different port, update `DB_URL` (for example `3307`).

### 5. Run the backend

```powershell
cd backend
mvn spring-boot:run
```

Or build and run the jar:

```powershell
cd backend
mvn clean package -DskipTests
java -jar target/warehouse-inventory-backend-1.0.0.jar
```

Backend API: `http://localhost:8080/api`

Quick check:

```powershell
Invoke-RestMethod http://localhost:8080/api/dashboard/summary
```

### 6. Run the frontend

Open a **new** PowerShell window:

```powershell
cd <path-to-project>\frontend
npm install
npm start
```

Frontend: `http://localhost:4200`

The frontend calls `http://localhost:8080/api` by default (`frontend/src/app/core/api.config.ts`). Keep the backend running while using the UI.

### 7. Common Windows issues

- **`mysql` not recognized:** add MySQL `bin` (usually `C:\Program Files\MySQL\MySQL Server 8.x\bin`) to PATH.
- **Port 8080 in use:** set `$env:SERVER_PORT="8081"` before starting backend and update `frontend/src/app/core/api.config.ts`.
- **Port 4200 in use:** run `npm start -- --port 4300`.
- **DB connection error:** verify MySQL service is running, credentials are correct, and `DB_URL` port/database match.
- **CORS/browser API error:** ensure backend is running on `http://localhost:8080` and frontend on `http://localhost:4200`.

## Linux/macOS Setup

### Database Setup

1. Create a MySQL user/database (or use your local MySQL root for setup).
2. Run schema and sample data:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/sample-data.sql
```

> `schema.sql` drops and recreates the application tables. Use on a fresh/dev database.

Default backend datasource config (can be overridden by env vars):

| Variable | Default | Description |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/warehouse_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` | JDBC URL |
| `DB_USERNAME` | `warehouse` | MySQL username |
| `DB_PASSWORD` | `warehouse123` | Local dev default; change/override for your environment |
| `SERVER_PORT` | `8080` | Spring Boot port |

### Backend Setup

```bash
cd backend
export DB_URL='jdbc:mysql://localhost:3306/warehouse_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
export DB_USERNAME='warehouse'
export DB_PASSWORD='your_password'
mvn spring-boot:run
```

Or build and run the jar:

```bash
cd backend
mvn clean package -DskipTests
java -jar target/warehouse-inventory-backend-1.0.0.jar
```

API base URL: `http://localhost:8080/api`

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend URL: `http://localhost:4200`

The Angular app calls `http://localhost:8080/api` by default (`frontend/src/app/core/api.config.ts`). CORS is configured for `http://localhost:4200`.

## REST API Summary

| Resource | Endpoints | Notes |
|---|---|---|
| Items | `GET/POST /api/items`, `GET/PUT/DELETE /api/items/{id}` | `search` query supported on list |
| Warehouses | `GET/POST /api/warehouses`, `GET/PUT/DELETE /api/warehouses/{id}` | `search` query supported on list |
| Stock receipts | `GET/POST /api/stock-receipts`, `GET/PUT/DELETE /api/stock-receipts/{id}` | Edit/delete recalculates stock; rejects negative result |
| Stock issues | `GET/POST /api/stock-issues`, `GET/PUT/DELETE /api/stock-issues/{id}` | Rejects insufficient stock |
| Stock transfers | `GET/POST /api/stock-transfers`, `GET/PUT/DELETE /api/stock-transfers/{id}`, `PATCH /api/stock-transfers/{id}/status` | Completed moves source->destination; status transitions validated |
| Inventory | `GET /api/inventory/balances?warehouseId={id}`, `GET /api/inventory/low-stock` | Read-only, derived from ledger |
| Dashboard | `GET /api/dashboard/summary` | Summary cards, low stock, recent movements, warehouse distribution |

## Validation and Error Handling

- Bean Validation on request DTOs (`@NotBlank`, `@NotNull`, `@Size`, `@Pattern`, `@DecimalMin`, `@Digits`, `@PastOrPresent`).
- Business rule violations return `400` with a clear message.
- Missing resources return `404`.
- Duplicate business identifiers/conflicts return `409`.
- Validation failures return field-level errors.

## Postman

Import `postman/Warehouse-Inventory.postman_collection.json`. Set `baseUrl` to your backend URL (default `http://localhost:8080/api`). The collection includes CRUD requests for all resources, inventory endpoints, transfer status update, and a rejected over-issue example.

## Verification Scenarios

| Scenario | Expected | Result |
|---|---|---|
| Create item + warehouse, record receipt | Stock increases | Pass (receipt 100 -> balance 100) |
| Issue part of available stock | Balance decreases | Pass (issue 30 -> balance 70) |
| Issue greater than available stock | Rejected, no invalid row | Pass (`400 Insufficient stock. Available: 70, requested: 9999`) |
| Complete transfer | Source decreases, destination increases | Pass (transfer 20 completed: src 50, dst 20) |
| Edit/delete transaction recalculates stock | Revised effect persisted; invalid negative rejected | Pass (receipt reduced to 40 rejected; reduced to 60 accepted -> src 10; issue deleted -> src 40) |
| Frontend build | Production build succeeds | Pass (`npm run build`) |
| Backend package | Maven package succeeds | Pass (`mvn -DskipTests package`) |

## Notes

- No secrets/tokens are committed; configure DB credentials through environment variables for non-local environments.
- Hibernate `ddl-auto=update` is enabled for local development convenience; `database/schema.sql` is the canonical schema.
- Stock balances are intentionally read-only in the UI and derived in backend service logic.
