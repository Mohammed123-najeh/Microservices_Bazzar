# Bazar Order Service

Microservice for handling book purchase orders with replication support.

## Features

- Purchase order processing
- Integration with Catalog Service
- Order replication across service replicas
- Failed order logging

## API Endpoints

- `POST /purchase/{itemNumber}` - Purchase a book
- `POST /purchase/replicate` - Replicate order to other replicas

## Environment Variables

- `CATALOG_SERVICE_URL` - Catalog service URL
- `REPLICA_URLS` - Comma-separated list of replica URLs
- `APP_ENV` - Application environment
- `APP_DEBUG` - Debug mode
- `DB_CONNECTION` - Database connection type
- `DB_DATABASE` - Database path
