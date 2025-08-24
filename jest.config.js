/**
 * Jest configuration for SahaCare Niger Healthcare Platform.
 * 
 * Comprehensive testing setup supporting unit tests, integration tests,
 * and healthcare compliance validation with Niger-specific optimizations
 * for mobile money, USSD, and bilingual healthcare workflows.
 * 
 * @fileoverview Jest configuration for Niger healthcare testing
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare testing requirements, mobile money testing standards
 */

const { getJestProjects } = require('@nx/jest');

module.exports = {
  // Nx workspace project discovery
  projects: getJestProjects(),

  // Root-level configuration for workspace-wide testing
  collectCoverageFrom: [
    'apps/*/src/**/*.{ts,tsx}',
    'packages/*/src/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/*.config.{js,ts}',
    '!**/node_modules/**',
    '!**/dist/**',
    '!**/coverage/**'
  ],

  // Coverage thresholds for healthcare compliance
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    },
    // Stricter requirements for payment domain (financial compliance)
    'apps/payment-domain/src/**/*.ts': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
    },
    // Stricter requirements for audit domain (healthcare compliance)
    'apps/audit-domain/src/**/*.ts': {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85
    }
  },

  // Test environment configuration
  testEnvironment: 'node',

  // TypeScript support
  preset: 'ts-jest',

  // Module path mapping (aligned with tsconfig paths)
  moduleNameMapping: {
    '^@sahacare/shared-types$': '<rootDir>/packages/shared-types/src',
    '^@sahacare/database$': '<rootDir>/packages/database/src',
    '^@sahacare/localization$': '<rootDir>/packages/localization/src',
    '^@sahacare/monitoring$': '<rootDir>/packages/monitoring/src',
    '^@sahacare/testing$': '<rootDir>/packages/testing/src'
  },

  // Test file patterns
  testMatch: [
    '<rootDir>/apps/**/__tests__/**/*.(test|spec).{js,ts,tsx}',
    '<rootDir>/apps/**/*.(test|spec).{js,ts,tsx}',
    '<rootDir>/packages/**/__tests__/**/*.(test|spec).{js,ts,tsx}',
    '<rootDir>/packages/**/*.(test|spec).{js,ts,tsx}'
  ],

  // Files to ignore during testing
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/coverage/',
    '/.nx/',
    '/tmp/'
  ],

  // Setup files for test environment
  setupFilesAfterEnv: [
    '<rootDir>/jest.setup.js'
  ],

  // Transform configuration
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
    '^.+\\.(js|jsx)$': 'babel-jest'
  },

  // File extensions to consider
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],

  // Coverage reporting
  coverageReporters: [
    'text',
    'text-summary',
    'html',
    'lcov',
    'json'
  ],

  // Coverage directory
  coverageDirectory: '<rootDir>/coverage',

  // Verbose test output for healthcare compliance auditing
  verbose: true,

  // Test timeout (increased for Niger 2G network simulation)
  testTimeout: 30000,

  // Global test configuration
  globals: {
    'ts-jest': {
      tsconfig: '<rootDir>/tsconfig.base.json',
      isolatedModules: true
    }
  },

  // Niger-specific test tags for healthcare compliance
  
  // Custom test reporters for healthcare audit trail
  reporters: ['default'],

  // Error handling for healthcare compliance
  errorOnDeprecated: true,
  
  // Watch mode configuration
  watchPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/coverage/'
  ],

  // Clear mocks between tests for isolation
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,

  // Healthcare-specific test environment variables
  setupFiles: [
    '<rootDir>/jest.env.js'
  ]
};