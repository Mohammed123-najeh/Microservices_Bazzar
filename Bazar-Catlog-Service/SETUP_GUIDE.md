# Bazar Service Setup Guide

Complete guide to set up and run the Bazar microservices system with replication and caching.

## Prerequisites

- **Docker** (version 20.10 or higher)
- **Docker Compose** (version 1.29 or higher)
- **Git** (optional, for cloning)

## Project Structure

```
Bazar-Catlog-Service/
├── Bazar-Gateway-Service/      # Node.js Gateway (Front-end)
├── Bazar-Catlog-Service/       # .NET Catalog Service (2 replicas)
├── Bazar-Order-Service/        # PHP Order Service (2 replicas)
└── docker-compose.yml          # Orchestration file
```

## Step-by-Step Setup

### Step 1: Navigate to Project Directory

```bash
cd Bazar-Catlog-Service
```

### Step 2: Build and Start All Services

```bash
docker-compose up --build
```

This command will:
- Build Docker images for all services
- Start all containers:
  - Gateway service (port 3000)
  - Catalog service replica 1 (port 5000)
  - Catalog service replica 2 (port 5002)
  - Order service replica 1 (port 5001)
  - Order service replica 2 (port 5003)

### Step 3: Verify Services are Running

Check if all containers are running:

```bash
docker-compose ps
```

You should see 5 services running:
- `gateway-service`
- `catalog-service-1`
- `catalog-service-2`
- `order-service-1`
- `order-service-2`

### Step 4: Test the Gateway

Open your browser or use curl:

```bash
curl http://localhost:3000/
```

Expected response:
```json
{
  "message": "Bazar Gateway Service",
  "endpoints": {
    "catalog": "/books/*",
    "order": "/purchase/*",
    "metrics": "/metrics",
    "cache": "/cache/toggle"
  }
}
```

## Running in Background

To run services in the background (detached mode):

```bash
docker-compose up -d --build
```

To view logs:

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f gateway
docker-compose logs -f catalog-service-1
```

## Stopping Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (clears databases)
docker-compose down -v
```

## Testing with Postman

### Import Postman Collection

1. Open Postman
2. Click **Import** button
3. Select `POSTMAN_COLLECTION.json` file
4. The collection will be imported with all endpoints

### Available Endpoints

#### Gateway Info
- `GET /` - Get gateway information

#### Catalog - Read Operations (Cached)
- `GET /books/search/{topic}` - Search books by topic
- `GET /books/info/{id}` - Get book information by ID

#### Catalog - Write Operations
- `PATCH /books/cost/{id}` - Update book cost (invalidates cache)
- `PATCH /books/stock/{id}` - Update book stock (invalidates cache)
  - Body: `{"increase": 5}` or `{"decrease": 1}`

#### Order Operations
- `POST /purchase/{id}` - Purchase a book

#### Performance Metrics
- `GET /metrics` - Get performance metrics
- `GET /metrics/csv` - Export metrics as CSV
- `POST /metrics/reset` - Reset all metrics
- `POST /cache/toggle` - Toggle cache on/off

## Testing Scenarios

### Scenario 1: Test Cache Performance

1. **Reset metrics:**
   ```
   POST http://localhost:3000/metrics/reset
   ```

2. **Make first request (cache miss):**
   ```
   GET http://localhost:3000/books/info/1
   ```

3. **Make second request (cache hit):**
   ```
   GET http://localhost:3000/books/info/1
   ```

4. **Check metrics:**
   ```
   GET http://localhost:3000/metrics
   ```

   You should see:
   - `cacheMiss.count: 1` (first request)
   - `cached.count: 1` (second request)
   - `cached.avg_ms` should be much lower than `cacheMiss.avg_ms`

### Scenario 2: Test Cache Invalidation

1. **Cache a book:**
   ```
   GET http://localhost:3000/books/info/1
   ```

2. **Update book cost (invalidates cache):**
   ```
   PATCH http://localhost:3000/books/cost/1
   Body: {"cost": 40}
   ```

