#!/usr/bin/env node

/**
 * Development startup script for SahaCare payment domain
 */

const { exec } = require('child_process');
const path = require('path');

// Set environment variables for development
process.env.NODE_ENV = 'development';
process.env.PORT = '3001';
process.env.AIRTEL_MONEY_API_URL = 'https://openapiuat.airtel.africa/merchant/v1';
process.env.AIRTEL_MONEY_CLIENT_ID = 'mock-airtel-client-id';
process.env.AIRTEL_MONEY_CLIENT_SECRET = 'mock-airtel-secret';
process.env.MOOV_MONEY_API_URL = 'https://sandbox-api.moov-africa.sn/v1';
process.env.MOOV_MONEY_API_KEY = 'mock-moov-api-key';
process.env.USE_MOCK_AIRTEL_MONEY = 'true';
process.env.USE_MOCK_MOOV_MONEY = 'true';
process.env.DEFAULT_TIMEZONE = 'Africa/Niamey';
process.env.SUPPORTED_LANGUAGES = 'hausa,french';

console.log('💰 Starting SahaCare Payment Domain...');
console.log('📱 Airtel Money + Moov Money Integration');
console.log('🔐 Pre-authorization holds for appointments');
console.log('🌍 Niger mobile money ecosystem');
console.log('⚡ Performance target: <10s payment processing');
console.log('');

// Change to the payment domain directory
const paymentDomainPath = path.join(__dirname, 'apps', 'payment-domain');
process.chdir(paymentDomainPath);

// Use regular node with the development setup
const command = `node -r ${path.join(__dirname, 'dev-setup.js')} src/main.ts`;

const child = exec(command, { 
  cwd: paymentDomainPath,
  env: process.env
});

child.stdout.on('data', (data) => {
  console.log(data.toString());
});

child.stderr.on('data', (data) => {
  console.error(data.toString());
});

child.on('close', (code) => {
  console.log(`Payment domain exited with code ${code}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down payment domain...');
  child.kill('SIGINT');
  process.exit(0);
});