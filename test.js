// Test file to verify all API endpoints
// Run this after starting the server with: node test.js

const testEndpoint = async (url, method, body = null) => {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };
    
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    const response = await fetch(url, options);
    const data = await response.json();
    
    return {
      status: response.status,
      data
    };
  } catch (error) {
    return {
      status: 'ERROR',
      data: { error: error.message }
    };
  }
};

const runTests = async () => {
  const baseUrl = 'http://localhost:3000';
  
  console.log('🧪 Testing Bajaj Assessment API\n');
  console.log('='.repeat(50));
  
  // Test 1: Health Check
  console.log('\n📍 Test 1: GET /health');
  const healthResult = await testEndpoint(`${baseUrl}/health`, 'GET');
  console.log(`Status: ${healthResult.status}`);
  console.log('Response:', JSON.stringify(healthResult.data, null, 2));
  
  // Test 2: Fibonacci
  console.log('\n📍 Test 2: POST /bfhl - Fibonacci');
  const fibResult = await testEndpoint(`${baseUrl}/bfhl`, 'POST', { fibonacci: 7 });
  console.log(`Status: ${fibResult.status}`);
  console.log('Response:', JSON.stringify(fibResult.data, null, 2));
  
  // Test 3: Prime
  console.log('\n📍 Test 3: POST /bfhl - Prime');
  const primeResult = await testEndpoint(`${baseUrl}/bfhl`, 'POST', { prime: [2, 4, 7, 9, 11] });
  console.log(`Status: ${primeResult.status}`);
  console.log('Response:', JSON.stringify(primeResult.data, null, 2));
  
  // Test 4: LCM
  console.log('\n📍 Test 4: POST /bfhl - LCM');
  const lcmResult = await testEndpoint(`${baseUrl}/bfhl`, 'POST', { lcm: [12, 18, 24] });
  console.log(`Status: ${lcmResult.status}`);
  console.log('Response:', JSON.stringify(lcmResult.data, null, 2));
  
  // Test 5: HCF
  console.log('\n📍 Test 5: POST /bfhl - HCF');
  const hcfResult = await testEndpoint(`${baseUrl}/bfhl`, 'POST', { hcf: [24, 36, 60] });
  console.log(`Status: ${hcfResult.status}`);
  console.log('Response:', JSON.stringify(hcfResult.data, null, 2));
  
  // Test 6: AI
  console.log('\n📍 Test 6: POST /bfhl - AI');
  const aiResult = await testEndpoint(`${baseUrl}/bfhl`, 'POST', { AI: 'What is the capital city of Maharashtra?' });
  console.log(`Status: ${aiResult.status}`);
  console.log('Response:', JSON.stringify(aiResult.data, null, 2));
  
  // Test 7: Empty body error
  console.log('\n📍 Test 7: POST /bfhl - Empty body (should fail)');
  const emptyResult = await testEndpoint(`${baseUrl}/bfhl`, 'POST', {});
  console.log(`Status: ${emptyResult.status}`);
  console.log('Response:', JSON.stringify(emptyResult.data, null, 2));
  
  // Test 8: Multiple keys error
  console.log('\n📍 Test 8: POST /bfhl - Multiple keys (should fail)');
  const multiResult = await testEndpoint(`${baseUrl}/bfhl`, 'POST', { fibonacci: 5, prime: [2, 3] });
  console.log(`Status: ${multiResult.status}`);
  console.log('Response:', JSON.stringify(multiResult.data, null, 2));
  
  // Test 9: Invalid input type
  console.log('\n📍 Test 9: POST /bfhl - Invalid fibonacci input (should fail)');
  const invalidResult = await testEndpoint(`${baseUrl}/bfhl`, 'POST', { fibonacci: 'abc' });
  console.log(`Status: ${invalidResult.status}`);
  console.log('Response:', JSON.stringify(invalidResult.data, null, 2));
  
  // Test 10: Negative fibonacci
  console.log('\n📍 Test 10: POST /bfhl - Negative fibonacci (should fail)');
  const negResult = await testEndpoint(`${baseUrl}/bfhl`, 'POST', { fibonacci: -5 });
  console.log(`Status: ${negResult.status}`);
  console.log('Response:', JSON.stringify(negResult.data, null, 2));
  
  // Test 11: Edge case - Fibonacci 0
  console.log('\n📍 Test 11: POST /bfhl - Fibonacci 0');
  const fib0Result = await testEndpoint(`${baseUrl}/bfhl`, 'POST', { fibonacci: 0 });
  console.log(`Status: ${fib0Result.status}`);
  console.log('Response:', JSON.stringify(fib0Result.data, null, 2));
  
  // Test 12: Edge case - Fibonacci 1
  console.log('\n📍 Test 12: POST /bfhl - Fibonacci 1');
  const fib1Result = await testEndpoint(`${baseUrl}/bfhl`, 'POST', { fibonacci: 1 });
  console.log(`Status: ${fib1Result.status}`);
  console.log('Response:', JSON.stringify(fib1Result.data, null, 2));
  
  // Test 13: Prime with no primes
  console.log('\n📍 Test 13: POST /bfhl - Prime with no primes');
  const noPrimeResult = await testEndpoint(`${baseUrl}/bfhl`, 'POST', { prime: [4, 6, 8, 9] });
  console.log(`Status: ${noPrimeResult.status}`);
  console.log('Response:', JSON.stringify(noPrimeResult.data, null, 2));
  
  // Test 14: 404 endpoint
  console.log('\n📍 Test 14: GET /invalid - 404 test');
  const notFoundResult = await testEndpoint(`${baseUrl}/invalid`, 'GET');
  console.log(`Status: ${notFoundResult.status}`);
  console.log('Response:', JSON.stringify(notFoundResult.data, null, 2));
  
  console.log('\n' + '='.repeat(50));
  console.log('✅ All tests completed!\n');
};

// Check if fetch is available (Node 18+)
if (typeof fetch === 'undefined') {
  console.error('❌ This test requires Node.js 18+ with native fetch support');
  console.log('Please upgrade Node.js or use a testing library like node-fetch');
  process.exit(1);
}

runTests();
