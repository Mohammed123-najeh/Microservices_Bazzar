# 🏛️ Bazar Microservices System

<div align="center">

![Microservices](https://img.shields.io/badge/Architecture-Microservices-blue)
![.NET](https://img.shields.io/badge/.NET-9.0-512BD4?logo=dotnet)
![Node.js](https://img.shields.io/badge/Node.js-18-339933?logo=node.js)
![PHP](https://img.shields.io/badge/PHP-8.2-777BB4?logo=php)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)

**A production-ready distributed microservices system for bookstore catalog management with replication, intelligent caching, and load balancing.**

[Features](#-features) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [Performance](#-performance-results) • [Documentation](#-documentation)

</div>

---

## 📋 Overview

The **Bazar Microservices System** is a comprehensive e-commerce platform demonstrating enterprise-level distributed systems architecture. Built with a polyglot approach, it showcases high availability, performance optimization, and fault tolerance through replication, caching, and load balancing.

### 🎯 Key Achievements

- ⚡ **97% Performance Improvement** - Achieved through intelligent in-memory caching
- 🔄 **High Availability** - Multi-replica architecture with automatic failover
- ⚖️ **Load Balancing** - Round-robin distribution across service replicas
- 🔒 **Strong Consistency** - Server-push cache invalidation ensures data accuracy
- 🐳 **Containerized** - Full Docker deployment for easy scaling

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔄 **Replication** | Two replicas of Catalog and Order services for fault tolerance |
| ⚖️ **Load Balancing** | Round-robin distribution ensures even load across replicas |
| 💾 **Intelligent Caching** | In-memory cache with server-push invalidation for read operations |
| 🛡️ **High Availability** | System continues operating seamlessly if one replica fails |
| 📈 **Performance** | 97% faster response times (650ms → 15ms) for cached reads |
| 🎯 **Consistency** | Strong consistency through automatic cache invalidation |

---

## 🏗️ Architecture

### System Diagram

```
                    ┌─────────────┐
                    │   Client    │
                    └──────┬──────┘
                           │
                    ┌──────▼──────────────────────┐
                    │   Gateway Service           │
                    │   (Node.js/Express)         │
                    │   Port: 3000                │
                    │   • Load Balancing          │
                    │   • Caching Layer           │
                    │   • Request Routing         │
                    └──────┬──────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
   ┌────▼─────┐      ┌─────▼─────┐    ┌──────▼──────┐
   │ Catalog  │      │  Catalog  │    │   Order     │
   │Service 1 │◄────►│Service 2  │    │  Service 1  │
   │ :5000    │      │ :5002     │    │   :5001     │
   │ (.NET)   │      │ (.NET)    │    │   (PHP)     │
   └──────────┘      └───────────┘    └──────┬──────┘
                                              │
                                       ┌──────▼──────┐
                                       │   Order     │
                                       │  Service 2  │
                                       │   :5003     │
                                       │   (PHP)     │
                                       └─────────────┘

    ┌─────────────────────────────────────────────────┐
    │         Replication Flow (Automatic)            │
    └─────────────────────────────────────────────────┘
```

### Components

- **Gateway Service** (Node.js/Express) - API gateway with caching and load balancing
- **Catalog Service** (.NET 9.0/C#) - Book inventory management (2 replicas)
- **Order Service** (PHP 8.2/Lumen) - Purchase order processing (2 replicas)

---

## 🚀 Quick Start

### Prerequisites

- **Docker** (version 20.10+)
- **Docker Compose** (version 1.29+)
- **Node.js** (optional, for performance testing)

### Installation & Running

```bash
# Clone the repository
git clone https://github.com/Mohammed123-najeh/Microservices_Bazzar.git
cd Microservices_Bazzar/Bazar-Catlog-Service

# Start all services with Docker Compose
docker-compose up --build

# Services will be available at:
# Gateway:      http://localhost:3000
# Catalog-1:    http://localhost:5000
# Catalog-2:    http://localhost:5002
# Order-1:      http://localhost:5001
# Order-2:      http://localhost:5003
```

### Running Performance Tests

```bash
# Run automated performance tests
node performance-test.js

# View detailed results
cat performance_results.csv
```

---

## 📡 API Endpoints

### Read Operations (Cached) ⚡

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/books/search/{topic}` | Search books by topic (cached) |
| `GET` | `/books/info/{id}` | Get book information by ID (cached) |

### Write Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| `PATCH` | `/books/cost/{id}` | Update book cost |
| `PATCH` | `/books/stock/{id}` | Update book stock (increase/decrease) |
| `POST` | `/purchase/{id}` | Purchase a book |

### Example Requests

```bash
# Search books by topic
curl http://localhost:3000/books/search/distributed-systems

# Get book information
curl http://localhost:3000/books/info/1

# Update book cost
curl -X PATCH http://localhost:3000/books/cost/1 \
  -H "Content-Type: application/json" \
  -d '{"cost": 29.99}'

# Purchase a book
curl -X POST http://localhost:3000/purchase/1
```

---

## 📊 Performance Results

### Response Times

| Operation Type | Response Time | Improvement |
|---------------|---------------|-------------|
| **Cache Miss** (First Request) | ~650ms | Baseline |
| **Cache Hit** (Subsequent Requests) | ~15ms | **97% faster** |
| **Write Operations** | ~300ms | Includes invalidation & replication |

### Performance Analysis

- **97% reduction** in response time for cached read operations
- **~50-100x speed improvement** for frequently accessed data
- **Reduced backend load** by serving cached data
- **Better user experience** with near-instantaneous responses

### Cache Statistics

- Cache stores only essential data (ID, title, price, quantity)
- Automatic invalidation on writes ensures consistency
- Smart invalidation handles both direct queries and search results

---

## 🔧 Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Gateway** | Node.js, Express.js, http-proxy-middleware | API routing, caching, load balancing |
| **Catalog Service** | .NET 9.0, C#, ASP.NET Core | Book inventory management |
| **Order Service** | PHP 8.2, Lumen Framework | Purchase order processing |
| **Containerization** | Docker, Docker Compose | Service orchestration |
| **Database** | SQLite | Per-replica data storage |
| **Communication** | HTTP/REST APIs, JSON | Inter-service communication |

---

## 🎓 Key Concepts Demonstrated

### 1. Microservices Architecture
- Service separation by business domain
- Independent deployment and scaling
- Polyglot technology stack

### 2. Replication & High Availability
- Multi-replica architecture
- Automatic write propagation
- Fault tolerance and failover

### 3. Caching Strategy
- In-memory caching for performance
- Server-push invalidation for consistency
- Selective caching (read operations only)

### 4. Load Balancing
- Round-robin algorithm
- Even distribution across replicas
- Automatic failover

### 5. Containerization
- Docker-based deployment
- Service orchestration with Docker Compose
- Environment-based configuration

---

## 📚 Documentation

- 📖 [Project Report](PROJECT_REPORT.md) - Comprehensive project documentation
- 🛠️ [Setup Guide](SETUP_GUIDE.md) - Detailed setup and configuration
- ⚡ [Performance Testing](PERFORMANCE_TESTING.md) - Performance testing guide
- 📦 [Postman Collection](POSTMAN_COLLECTION.json) - API testing collection

---

## 🏆 Project Highlights

### Achievements

✅ **Distributed Systems Architecture** - Successfully implemented microservices pattern  
✅ **Performance Optimization** - Achieved 97% improvement through intelligent caching  
✅ **High Availability** - Multi-replica system with automatic failover  
✅ **Consistency Management** - Strong consistency through server-push invalidation  
✅ **Production Ready** - Fully containerized and deployable  

### Technical Skills Demonstrated

- Microservices design and implementation
- Distributed systems concepts (replication, consistency)
- Performance optimization and caching strategies
- Load balancing and fault tolerance
- Docker containerization and orchestration
- RESTful API design and implementation
- Polyglot programming (C#, Node.js, PHP)

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Mohammed Najeh**

- GitHub: [@Mohammed123-najeh](https://github.com/Mohammed123-najeh)
- Repository: [Microservices_Bazzar](https://github.com/Mohammed123-najeh/Microservices_Bazzar)

---

## 🙏 Acknowledgments

- Built as part of Distributed Operating Systems coursework
- Demonstrates enterprise-level microservices patterns
- Showcases best practices in distributed systems design

---

<div align="center">

**⭐ If you find this project helpful, please give it a star! ⭐**

Made with ❤️ using microservices architecture

</div>
