# API Documentation

## Endpoints

### POST /purchase/{itemNumber}

Purchase a book by item number.

**Parameters:**
- `itemNumber` (path): The ID of the book to purchase

**Response:**
```json
{
  "message": "Successfully purchased book 'Book Name'",
  "orderId": 1,
  "bookName": "Book Name",
  "orderDate": "2025-12-23T14:30:00Z"
}
```

### POST /purchase/replicate

Replicate an order to this service instance (internal use).

**Request Body:**
```json
{
  "book_id": 1,
  "book_name": "Book Name",
  "order_date": "2025-12-23T14:30:00Z",
  "status": "Completed"
}
```
