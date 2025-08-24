#!/usr/bin/env node

/**
 * Direct USSD Gateway starter for development
 * Bypasses Nx to run the USSD service directly
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting SahaCare USSD Gateway...');
console.log('📞 Niger Healthcare Appointment Booking via *99#');
console.log('🌍 Bilingual Support: Hausa & French');
console.log('📱 Optimized for Niger 2G Networks');
console.log('');

// Set environment variables for development
process.env.NODE_ENV = 'development';
process.env.USSD_GATEWAY_PORT = '3003';
process.env.DATABASE_URL = 'postgresql://sahacare:sahacare@localhost:5432/sahacare_dev';
process.env.REDIS_HOST = 'localhost';
process.env.REDIS_PORT = '6379';

// Path to the USSD gateway main file
const ussdMainPath = path.join(__dirname, 'apps', 'ussd-gateway', 'src', 'main.ts');

// Start with ts-node for TypeScript support
const child = spawn('npx', ['ts-node', ussdMainPath], {
  stdio: 'inherit',
  env: process.env
});

child.on('error', (error) => {
  console.error('❌ Failed to start USSD Gateway:', error.message);
  if (error.message.includes('ts-node')) {
    console.log('💡 Installing ts-node...');
    const install = spawn('npm', ['install', 'ts-node', '-g'], { stdio: 'inherit' });
    install.on('close', () => {
      console.log('🔄 Retrying USSD Gateway start...');
      spawn('npx', ['ts-node', ussdMainPath], { stdio: 'inherit', env: process.env });
    });
  }
});

child.on('close', (code) => {
  console.log(`\n🛑 USSD Gateway process exited with code ${code}`);
});

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
  console.log('\n🔄 Shutting down USSD Gateway gracefully...');
  child.kill('SIGINT');
  process.exit(0);
});