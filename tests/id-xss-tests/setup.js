/**
 * Test Setup Configuration
 * 
 * This file sets up the testing environment for security tests
 */

// Set test environment
process.env.NODE_ENV = 'test';
process.env.MONGO_TEST_URL = 'mongodb://localhost:27017/neotech_test';

// Mock environment variables for testing
process.env.JWT_SECRET = 'test_jwt_secret_key';
process.env.REDIS_URL = 'redis://localhost:6379';

// Global test timeout
jest.setTimeout(30000);

// Mock console methods to reduce test output noise during testing
const originalConsole = global.console;
global.console = {
  ...console,
  log: process.env.VERBOSE_TESTS ? originalConsole.log : jest.fn(),
  debug: jest.fn(),
  info: process.env.VERBOSE_TESTS ? originalConsole.info : jest.fn(),
  warn: originalConsole.warn, // Keep warnings
  error: originalConsole.error // Keep errors
};

// Mock audit logger to prevent file system operations during tests
jest.mock('../utils/auditLogger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  logSecurityEvent: jest.fn(),
  logDataAccess: jest.fn(),
  logBusinessOperation: jest.fn(),
  logAuthenticationEvent: jest.fn(),
  logRateLimitEvent: jest.fn(),
  SECURITY_EVENTS: {
    UNAUTHORIZED_ACCESS: 'UNAUTHORIZED_ACCESS_ATTEMPT',
    RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
    SUSPICIOUS_ACTIVITY: 'SUSPICIOUS_ACTIVITY',
    DATA_ACCESS: 'SENSITIVE_DATA_ACCESS',
    AUTHENTICATION_FAILURE: 'AUTHENTICATION_FAILURE',
    PERMISSION_DENIED: 'PERMISSION_DENIED',
    DATA_MODIFICATION: 'SENSITIVE_DATA_MODIFICATION'
  }
}));

// Mock Winston logger
jest.mock('winston', () => ({
  createLogger: jest.fn(() => ({
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn()
  })),
  format: {
    combine: jest.fn(),
    timestamp: jest.fn(),
    errors: jest.fn(),
    json: jest.fn(),
    printf: jest.fn()
  },
  transports: {
    File: jest.fn(),
    Console: jest.fn()
  }
}));

// Mock Redis for rate limiting tests (handle missing module gracefully)
try {
  jest.mock('redis', () => ({
    createClient: jest.fn(() => ({
      on: jest.fn(),
      connect: jest.fn(),
      disconnect: jest.fn(),
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      incr: jest.fn(),
      expire: jest.fn()
    }))
  }));
} catch (error) {
  // Redis module not installed, create manual mock
  jest.doMock('redis', () => ({
    createClient: jest.fn(() => ({
      on: jest.fn(),
      connect: jest.fn(),
      disconnect: jest.fn(),
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      incr: jest.fn(),
      expire: jest.fn()
    }))
  }));
}

// Mock rate-limit-redis (handle missing module gracefully)
try {
  jest.mock('rate-limit-redis', () => {
    return jest.fn().mockImplementation(() => ({
      incr: jest.fn((key, cb) => cb(null, { totalHits: 1, resetTime: Date.now() + 900000 })),
      decrement: jest.fn(),
      resetKey: jest.fn()
    }));
  });
} catch (error) {
  // rate-limit-redis module not installed, create manual mock
  jest.doMock('rate-limit-redis', () => {
    return jest.fn().mockImplementation(() => ({
      incr: jest.fn((key, cb) => cb(null, { totalHits: 1, resetTime: Date.now() + 900000 })),
      decrement: jest.fn(),
      resetKey: jest.fn()
    }));
  });
}

