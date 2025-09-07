module.exports = {
  displayName: 'shared-types',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  coverageDirectory: '../../coverage/packages/shared-types',
  moduleNameMapper: {
    '^@sahacare/shared-types$': '<rootDir>/src/index.ts',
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
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};