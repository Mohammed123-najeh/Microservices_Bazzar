const http = require('http');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'localhost';
const PORT = 3000;
const RESULTS_FILE = 'performance_results.csv';

// Test scenarios
const tests = [
    { name: 'Get Book Info (Cache Miss)', method: 'GET', path: '/books/info/1', body: null },
    { name: 'Get Book Info (Cache Hit)', method: 'GET', path: '/books/info/1', body: null },
    { name: 'Get Book Info (Cache Hit 2)', method: 'GET', path: '/books/info/1', body: null },
    { name: 'Search Books (Cache Miss)', method: 'GET', path: '/books/search/distributed systems', body: null },
    { name: 'Search Books (Cache Hit)', method: 'GET', path: '/books/search/distributed systems', body: null },
    { name: 'Update Book Cost (Write)', method: 'PATCH', path: '/books/cost/1', body: JSON.stringify({ cost: 35 }) },
    { name: 'Get Book Info After Invalidation (Cache Miss)', method: 'GET', path: '/books/info/1', body: null },
    { name: 'Purchase Book (Write)', method: 'POST', path: '/purchase/1', body: null },
    { name: 'Update Stock Increase (Write)', method: 'PATCH', path: '/books/stock/1', body: JSON.stringify({ increase: 5 }) },
    { name: 'Update Stock Decrease (Write)', method: 'PATCH', path: '/books/stock/1', body: JSON.stringify({ decrease: 1 }) },
];

// Results array
const results = [];

// Function to make HTTP request and measure time
function makeRequest(test, index) {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();
        
        const options = {
            hostname: BASE_URL,
            port: PORT,
            path: encodeURI(test.path),
            method: test.method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        };

        if (test.body) {
            options.headers['Content-Length'] = Buffer.byteLength(test.body);
        }

        const req = http.request(options, (res) => {
            let responseData = '';
            
            res.on('data', (chunk) => {
                responseData += chunk;
            });
            
            res.on('end', () => {
                const endTime = Date.now();
                const duration = endTime - startTime;
                
                const result = {
                    testNumber: index + 1,
                    testName: test.name,
                    method: test.method,
                    path: test.path,
                    statusCode: res.statusCode,
                    responseTime: duration,
                    timestamp: new Date().toISOString(),
                    success: res.statusCode >= 200 && res.statusCode < 300
                };
                
                results.push(result);
                console.log(`✓ ${test.name}: ${duration}ms (Status: ${res.statusCode})`);
                resolve(result);
            });
        });

        req.on('error', (error) => {
            const endTime = Date.now();
            const duration = endTime - startTime;
            
            const result = {
                testNumber: index + 1,
                testName: test.name,
                method: test.method,
                path: test.path,
                statusCode: 0,
                responseTime: duration,
                timestamp: new Date().toISOString(),
                success: false,
                error: error.message
            };
            
            results.push(result);
            console.error(`✗ ${test.name}: ${error.message}`);
            reject(error);
        });

        if (test.body) {
            req.write(test.body);
        }
        
        req.end();
    });
}

// Function to write results to CSV
function writeResultsToCSV() {
    const headers = ['Test Number', 'Test Name', 'Method', 'Path', 'Status Code', 'Response Time (ms)', 'Timestamp', 'Success'];
    const rows = results.map(r => [
        r.testNumber,
        `"${r.testName}"`,
        r.method,
        `"${r.path}"`,
        r.statusCode,
        r.responseTime,
        r.timestamp,
        r.success
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    fs.writeFileSync(RESULTS_FILE, csvContent, 'utf8');
    console.log(`\n✓ Results saved to ${RESULTS_FILE}`);
}

// Function to calculate statistics
function calculateStats() {
    const cacheMissTests = results.filter(r => r.testName.includes('Cache Miss'));
    const cacheHitTests = results.filter(r => r.testName.includes('Cache Hit'));
    const writeTests = results.filter(r => r.method === 'PATCH' || r.method === 'POST');

    const stats = {
        totalTests: results.length,
        cacheMiss: {
            count: cacheMissTests.length,
            avg: cacheMissTests.length > 0 
                ? (cacheMissTests.reduce((sum, r) => sum + r.responseTime, 0) / cacheMissTests.length).toFixed(2)
                : 0,
            min: cacheMissTests.length > 0 ? Math.min(...cacheMissTests.map(r => r.responseTime)) : 0,
            max: cacheMissTests.length > 0 ? Math.max(...cacheMissTests.map(r => r.responseTime)) : 0
        },
        cacheHit: {
            count: cacheHitTests.length,
            avg: cacheHitTests.length > 0
                ? (cacheHitTests.reduce((sum, r) => sum + r.responseTime, 0) / cacheHitTests.length).toFixed(2)
                : 0,
            min: cacheHitTests.length > 0 ? Math.min(...cacheHitTests.map(r => r.responseTime)) : 0,
            max: cacheHitTests.length > 0 ? Math.max(...cacheHitTests.map(r => r.responseTime)) : 0
        },
        write: {
            count: writeTests.length,
            avg: writeTests.length > 0
                ? (writeTests.reduce((sum, r) => sum + r.responseTime, 0) / writeTests.length).toFixed(2)
                : 0,
            min: writeTests.length > 0 ? Math.min(...writeTests.map(r => r.responseTime)) : 0,
            max: writeTests.length > 0 ? Math.max(...writeTests.map(r => r.responseTime)) : 0
        }
    };

    return stats;
}

// Main execution
async function runTests() {
    console.log('Starting Performance Tests...\n');
    console.log(`Base URL: http://${BASE_URL}:${PORT}\n`);
    
    for (let i = 0; i < tests.length; i++) {
        try {
            await makeRequest(tests[i], i);
            // Small delay between requests
            await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
            console.error(`Error in test ${i + 1}:`, error.message);
        }
    }
    
    console.log('\n' + '='.repeat(50));
    console.log('Performance Statistics');
    console.log('='.repeat(50));
    
    const stats = calculateStats();
    
    console.log(`\nTotal Tests: ${stats.totalTests}`);
    console.log(`\nCache Miss Requests:`);
    console.log(`  Count: ${stats.cacheMiss.count}`);
    console.log(`  Average: ${stats.cacheMiss.avg}ms`);
    console.log(`  Min: ${stats.cacheMiss.min}ms`);
    console.log(`  Max: ${stats.cacheMiss.max}ms`);
    
    console.log(`\nCache Hit Requests:`);
    console.log(`  Count: ${stats.cacheHit.count}`);
    console.log(`  Average: ${stats.cacheHit.avg}ms`);
    console.log(`  Min: ${stats.cacheHit.min}ms`);
    console.log(`  Max: ${stats.cacheHit.max}ms`);
    
    console.log(`\nWrite Requests (PATCH/POST):`);
    console.log(`  Count: ${stats.write.count}`);
    console.log(`  Average: ${stats.write.avg}ms`);
    console.log(`  Min: ${stats.write.min}ms`);
    console.log(`  Max: ${stats.write.max}ms`);
    
    if (stats.cacheHit.count > 0 && stats.cacheMiss.count > 0) {
        const improvement = ((stats.cacheMiss.avg - stats.cacheHit.avg) / stats.cacheMiss.avg * 100).toFixed(2);
        console.log(`\nCache Performance Improvement: ${improvement}% faster`);
    }
    
    writeResultsToCSV();
}

// Run the tests
runTests().catch(console.error);

