# NeoTech ID & XSS Security Test Suite

This is a **consolidated security test suite** that contains ALL tests for both **Insecure Design (ID)** fixes and **XSS security** fixes for the NeoTech Automotive Center Management System. All security tests have been moved to this single location for easy management.

## 🎯 Purpose

This consolidated test suite validates security implementations for:
- **OWASP A04: Insecure Design** - Business logic validation, rate limiting, error handling
- **OWASP A03: Injection (XSS)** - Input sanitization, HTML filtering, DOM security

## 📁 Structure

```
backend/tests/id-xss-tests/
├── README.md                              # This file
├── runAllSecurityTests.js                 # Main consolidated test runner
├── businessLogicSecurity.test.js          # Business logic validation tests
├── xssSecurity.test.js                    # XSS prevention and security tests
├── errorHandlingSecurity.test.js          # Error handling security tests
├── rateLimitingSecurity.test.js           # Rate limiting tests
├── integrationSecurity.test.js            # Integration security tests
└── setup.js                               # Jest test setup with mocks
```

## 🚀 Running Tests

### Run All Consolidated Tests
```bash
cd backend/tests/id-xss-tests
node runAllSecurityTests.js
```

### Run with Jest (if available)
```bash
npx jest --testPathPattern=id-xss-tests
```

## 🧪 Test Categories

### 1. Insecure Design (ID) Security Tests
- ✅ **Business Logic Validation**
  - Consultation validation (length, business hours, daily limits)
  - Feedback validation (content, rating ranges)
  - Customer validation (email, age, phone)
- ✅ **Rate Limiting**
  - Request throttling per user
  - Daily consultation limits
  - Login attempt limiting
- ✅ **Error Handling**
  - Information leakage prevention
  - Secure error response structure
  - Stack trace sanitization

### 2. XSS Security Tests
- ✅ **HTML Sanitization**
  - Script tag removal
  - Dangerous attribute filtering (onclick, onload, etc.)
  - JavaScript URL prevention
- ✅ **Input Sanitization**
  - User content sanitization
  - Form input validation
  - File upload security
- ✅ **DOM Security**
  - Safe DOM manipulation
  - Content Security Policy (CSP)
  - Response sanitization

### 3. Integration Tests
- ✅ **End-to-end security validation**
- ✅ **Authentication and authorization**
- ✅ **Data privacy and consent**

## 📊 Test Output

The consolidated test runner provides:
- **Colored console output** with emojis for easy reading
- **Detailed statistics** per test suite (ID vs XSS)
- **Success rate calculations**
- **Error details** for failed tests
- **Security assessment** summary
- **Implementation status** overview

## 🔧 Customization

### Adding New Tests
1. Create new test files following the naming pattern (`*.test.js`)
2. Add require statements to `runAllSecurityTests.js` if needed
3. Update this README with the new test category

### Test Framework
The consolidated runner includes a lightweight mock framework that supports:
- `describe()` and `test()` functions
- `expect()` assertions with common matchers
- `beforeAll()` setup hooks
- Basic `jest.fn()` mocking

## 🛡️ Security Focus Areas

### OWASP A04: Insecure Design
- ✅ Business logic flaws prevention
- ✅ Missing rate limiting implementation
- ✅ Insufficient validation fixes
- ✅ Proper error handling

### OWASP A03: Injection (XSS)
- ✅ Cross-site scripting prevention
- ✅ Input sanitization
- ✅ Output encoding
- ✅ DOM-based XSS protection

## 🎯 Integration

This consolidated test suite is designed to be:
- **Self-contained** - Includes its own test framework mock
- **Comprehensive** - Covers both ID and XSS security fixes
- **Streamlined** - Removed redundant and duplicate test files
- **Independent** - Runs without external dependencies
- **Maintainable** - Clean, organized structure with minimal duplication

## 📈 Success Criteria

Tests pass when:
- All business validation rules are enforced
- XSS attacks are properly prevented
- Error messages don't leak sensitive information
- Rate limiting prevents abuse
- File uploads are properly validated
- DOM manipulation is secure

## 🔄 Continuous Integration

To integrate with CI/CD:
```bash
# Add to your CI script
cd backend/tests/id-xss-tests
node runAllSecurityTests.js
```

Exit codes:
- `0` - All tests passed
- `1` - Some tests failed

---

**Note**: This consolidated test suite contains all security tests for both Insecure Design and XSS vulnerabilities in one location for easy management and execution.