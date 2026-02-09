# High-Scale Energy Ingestion Engine (Express.js)

## Overview

This project implements a **high-scale telemetry ingestion and analytics backend** for an EV fleet platform. The system ingests real-time data from **Smart Meters (AC side)** and **Electric Vehicles (DC side)** at a high frequency (every minute), stores both **current state** and **historical telemetry**, and exposes an analytics API to compute **energy efficiency and performance metrics** over the last 24 hours.

The solution is designed to handle **millions of records per day** using efficient database modeling and query strategies.

---

## Tech Stack

* **Backend**: Node.js + Express.js
* **Database**: PostgreSQL
* **Validation**: Joi
* **DB Driver**: pg (connection pooling)

> Note: Docker was intentionally not used to keep local setup simple. The application runs directly with Node.js and PostgreSQL.

---

## Domain Understanding

### Data Sources

The system consumes two independent telemetry streams:

1. **Smart Meter (Grid Side – AC)**

   * Measures energy consumed from the utility grid
   * Key metric: `kwhConsumedAc`

2. **Vehicle / Charger (Vehicle Side – DC)**

   * Measures energy delivered to the battery
   * Key metrics: `kwhDeliveredDc`, `soc`, `batteryTemp`

### Power Loss Concept

In real-world charging:

* **AC Consumed > DC Delivered**
* Efficiency = `DC / AC`
* Efficiency below ~85% may indicate hardware faults or energy loss

---

## Architecture & Data Strategy

### Hot vs Cold Data Separation

To support both **real-time dashboards** and **long-term analytics**, data is split into two categories:

### 1. Cold Data (Historical Telemetry)

* **Append-only tables**
* Stores every 1-minute reading
* Optimized for write-heavy workloads and analytics

Tables:

* `vehicle_readings`
* `meter_readings`

### 2. Hot Data (Live State)

* Stores only the **latest state per entity**
* Optimized for fast reads

Tables:

* `vehicle_live_status`
* `meter_live_status`

This separation avoids scanning millions of historical rows to fetch current values.

---

## Persistence Logic: INSERT vs UPSERT

### Historical Path (Cold Data)

* Uses **INSERT only**
* Every telemetry event is stored permanently
* Enables accurate time-based analytics and audit trails

### Live Path (Hot Data)

* Uses **UPSERT (INSERT ... ON CONFLICT DO UPDATE)**
* Maintains a single row per vehicle/meter
* Enables constant-time access to current state

This strategy balances **high write throughput** with **fast read performance**.

---

## Database Indexing & Performance

To ensure analytics queries do not perform full table scans:

```sql
CREATE INDEX idx_vehicle_time ON vehicle_readings (vehicle_id, timestamp);
CREATE INDEX idx_meter_time ON meter_readings (meter_id, timestamp);
```

All analytical queries:

* Filter by `entity_id`
* Restrict results to a **24-hour time window**

This guarantees query performance remains stable even with tens of millions of records.

---

## API Design

### 1. Polymorphic Ingestion API

**Endpoint**:

```
POST /v1/ingest
```

The API dynamically detects the telemetry type using the `type` field.

#### Vehicle Payload

```json
{
  "type": "VEHICLE",
  "vehicleId": "EV001",
  "soc": 80,
  "kwhDeliveredDc": 5,
  "batteryTemp": 40,
  "timestamp": "2026-02-08T10:00:00Z"
}
```

#### Meter Payload

```json
{
  "type": "METER",
  "meterId": "EV001",
  "kwhConsumedAc": 6,
  "voltage": 230,
  "timestamp": "2026-02-08T10:00:00Z"
}
```

Each request:

1. Inserts data into a historical table
2. Updates the corresponding live-status table

---

### 2. Analytics API

**Endpoint**:

```
GET /v1/analytics/performance/:vehicleId
```

**Returns (last 24 hours):**

* Total AC energy consumed
* Total DC energy delivered
* Efficiency ratio (DC / AC)
* Average battery temperature

#### Sample Response

```json
{
  "totalAc": 15,
  "totalDc": 11,
  "efficiency": 0.7333,
  "avgBatteryTemp": 41
}
```

All calculations are performed using **aggregated queries** over indexed time ranges.

---

## Scalability Considerations (14.4M+ Records/Day)

### Expected Load

* ~10,000 devices
* 2 telemetry streams per device
* 1 record per minute

```
10,000 × 2 × 1,440 ≈ 28.8 million records/day
```

### How the system handles this scale

* Append-only writes (fast, lock-free)
* Connection pooling via `pg.Pool`
* Indexed time-series queries
* No full-table scans
* Constant-size live tables

### Scale Validation

Scalability was validated using PostgreSQL bulk inserts (`generate_series`) to simulate millions of telemetry records without stressing the API layer.

---

## Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file:

```env
PORT=3000
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=energy_ingestion
```

### 3. Run the server

```bash
node src/server.js
```

---

## Key Design Decisions

* Express.js chosen for simplicity and transparency
* PostgreSQL chosen for strong consistency and analytical capabilities
* Hot/Cold data separation to optimize read/write paths
* Application-layer aggregation for flexibility

---

## Conclusion

This project demonstrates a **production-style ingestion and analytics pipeline** capable of handling high-frequency IoT telemetry at scale. The architecture ensures data durability, fast analytics, and predictable performance under heavy load.

---

## Author

**Arpan Karmakar**