3. **Get book info again (cache miss):**
   ```
   GET http://localhost:3000/books/info/1
   ```

4. **Check metrics:**
   ```
   GET http://localhost:3000/metrics
   ```

   You should see `invalidation.count` increased.

### Scenario 3: Compare Cache vs No Cache

1. **With cache enabled:**
   ```
   POST http://localhost:3000/metrics/reset
   GET http://localhost:3000/books/info/1 (multiple times)
   GET http://localhost:3000/metrics
   ```

2. **Disable cache:**
   ```
   POST http://localhost:3000/cache/toggle
   POST http://localhost:3000/metrics/reset
   GET http://localhost:3000/books/info/1 (multiple times)
   GET http://localhost:3000/metrics
   ```

3. **Compare average response times:**
   - Cached: Should be very fast (< 5ms)
   - Uncached: Should be slower (depends on backend)

### Scenario 4: Test Replication

1. **Make a purchase:**
   ```
   POST http://localhost:3000/purchase/1
   ```

2. **Check both order service replicas:**
   - Both should have the same order in their databases
   - Check logs: `docker-compose logs order-service-1` and `order-service-2`

3. **Update book stock:**
   ```
   PATCH http://localhost:3000/books/stock/1
   Body: {"increase": 5}
   ```

4. **Check both catalog service replicas:**
   - Both should have updated stock
   - Check logs: `docker-compose logs catalog-service-1` and `catalog-service-2`

## Troubleshooting

### Services Not Starting

1. **Check Docker is running:**
   ```bash
   docker ps
   ```

2. **Check for port conflicts:**
   - Port 3000 (Gateway)
   - Port 5000, 5002 (Catalog)
   - Port 5001, 5003 (Order)

3. **View error logs:**
   ```bash
   docker-compose logs
   ```

### Database Issues

If databases are corrupted, reset them:

```bash
docker-compose down -v
docker-compose up --build
```

### Cache Not Working

1. **Check cache is enabled:**
   ```
   GET http://localhost:3000/metrics
   ```
   Should show `"cacheEnabled": true`

2. **Toggle cache:**
   ```
   POST http://localhost:3000/cache/toggle
   ```

### Replication Not Working

1. **Check service logs:**
   ```bash
   docker-compose logs catalog-service-1
   docker-compose logs catalog-service-2
   ```

2. **Verify network connectivity:**
   ```bash
   docker-compose exec catalog-service-1 ping catalog-service-2
   ```

## Performance Testing

### Load Testing with Apache Bench

```bash
# Test cached endpoint (should be fast)
ab -n 1000 -c 10 http://localhost:3000/books/info/1

# Test uncached endpoint
# First disable cache
curl -X POST http://localhost:3000/cache/toggle
ab -n 1000 -c 10 http://localhost:3000/books/info/1
```

### Export Metrics for Analysis

```bash
# Get CSV metrics
curl http://localhost:3000/metrics/csv > metrics.csv

# Open in Excel or analyze with Python
```

## Environment Variables

Key environment variables (set in `docker-compose.yml`):

- `GATEWAY_URL`: URL of gateway service (for cache invalidation)
- `REPLICA_URLS`: Comma-separated list of replica URLs
- `CATALOG_SERVICE_URLS`: Comma-separated catalog service URLs
- `ORDER_SERVICE_URLS`: Comma-separated order service URLs

## Architecture Overview

```
Client
  ↓
Gateway (Port 3000)
  ├─→ Catalog Service 1 (Port 5000) ──┐
  ├─→ Catalog Service 2 (Port 5002) ──┼─→ Replication
  ├─→ Order Service 1 (Port 5001)   ───┘
  └─→ Order Service 2 (Port 5003) ───┐
                                      └─→ Replication
```

## Next Steps

1. Import the Postman collection
2. Run through the testing scenarios
3. Check performance metrics
4. Analyze cache effectiveness
5. Test replication consistency

## Support

For issues or questions:
- Check service logs: `docker-compose logs [service-name]`
- Verify all services are running: `docker-compose ps`
- Check network connectivity: `docker network ls`
