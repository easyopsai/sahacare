const { workspaceRoot } = require('@nx/devkit');

// Note: If you depend on utils or named inputs, you should move this to the root jest.config.js

module.exports = {
  testEnvironment: 'node',
  preset: 'ts-jest',
  globals: {
    'ts-jest': {
      tsconfig: `${workspaceRoot}/tsconfig.base.json`,
    },
  },
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageReporters: ['html'],
  moduleNameMapping: {
    '^@sahacare/shared-types$': `${workspaceRoot}/packages/shared-types/src`,
    '^@sahacare/database$': `${workspaceRoot}/packages/database/src`,
    '^@sahacare/localization$': `${workspaceRoot}/packages/localization/src`,
    '^@sahacare/monitoring$': `${workspaceRoot}/packages/monitoring/src`,
    '^@sahacare/testing$': `${workspaceRoot}/packages/testing/src`,
  },
};