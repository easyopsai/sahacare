const { createGlobPatternsForDependencies } = require('@nx/jest');

module.exports = {
  displayName: 'testing',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  testMatch: [
    '<rootDir>/src/**/*.test.ts',
    '<rootDir>/src/**/*.spec.ts',
    '<rootDir>/tests/**/*.test.ts',
    '<rootDir>/tests/**/*.spec.ts'
  ],
  coverageDirectory: '../../coverage/packages/testing',
  collectCoverageFrom: [
    'src/**/*.{ts,js}',
    '!src/**/*.d.ts',
    '!src/**/*.spec.ts',
    '!src/**/*.test.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/coverage/'
  ],
  moduleNameMapping: {
    '^@sahacare/shared-types$': '<rootDir>/../shared-types/src/index.ts',
    '^@sahacare/database$': '<rootDir>/../database/src/index.ts',
    '^@sahacare/localization$': '<rootDir>/../localization/src/index.ts',
    '^@sahacare/monitoring$': '<rootDir>/../monitoring/src/index.ts',
    '^@sahacare/cache$': '<rootDir>/../cache/src/index.ts'
  },
  // Niger-specific test configuration
  testTimeout: 30000, // 30 seconds to account for Niger 2G network simulation
  maxConcurrency: 5, // Limit concurrent tests for realistic Niger conditions
  // Custom test environments for different scenarios
  projects: [
    {
      displayName: 'unit-tests',
      testMatch: ['<rootDir>/src/**/*.test.ts'],
      testEnvironment: 'node'
    },
    {
      displayName: 'integration-tests',
      testMatch: ['<rootDir>/tests/integration/**/*.test.ts'],
      testEnvironment: 'node',
      testTimeout: 60000, // Longer timeout for integration tests
      setupFilesAfterEnv: ['<rootDir>/jest.integration.setup.js']
    },
    {
      displayName: 'e2e-tests',
      testMatch: ['<rootDir>/tests/e2e/**/*.test.ts'],
      testEnvironment: 'node',
      testTimeout: 120000, // 2 minutes for E2E tests
      setupFilesAfterEnv: ['<rootDir>/jest.e2e.setup.js']
    },
    {
      displayName: 'network-simulation-tests',
      testMatch: ['<rootDir>/tests/network/**/*.test.ts'],
      testEnvironment: 'node',
      testTimeout: 45000,
      setupFilesAfterEnv: ['<rootDir>/jest.network.setup.js']
    }
  ],
  // Global variables for Niger healthcare testing
  globals: {
    'ts-jest': {
      tsconfig: '<rootDir>/tsconfig.spec.json'
    },
    NIGER_TESTING_MODE: true,
    ENABLE_NETWORK_SIMULATION: true,
    ENABLE_CULTURAL_SIMULATION: true,
    DEFAULT_TIMEZONE: 'Africa/Niamey',
    SUPPORTED_LANGUAGES: ['french', 'hausa'],
    MOCK_OPERATOR_DISTRIBUTION: {
      orange: 0.45,
      airtel: 0.35,
      moov: 0.20
    }
  },
  // Custom reporters for Niger healthcare compliance
  reporters: [
    'default',
    [
      'jest-junit',
      {
        outputDirectory: '../../reports/testing',
        outputName: 'niger-healthcare-test-results.xml'
      }
    ],
    [
      'jest-html-reporters',
      {
        publicPath: '../../reports/testing',
        filename: 'niger-healthcare-test-report.html',
        pageTitle: 'Niger Healthcare Platform Test Results'
      }
    ]
  ],
  // Custom test matchers for healthcare compliance
  setupFilesAfterEnv: [
    '<rootDir>/jest.setup.js',
    '<rootDir>/src/test-matchers/niger-healthcare-matchers.ts'
  ]
};