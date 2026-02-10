require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const PORT = process.env.PORT || 3000;

// Official email
const OFFICIAL_EMAIL = 'gouri1208.be23@chitkarauniversity.edu.in';

// Initialize Gemini AI with API key
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.error('ERROR: GEMINI_API_KEY environment variable is not set!');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Rate limiting
// NOTE: Limits are intentionally set high to prevent blocking during testing
// by third-party tools and automated test suites
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per 15 minutes (increased for testing)
  message: { is_success: false, error: 'Too many requests, please try again later.' }
});
app.use(limiter);

// Utility Functions

/**
 * Generate Fibonacci series up to n terms
 */
function generateFibonacci(n) {
  if (!Number.isInteger(n)) {
    throw new Error('Input must be an integer');
  }
  if (n < 0) {
    throw new Error('Input must be non-negative');
  }
  if (n === 0) return [];
  if (n === 1) return [0];
  
  const fib = [0, 1];
  for (let i = 2; i < n; i++) {
    fib.push(fib[i - 1] + fib[i - 2]);
  }
  return fib;
}

/**
 * Check if a number is prime
 */
function isPrime(num) {
  if (!Number.isInteger(num)) return false;
  if (num <= 1) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;
  
  const sqrt = Math.sqrt(num);
  for (let i = 3; i <= sqrt; i += 2) {
    if (num % i === 0) return false;
  }
  return true;
}

/**
 * Filter prime numbers from array
 */
function filterPrimes(arr) {
  if (!Array.isArray(arr)) {
    throw new Error('Input must be an array');
  }
  if (arr.length === 0) {
    throw new Error('Array cannot be empty');
  }
  
  const primes = arr.filter(num => {
    if (!Number.isInteger(num)) {
      throw new Error('All elements must be integers');
    }
    return isPrime(num);
  });
  
  return primes;
}

/**
 * Calculate GCD (HCF) of two numbers
 */
function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

/**
 * Calculate HCF of array
 */
function calculateHCF(arr) {
  if (!Array.isArray(arr)) {
    throw new Error('Input must be an array');
  }
  if (arr.length === 0) {
    throw new Error('Array cannot be empty');
  }
  
  for (const num of arr) {
    if (!Number.isInteger(num)) {
      throw new Error('All elements must be integers');
    }
    if (num === 0) {
      throw new Error('Array cannot contain zero');
    }
  }
  
  let result = Math.abs(arr[0]);
  for (let i = 1; i < arr.length; i++) {
    result = gcd(result, arr[i]);
  }
  return result;
}

/**
 * Calculate LCM of two numbers
 */
function lcm(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  if (a === 0 || b === 0) return 0;
  return (a * b) / gcd(a, b);
}

/**
 * Calculate LCM of array
 */
function calculateLCM(arr) {
  if (!Array.isArray(arr)) {
    throw new Error('Input must be an array');
  }
  if (arr.length === 0) {
    throw new Error('Array cannot be empty');
  }
  
  for (const num of arr) {
    if (!Number.isInteger(num)) {
      throw new Error('All elements must be integers');
    }
    if (num === 0) {
      throw new Error('Array cannot contain zero');
    }
  }
  
  let result = Math.abs(arr[0]);
  for (let i = 1; i < arr.length; i++) {
    result = lcm(result, arr[i]);
  }
  return result;
}

/**
 * AI response using Gemini API - returns single word answer
 * NOTE: The provided API key may have quota limits.I got my key from:
 * https://aistudio.google.com/api-keys
 */
