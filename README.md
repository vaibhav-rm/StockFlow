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
        ENUM status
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

## Database Setup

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
| `DB_PASSWORD` | `warehouse123` | MySQL password (change for your environment; do not commit real secrets) |
| `SERVER_PORT` | `8080` | Spring Boot port |

## Backend Setup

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

## Frontend Setup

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
