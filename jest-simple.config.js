
module.exports = {
  testEnvironment: 'node',
  testMatch: [
    '**/tests/security/*-simple.test.js'
  ],
  setupFilesAfterEnv: ['<rootDir>/tests/setup-simple.js'],
  testTimeout: 30000,
  verbose: true,
  collectCoverage: false
};