async function getAIResponse(question) {
  if (typeof question !== 'string') {
    throw new Error('Question must be a string');
  }
  
  const trimmedQuestion = question.trim();
  if (trimmedQuestion.length === 0) {
    throw new Error('Question cannot be empty');
  }
  
  try {
    // Use gemini-3-flash-preview model
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Answer the following question with ONLY a single word, no punctuation, no explanation: ${trimmedQuestion}`,
    });
    
    const text = response.text.trim();
    
    // Extract first word if response contains multiple words
    const singleWord = text.split(/\s+/)[0].replace(/[.,!?;:]/g, '');
    
    return singleWord || 'Unknown';
    
  } catch (error) {
    const errorMsg = error.message || JSON.stringify(error);
    console.error('Gemini API error:', errorMsg);
    
    // Check if it's a quota error
    if (errorMsg.includes('quota') || errorMsg.includes('429')) {
      throw new Error('AI service quota exceeded. Please use your own Gemini API key.');
    }
    
    // Fallback response if API fails
    return 'Unknown';
  }
}

// Validation middleware
function validateRequest(req, res, next) {
  const body = req.body;
  
  // Check if body is empty
  if (!body || Object.keys(body).length === 0) {
    return res.status(400).json({
      is_success: false,
      error: 'Request body cannot be empty'
    });
  }
  
  // Check if exactly one key is present
  const keys = Object.keys(body);
  const validKeys = ['fibonacci', 'prime', 'lcm', 'hcf', 'AI'];
  const providedValidKeys = keys.filter(key => validKeys.includes(key));
  
  if (providedValidKeys.length === 0) {
    return res.status(400).json({
      is_success: false,
      error: 'Request must contain exactly one of: fibonacci, prime, lcm, hcf, AI'
    });
  }
  
  if (providedValidKeys.length > 1) {
    return res.status(400).json({
      is_success: false,
      error: 'Request must contain exactly one key, found multiple'
    });
  }
  
  if (keys.length > 1) {
    return res.status(400).json({
      is_success: false,
      error: 'Request must contain exactly one key'
    });
  }
  
  next();
}

// Routes

/**
 * GET /health - Health check endpoint
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});

/**
 * POST /bfhl - Main API endpoint
 */
app.post('/bfhl', validateRequest, async (req, res) => {
  try {
    const body = req.body;
    const key = Object.keys(body)[0];
    const value = body[key];
    
    let data;
    
    switch (key) {
      case 'fibonacci':
        // Validate fibonacci input
        if (!Number.isInteger(value)) {
          return res.status(400).json({
            is_success: false,
            error: 'Fibonacci input must be an integer'
          });
        }
        if (value < 0) {
          return res.status(400).json({
            is_success: false,
            error: 'Fibonacci input must be non-negative'
          });
        }
        if (value > 1000) {
          return res.status(400).json({
            is_success: false,
            error: 'Fibonacci input too large (max: 1000)'
          });
        }
        data = generateFibonacci(value);
        break;
      
      case 'prime':
        // Validate prime input
        if (!Array.isArray(value)) {
          return res.status(400).json({
            is_success: false,
            error: 'Prime input must be an array'
          });
        }
        if (value.length === 0) {
          return res.status(400).json({
            is_success: false,
            error: 'Prime array cannot be empty'
          });
        }
        if (value.length > 10000) {
          return res.status(400).json({
            is_success: false,
            error: 'Prime array too large (max: 10000)'
          });
        }
        for (const num of value) {
          if (!Number.isInteger(num)) {
            return res.status(400).json({
              is_success: false,
              error: 'All prime array elements must be integers'
            });
          }
        }
        data = filterPrimes(value);
        break;
      
      case 'lcm':
        // Validate lcm input
        if (!Array.isArray(value)) {
          return res.status(400).json({
            is_success: false,
            error: 'LCM input must be an array'
          });
        }
        if (value.length === 0) {
          return res.status(400).json({
            is_success: false,
            error: 'LCM array cannot be empty'
          });
        }
        if (value.length > 1000) {
          return res.status(400).json({
            is_success: false,
            error: 'LCM array too large (max: 1000)'
          });
        }
        for (const num of value) {
          if (!Number.isInteger(num)) {
            return res.status(400).json({
              is_success: false,
              error: 'All LCM array elements must be integers'
            });
          }
          if (num === 0) {
            return res.status(400).json({
              is_success: false,
              error: 'LCM array cannot contain zero'
            });
          }
        }
        data = calculateLCM(value);
        break;
      
      case 'hcf':
        // Validate hcf input
        if (!Array.isArray(value)) {
          return res.status(400).json({
            is_success: false,
            error: 'HCF input must be an array'
          });
        }
        if (value.length === 0) {
          return res.status(400).json({
            is_success: false,
            error: 'HCF array cannot be empty'
          });
        }
        if (value.length > 1000) {
          return res.status(400).json({
            is_success: false,
            error: 'HCF array too large (max: 1000)'
          });
        }
        for (const num of value) {
          if (!Number.isInteger(num)) {
            return res.status(400).json({
              is_success: false,
              error: 'All HCF array elements must be integers'
            });
          }
          if (num === 0) {
            return res.status(400).json({
              is_success: false,
              error: 'HCF array cannot contain zero'
            });
          }
        }
        data = calculateHCF(value);
        break;
      
      case 'AI':
        // Validate AI input
        if (typeof value !== 'string') {
          return res.status(400).json({
            is_success: false,
            error: 'AI input must be a string'
          });
        }
        if (value.trim().length === 0) {
          return res.status(400).json({
            is_success: false,
            error: 'AI question cannot be empty'
          });
        }
        // Call async Gemini API
        data = await getAIResponse(value);
        break;
      
      default:
        return res.status(400).json({
          is_success: false,
          error: 'Invalid key provided'
        });
    }
    
    // Success response
    res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data: data
    });
    
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(400).json({
      is_success: false,
      error: error.message || 'Internal server error'
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    is_success: false,
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`API endpoint: http://localhost:${PORT}/bfhl`);
});

module.exports = app;
