#!/usr/bin/env node

/**
 * Development startup script for SahaCare appointment domain
 */

const { exec } = require('child_process');
const path = require('path');

// Set environment variables for development
process.env.NODE_ENV = 'development';
process.env.PORT = '3003';
process.env.DATABASE_URL = 'postgresql://sahacare:sahacare@localhost:5432/sahacare_dev';
process.env.DATABASE_USER = 'sahacare';
process.env.DATABASE_PASSWORD = 'sahacare';
process.env.DATABASE_HOST = 'localhost';
process.env.DATABASE_PORT = '5432';
process.env.DATABASE_NAME = 'sahacare_dev';
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.DEFAULT_TIMEZONE = 'Africa/Niamey';
process.env.DEFAULT_LANGUAGE = 'french';
process.env.SUPPORTED_LANGUAGES = 'hausa,french';

console.log('🏥 Starting SahaCare Appointment Domain...');
console.log('📅 Niger Healthcare Appointment Booking System');
console.log('🔄 SlotSnapshot caching for atomic operations');
console.log('🌍 Cultural calendar & Islamic holidays integration');
console.log('⚡ Performance target: <5s booking response');
console.log('');

// Change to the appointment domain directory
const appointmentDomainPath = path.join(__dirname, 'apps', 'appointment-domain');
process.chdir(appointmentDomainPath);

// Use regular node with the development setup
const command = `node -r ${path.join(__dirname, 'dev-setup.js')} src/main.ts`;

const child = exec(command, { 
  cwd: appointmentDomainPath,
  env: process.env
});

child.stdout.on('data', (data) => {
  console.log(data.toString());
});

child.stderr.on('data', (data) => {
  console.error(data.toString());
});

child.on('close', (code) => {
  console.log(`Appointment domain exited with code ${code}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down appointment domain...');
  child.kill('SIGINT');
  process.exit(0);
});