// Mock Mongoose for database operations
jest.mock('mongoose', () => ({
  connect: jest.fn().mockResolvedValue({}),
  connection: {
    readyState: 1,
    close: jest.fn().mockResolvedValue({}),
    db: {
      collection: jest.fn(() => ({
        findOne: jest.fn().mockResolvedValue(null),
        find: jest.fn().mockResolvedValue([]),
        insertOne: jest.fn().mockResolvedValue({ insertedId: 'test-id' }),
        updateOne: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
        deleteOne: jest.fn().mockResolvedValue({ deletedCount: 1 })
      }))
    }
  },
  Schema: jest.fn().mockImplementation(() => ({
    index: jest.fn(),
    pre: jest.fn(),
    post: jest.fn()
  })),
  model: jest.fn().mockImplementation((name, schema) => {
    const MockModel = function(data) {
      Object.assign(this, data);
      this._id = 'mock-id-' + Date.now();
    };
    
    MockModel.prototype.save = jest.fn().mockResolvedValue(this);
    MockModel.find = jest.fn().mockReturnValue({
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([])
    });
    MockModel.findById = jest.fn().mockReturnValue({
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(null)
    });
    MockModel.findOne = jest.fn().mockReturnValue({
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(null)
    });
    MockModel.findByIdAndUpdate = jest.fn().mockReturnValue({
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(null)
    });
    MockModel.findOneAndUpdate = jest.fn().mockResolvedValue(null);
    MockModel.findByIdAndDelete = jest.fn().mockResolvedValue(null);
    MockModel.deleteOne = jest.fn().mockResolvedValue({ deletedCount: 1 });
    MockModel.countDocuments = jest.fn().mockResolvedValue(0);
    MockModel.aggregate = jest.fn().mockResolvedValue([]);
    
    return MockModel;
  }),
  Types: {
    ObjectId: jest.fn().mockImplementation((id) => ({
      toString: () => id || 'mock-object-id',
      toHexString: () => id || 'mock-object-id'
    }))
  }
}));

// Mock Firebase for file upload tests
jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(() => ({}))
}));

jest.mock('firebase/storage', () => ({
  getStorage: jest.fn(() => ({})),
  ref: jest.fn(() => ({})),
  uploadBytesResumable: jest.fn().mockResolvedValue({
    ref: {}
  }),
  getDownloadURL: jest.fn().mockResolvedValue('https://mock-download-url.com/file.jpg'),
  deleteObject: jest.fn().mockResolvedValue({})
}));

// Mock Multer for file upload tests
jest.mock('multer', () => {
  const multer = jest.fn(() => ({
    single: jest.fn(() => (req, res, next) => {
      req.file = {
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
        buffer: Buffer.from('mock file content'),
        size: 1024
      };
      next();
    }),
    array: jest.fn(() => (req, res, next) => {
      req.files = [{
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
        buffer: Buffer.from('mock file content'),
        size: 1024
      }];
      next();
    })
  }));
  
  multer.memoryStorage = jest.fn(() => ({}));
  multer.diskStorage = jest.fn(() => ({}));
  multer.MulterError = class MulterError extends Error {
    constructor(message) {
      super(message);
      this.name = 'MulterError';
    }
  };
  
  return multer;
});

// Global cleanup after all tests
afterAll(async () => {
  // Close any open connections
  if (global.mongoConnection) {
    await global.mongoConnection.close();
  }
  
  // Clear all mocks
  jest.clearAllMocks();
  
  // Restore console
  global.console = originalConsole;
});

// Global setup before each test
beforeEach(() => {
  // Clear all mocks before each test
  jest.clearAllMocks();
});

// Helper functions for tests
global.testHelpers = {
  createMockUser: (overrides = {}) => ({
    _id: 'mock-user-id',
    firstName: 'Test',
    lastName: 'User',
    email: 'test@example.com',
    role: 'customer',
    ...overrides
  }),
  
  createMockConsultation: (overrides = {}) => ({
    _id: 'mock-consultation-id',
    userId: 'mock-user-id',
    issue: 'Test consultation issue that is long enough',
    vehicleType: 'car',
    status: 'pending',
    createdAt: new Date(),
    ...overrides
  }),
  
  createMockFeedback: (overrides = {}) => ({
    _id: 'mock-feedback-id',
    userId: 'mock-user-id',
    feedback: 'Great service!',
    rating: 5,
    consentGiven: true,
    isPublic: true,
    status: 'approved',
    createdAt: new Date(),
    ...overrides
  }),
  
  createMockJWT: (payload = {}) => {
    const jwt = require('jsonwebtoken');
    return jwt.sign({
      userId: 'mock-user-id',
      email: 'test@example.com',
      role: 'customer',
      ...payload
    }, process.env.JWT_SECRET, { expiresIn: '1h' });
  }
};

// Export for use in tests
module.exports = {
  testHelpers: global.testHelpers
};