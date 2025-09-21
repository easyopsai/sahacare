#!/usr/bin/env node

/**
 * Development startup script for SahaCare communication domain
 * Bypasses NX compilation issues by running directly with ts-node
 */

const { exec } = require('child_process');
const path = require('path');

// Set environment variables for development
process.env.NODE_ENV = 'development';
process.env.PORT = '3002';
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.SMS_GATEWAY_API_URL = 'https://api.orange.ne/smsmessaging/v1';
process.env.SMS_GATEWAY_API_KEY = 'mock-api-key';
process.env.SMS_GATEWAY_WEBHOOK_SECRET = 'mock-webhook-secret';
process.env.SMS_GATEWAY_SENDER_ID = 'SAHACARE';
process.env.NIGER_TELECOM_GATEWAY_URL = 'https://api.niger-telecom.ne/ussd/v1';
process.env.NIGER_TELECOM_API_KEY = 'mock-telecom-key';
process.env.USE_MOCK_SMS_GATEWAY = 'true';
process.env.DEFAULT_TIMEZONE = 'Africa/Niamey';
process.env.DEFAULT_LANGUAGE = 'french';
process.env.SUPPORTED_LANGUAGES = 'hausa,french';

console.log('🚀 Starting SahaCare Communication Domain in Development Mode...');
console.log('📱 USSD Service: *99# shortcode integration');
console.log('💬 SMS Service: Bilingual healthcare messaging');
console.log('🌍 Niger Configuration: Cultural calendar & prayer times');
console.log('⚡ Performance Target: <2s USSD response time');
console.log('');

// Change to the communication domain directory
const commDomainPath = path.join(__dirname, 'apps', 'communication-domain');
process.chdir(commDomainPath);

// Use regular node with a custom setup that handles TypeScript path mapping
const command = `node -r ${path.join(__dirname, 'dev-setup.js')} src/main.ts`;

const child = exec(command, { 
  cwd: commDomainPath,
  env: process.env
});

child.stdout.on('data', (data) => {
  console.log(data.toString());
});

child.stderr.on('data', (data) => {
  console.error(data.toString());
});

child.on('close', (code) => {
  console.log(`Communication domain exited with code ${code}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down communication domain...');
  child.kill('SIGINT');
  process.exit(0);
});