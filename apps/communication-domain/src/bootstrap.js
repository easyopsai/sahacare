/**
 * Bootstrap script for SahaCare Communication Domain Service
 * Sets up module alias resolution for @sahacare/* packages at runtime
 */

const path = require('path');
const Module = require('module');

// Store original require
const originalRequire = Module.prototype.require;

// Setup path aliases for @sahacare packages
const aliases = {
  '@sahacare/shared-types': path.resolve(__dirname, '../../../packages/shared-types/src/index.js'),
  '@sahacare/localization': path.resolve(__dirname, '../../../packages/localization/src/index.js'),
  '@sahacare/monitoring': path.resolve(__dirname, '../../../packages/monitoring/src/index.js'),
  '@sahacare/database': path.resolve(__dirname, '../../../packages/database/src/index.js'),
  '@sahacare/testing': path.resolve(__dirname, '../../../packages/testing/src/index.js')
};

// Override require to handle aliases
Module.prototype.require = function(id) {
  if (aliases[id]) {
    return originalRequire.call(this, aliases[id]);
  }
  return originalRequire.call(this, id);
};

// Start the main application
require('./main.js');