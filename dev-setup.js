/**
 * Development setup for handling TypeScript imports without NX compilation issues
 */

const Module = require('module');
const path = require('path');

// Register ts-node for TypeScript support
require('ts-node').register({
  transpileOnly: true,
  compilerOptions: {
    module: 'commonjs',
    target: 'es2021',
    esModuleInterop: true,
    allowSyntheticDefaultImports: true,
    skipLibCheck: true,
    noUnusedLocals: false,
    noUnusedParameters: false
  }
});

// Setup path aliases for @sahacare packages
const originalResolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain) {
  // Handle @sahacare/shared-types
  if (request === '@sahacare/shared-types') {
    return path.resolve(__dirname, 'packages/shared-types/src/index.ts');
  }
  
  // Handle @sahacare/localization
  if (request === '@sahacare/localization') {
    return path.resolve(__dirname, 'packages/localization/src/index.ts');
  }
  
  // Handle @sahacare/monitoring
  if (request === '@sahacare/monitoring') {
    return path.resolve(__dirname, 'packages/monitoring/src/index.ts');
  }

  // Handle @sahacare/database
  if (request === '@sahacare/database') {
    return path.resolve(__dirname, 'packages/database/src/index.ts');
  }

  // Handle @sahacare/cache
  if (request === '@sahacare/cache') {
    return path.resolve(__dirname, 'packages/cache/src/index.ts');
  }

  return originalResolveFilename.call(this, request, parent, isMain);
};

console.log('📦 Development module resolver configured');
console.log('🔧 TypeScript transpilation enabled');
console.log('🎯 SahaCare path aliases registered');