# Deployment Guide

## Docker Deployment

Build and run the service using Docker:

```bash
docker build -t bazar-order-service .
docker run -p 8080:8080 bazar-order-service
```

## Environment Configuration

Set the following environment variables:
- `CATALOG_SERVICE_URL`: URL of the catalog service
- `REPLICA_URLS`: Comma-separated replica URLs
- `DB_DATABASE`: Path to SQLite database file
