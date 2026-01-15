# Architecture

## Service Overview

The Bazar Order Service is a microservice responsible for processing book purchase orders.

## Components

- **PurchaseController**: Handles purchase requests and order processing
- **ReplicationService**: Manages data replication across service replicas
- **Order Model**: Represents order data in the database

## Integration

- Communicates with Catalog Service to check book availability
- Updates book stock in Catalog Service
- Replicates orders to other service replicas
