# Performance Testing Guide

This guide explains how to run performance tests for the Bazar Gateway Service.

## Files

1. **`performance-test.http`** - HTTP file for VS Code REST Client extension
2. **`performance-test.js`** - Node.js script that runs tests and logs results to CSV

## Method 1: Using Node.js Script (Recommended)

The Node.js script automatically measures response times and saves results to CSV.

### Prerequisites

- Node.js installed
- Gateway service running on `localhost:3000`

### Run the Tests

```bash
cd Bazar-Catlog-Service
node performance-test.js
```

### Output

The script will:
1. Run all test scenarios
2. Display results in the console
3. Save detailed results to `performance_results.csv`
4. Show statistics including:
   - Cache miss average response time
   - Cache hit average response time
   - Write request average response time
   - Performance improvement percentage

### CSV Output Format

The CSV file contains:
- Test Number
- Test Name
- HTTP Method
- Path
- Status Code
- Response Time (ms)
- Timestamp
- Success (true/false)

## Method 2: Using HTTP File (VS Code REST Client)

### Prerequisites

- VS Code with REST Client extension installed
- Gateway service running on `localhost:3000`

### Steps

1. Open `performance-test.http` in VS Code
2. Install REST Client extension if not already installed
3. Click "Send Request" above each test
4. Manually note the response times

**Note**: VS Code REST Client shows response time in the status bar, but it's not automatically logged to CSV.

## Test Scenarios

The performance test includes:

1. **Cache Miss Tests**: First requests to endpoints (no cache)
   - Get Book Info (Cache Miss)
   - Search Books (Cache Miss)

2. **Cache Hit Tests**: Subsequent requests (served from cache)
   - Get Book Info (Cache Hit)
   - Search Books (Cache Hit)

3. **Write Operations**: Tests that invalidate cache
   - Update Book Cost
   - Purchase Book
   - Update Stock (Increase/Decrease)

4. **Cache Invalidation Tests**: Requests after cache invalidation
   - Get Book Info After Invalidation

## Expected Results

### Cache Miss (First Request)
- Typical response time: **500-800ms**
- Includes: Network to backend, database query, processing, caching

### Cache Hit (Subsequent Requests)
- Typical response time: **1-20ms**
- Includes: Cache lookup, JSON serialization, network
- **~50-100x faster than cache miss**

### Write Operations
- Typical response time: **200-500ms**
- Includes: Cache invalidation, backend processing, replication

## Analyzing Results

1. **Open the CSV file** in Excel or any spreadsheet application
2. **Compare cache miss vs cache hit** times
3. **Calculate improvement**: `(cache_miss_avg - cache_hit_avg) / cache_miss_avg * 100`
4. **Plot graphs** showing response times over test sequence

## Example Analysis

```
Cache Miss Average: 650ms
Cache Hit Average:   15ms
Improvement:        97.7% faster
```

## Customizing Tests

Edit `performance-test.js` to:
- Add more test scenarios
- Change test intervals
- Modify endpoints
- Adjust request payloads

## Troubleshooting

**No results in CSV?**
- Check that Node.js script completed successfully
- Verify gateway service is running
- Check console for error messages

**High response times?**
- Ensure all services are running (catalog, order)
- Check network latency
- Verify database is initialized

**Cache not working?**
- Check that cache invalidation is happening correctly
- Verify cache is enabled in gateway
- Look for errors in service logs

