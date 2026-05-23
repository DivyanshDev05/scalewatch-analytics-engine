# Scalewatch Analytics Engine

Scalewatch is a high-performance, containerized telemetry and analytics platform built to observe system vitals, request volumetrics, and latency metrics in real-time. By leveraging a decoupled, hybrid-storage architecture, it demonstrates how modern cloud platforms monitor operational thresholds to drive automated infrastructure scaling decisions.

## 🏗️ Architectural Topology

The system splits storage responsibilities into two distinct lanes to eliminate disk I/O bottlenecks and protect database integrity under high-concurrency traffic:

*   **High-Speed Volumetrics Layer (Redis 7.2):** Acts as an in-memory shield. Handles high-velocity atomic increments (`INCR`) and status-code distribution hash mapping without blocking the request-response thread.
*   **Durable Long-Term Layer (PostgreSQL 16):** An ACID-compliant relational ledger running an automated Hibernate DDL schema mapper to capture structured, timestamp-aligned point-in-time transaction logs.
*   **Decoupled Gateway (Spring Boot 4.0 / Java 17):** A thread-isolated REST API that handles multi-source ingestion, processes telemetry metrics safely in UTC via `java.time.Instant`, and balances analytical data aggregation.
*   **Reactive Dashboard (React / Vite / Node 24):** A light-footprint UI layout consuming unified metrics payloads to visualize active operational statistics.

---

## 🚀 Quick Start (Docker Environment)

### Prerequisites
* Docker and Docker Compose installed locally.

### Spin Up the Infrastructure
From the root directory, execute the following command to compile the stack, configure the internal bridge network, and initialize the databases:

```bash
docker compose up --build

## 🚀 Local Service Ports

The services will initialize across the following local ports:

- **React Dashboard:** `http://localhost:3000`
- **Spring Boot Core:** `http://localhost:8080`
- **PostgreSQL Engine:** `localhost:5432`
- **Redis Memory Cache:** `localhost:6379`

---

# 📊 Core API Operations

## 1. Ingest Traffic Analytics (Simulation Route)

Simulates background application processing with dynamic latency variance while tracking ingestion points through the hybrid storage engine.

### Route

```http
GET /api/status

### Payload Output

```json
{
  "status": "UP",
  "database": "CONNECTED",
  "message": "Hello from the Spring Boot backend!"
}
```

---

## 2. Fetch Unified Dashboard Payload

Aggregates active analytics out of Redis memory keys alongside a fixed array slice of historical transaction logs held by PostgreSQL.

### Route

```http
GET /api/metrics/dashboard
```

### Payload Output

```json
{
  "totalRequests": 8,
  "statusCodes": {
    "200": "8"
  },
  "recentLogs": [
    {
      "id": "01a6e2c7-975a-4f0c-8845-3837edd73a11",
      "endpoint": "/api/status",
      "httpMethod": "GET",
      "responseTimeMs": 142,
      "statusCode": 200,
      "timestamp": "2026-05-23T11:26:12.715521Z"
    }
  ]
}
```

---

# 🛠️ Infrastructure Sanity Verification

To inspect operational counts directly inside the active memory buffer, check the containerized Redis CLI:

```bash
docker exec -it scalewatch-cache redis-cli ping
# Output: PONG

docker exec -it scalewatch-cache redis-cli GET scalewatch:metrics:total_requests
# Output: "8"
```