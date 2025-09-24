const axios = require('axios');
const colors = require('colors');

class CSRFTester {
  constructor(baseURL = 'http://localhost:5000') {
    this.baseURL = baseURL;
    this.csrfToken = null;
    this.cookies = null;
  }

  async log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    switch (type) {
      case 'success':
        console.log(`[${timestamp}] ✓ ${message}`.green);
        break;
      case 'error':
        console.log(`[${timestamp}] ✗ ${message}`.red);
        break;
      case 'warning':
        console.log(`[${timestamp}] ⚠ ${message}`.yellow);
        break;
      default:
        console.log(`[${timestamp}] ℹ ${message}`.blue);
    }
  }

  async getCSRFToken() {
    try {
      this.log('Fetching CSRF token...');
      const response = await axios.get(`${this.baseURL}/csrf-token`);
      this.csrfToken = response.data.csrfToken;
      this.cookies = response.headers['set-cookie'];
      this.log(`CSRF token obtained: ${this.csrfToken.substring(0, 20)}...`, 'success');
      return true;
    } catch (error) {
      this.log(`Failed to get CSRF token: ${error.message}`, 'error');
      return false;
    }
  }

  async testProtectedEndpointWithToken() {
    try {
      this.log('Testing protected endpoint WITH valid CSRF token...');
      const response = await axios.get(`${this.baseURL}/test/test-endpoint`, {
        headers: {
          'X-CSRF-Token': this.csrfToken,
          'Cookie': this.cookies ? this.cookies.join('; ') : ''
        }
      });
      this.log('Protected endpoint accessible with valid token', 'success');
      return true;
    } catch (error) {
      this.log(`Protected endpoint test failed: ${error.response?.status} - ${error.response?.data?.message || error.message}`, 'error');
      return false;
    }
  }

  async testProtectedEndpointWithoutToken() {
    try {
      this.log('Testing protected endpoint WITHOUT CSRF token (should fail)...');
      const response = await axios.post(`${this.baseURL}/appointment/addmechanicalAppointment`, {
        maliciousData: 'This should be rejected'
      });
      this.log('SECURITY VULNERABILITY: Protected endpoint accessible without CSRF token!', 'error');
      return false;
    } catch (error) {
      if (error.response?.status === 403) {
        this.log('CSRF protection working: Request correctly rejected (403 Forbidden)', 'success');
        return true;
      } else {
        this.log(`Unexpected error: ${error.response?.status} - ${error.message}`, 'warning');
        return false;
      }
    }
  }

  async testExemptedEndpoint() {
    try {
      this.log('Testing exempted endpoint (GET requests) WITHOUT CSRF token...');
      // Test that GET requests are exempted from CSRF protection
      const response = await axios.get(`${this.baseURL}/csrf-token`);
      this.log('GET requests are exempted from CSRF protection (as expected)', 'success');
      return true;
    } catch (error) {
      if (error.response?.status === 403) {
        this.log('CONFIGURATION ERROR: GET requests should be exempted from CSRF protection!', 'error');
        return false;
      } else {
        this.log(`Unexpected error on exempted endpoint: ${error.response?.status} - ${error.message}`, 'warning');
        return false;
      }
    }
  }

  async testWithInvalidToken() {
    try {
      this.log('Testing with INVALID CSRF token (should fail)...');
      const response = await axios.post(`${this.baseURL}/appointment/addmechanicalAppointment`, {
        testData: 'test'
      }, {
        headers: {
          'X-CSRF-Token': 'invalid-token-12345',
          'Cookie': this.cookies ? this.cookies.join('; ') : ''
        }
      });
      this.log('SECURITY VULNERABILITY: Invalid CSRF token accepted!', 'error');
      return false;
    } catch (error) {
      if (error.response?.status === 403) {
        this.log('CSRF protection working: Invalid token correctly rejected', 'success');
        return true;
      } else {
        this.log(`Unexpected error with invalid token: ${error.response?.status} - ${error.message}`, 'warning');
        return false;
      }
    }
  }

  async runAllTests() {
    console.log('='.repeat(60).cyan);
    console.log('              CSRF PROTECTION TEST SUITE'.cyan.bold);
    console.log('='.repeat(60).cyan);
    console.log();

    const results = {
      tokenFetch: false,
      protectedWithToken: false,
      protectedWithoutToken: false,
      exemptedEndpoint: false,
      invalidToken: false
    };

    // Test 1: Get CSRF token
    results.tokenFetch = await this.getCSRFToken();
    console.log();

    if (results.tokenFetch) {
      // Test 2: Protected endpoint with valid token
      results.protectedWithToken = await this.testProtectedEndpointWithToken();
      console.log();

      // Test 3: Protected endpoint without token
      results.protectedWithoutToken = await this.testProtectedEndpointWithoutToken();
      console.log();

      // Test 4: Exempted endpoint
      results.exemptedEndpoint = await this.testExemptedEndpoint();
      console.log();

      // Test 5: Invalid token
      results.invalidToken = await this.testWithInvalidToken();
      console.log();
    }

    // Summary
    console.log('='.repeat(60).cyan);
    console.log('                    TEST SUMMARY'.cyan.bold);
    console.log('='.repeat(60).cyan);
    
    const testResults = [
      { name: 'CSRF Token Fetch', passed: results.tokenFetch },
      { name: 'Protected Endpoint (with token)', passed: results.protectedWithToken },
      { name: 'Protected Endpoint (without token)', passed: results.protectedWithoutToken },
      { name: 'Exempted Endpoint', passed: results.exemptedEndpoint },
      { name: 'Invalid Token Rejection', passed: results.invalidToken }
    ];

    testResults.forEach(test => {
      const status = test.passed ? '✓ PASS'.green : '✗ FAIL'.red;
      console.log(`${test.name.padEnd(35)} ${status}`);
    });

    const totalPassed = testResults.filter(t => t.passed).length;
    const totalTests = testResults.length;
    
    console.log();
    console.log(`Overall Result: ${totalPassed}/${totalTests} tests passed`.bold);
    
    if (totalPassed === totalTests) {
      console.log('🎉 All CSRF protection tests passed! Your application is secure.'.green.bold);
    } else {
      console.log('⚠️  Some tests failed. Please review your CSRF implementation.'.red.bold);
    }
    
    console.log('='.repeat(60).cyan);
  }
}

// Run the tests if this file is executed directly
if (require.main === module) {
  const tester = new CSRFTester();
  tester.runAllTests().catch(error => {
    console.error('Test suite failed:', error.message);
    process.exit(1);
  });
}

module.exports = CSRFTester;