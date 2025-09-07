/**
 * Jest Configuration for SahaCare Appointment Domain Service
 * 
 * Healthcare compliance testing with Niger network simulation
 * and performance requirements for USSD <2s response times.
 * 
 * @fileoverview Jest test configuration for appointment domain
 * @version 1.0.0
 * @since 2025-08-31
 */

module.exports = {
    // Display name for this test suite
    displayName: 'Appointment Domain',
    
    // Test environment
    testEnvironment: 'node',
    
    // Root directory for tests
    rootDir: '.',
    
    // Test file patterns
    testMatch: [
        '**/__tests__/**/*.(test|spec).ts',
        '**/*.(test|spec).ts'
    ],
    
    // Ignore patterns
    testPathIgnorePatterns: [
        '/node_modules/',
        '/dist/',
        '/coverage/'
    ],
    
    // Coverage configuration
    collectCoverage: true,
    coverageDirectory: './coverage',
    coverageReporters: [
        'text',
        'text-summary',
        'html',
        'json',
        'lcov'
    ],
    
    // Coverage thresholds for healthcare compliance
    coverageThreshold: {
        global: {
            branches: 85,
            functions: 85,
            lines: 85,
            statements: 85
        },
        // Higher standards for repositories (data layer)
        './repositories/**/*.ts': {
            branches: 90,
            functions: 90,
            lines: 90,
            statements: 90
        },
        // Higher standards for services (business logic)
        './services/**/*.ts': {
            branches: 88,
            functions: 88,
            lines: 88,
            statements: 88
        }
    },
    
    // File extensions to consider
    moduleFileExtensions: ['ts', 'js', 'json'],
    
    // Transform configuration
    transform: {
        '^.+\\.(ts|tsx)$': 'ts-jest'
    },
    
    // Module name mapping for path aliases
    moduleNameMapping: {
        '@sahacare/shared-types': '<rootDir>/../../../packages/shared-types/src',
        '@sahacare/database': '<rootDir>/../../../packages/database/src',
        '@sahacare/localization': '<rootDir>/../../../packages/localization/src',
        '@sahacare/monitoring': '<rootDir>/../../../packages/monitoring/src',
        '@sahacare/cache': '<rootDir>/../../../packages/cache/src',
        '@sahacare/testing': '<rootDir>/../../../packages/testing/src'
    },
    
    // Setup files to run before tests
    setupFilesAfterEnv: [
        '<rootDir>/jest.setup.ts'
    ],
    
    // Global test timeout (Niger 2G network simulation)
    testTimeout: 10000,
    
    // Clear mocks between tests
    clearMocks: true,
    restoreMocks: true,
    
    // Verbose output for healthcare compliance
    verbose: true,
    
    // Error handling
    bail: false,
    errorOnDeprecated: true,
    
    // Performance monitoring
    detectOpenHandles: true,
    forceExit: true,
    
    // Globals configuration
    globals: {
        'ts-jest': {
            tsconfig: '../tsconfig.json',
            isolatedModules: true
        }
    }
};