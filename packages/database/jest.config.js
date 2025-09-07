module.exports = {
  displayName: 'database',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  coverageDirectory: '../../coverage/packages/database',
  moduleNameMapper: {
    '^@sahacare/database$': '<rootDir>/src/index.ts',
    '^@sahacare/shared-types$': '<rootDir>/../shared-types/src/index.ts',
  },
  testMatch: [
    '<rootDir>/src/**/*.(test|spec).ts',
    '<rootDir>/tests/**/*.(test|spec).ts'
  ],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/index.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85
    }
  }
};