#!/usr/bin/env node

/**
 * Simplified appointment domain for development - bypasses complex service container
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('🏥 Starting Simplified SahaCare Appointment Domain...');
console.log('📅 Direct database connection for development');
console.log('🔄 Bypassing complex service container');
console.log('');

// Set environment for simplified development
process.env.NODE_ENV = 'development';
process.env.PORT = '3004';
process.env.DATABASE_URL = 'postgresql://sahacare@sahacare-postgres:5432/sahacare_dev';

// Create a simple Express server
const simpleAppCode = `
const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3004;

app.use(express.json());

// Simple database connection
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'sahacare_dev',
  user: 'sahacare',
  password: 'sahacare'
});

app.get('/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW(), COUNT(*) FROM patients');
    res.json({
      service: 'appointment-domain',
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected',
      patients: parseInt(result.rows[0].count),
      version: '1.0.0-dev'
    });
  } catch (error) {
    res.status(500).json({
      service: 'appointment-domain',
      status: 'unhealthy',
      error: error.message
    });
  }
});

app.get('/appointments/available', async (req, res) => {
  try {
    const clinics = await pool.query('SELECT id, name, location FROM clinics');
    res.json({
      success: true,
      clinics: clinics.rows,
      availableSlots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'],
      message: 'Available appointment slots for Niger healthcare'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/appointments', async (req, res) => {
  try {
    const { patientPhone, clinicId, appointmentDate, appointmentTime } = req.body;
    
    // Find or create patient
    let patient = await pool.query('SELECT * FROM patients WHERE phone_number = $1', [patientPhone]);
    if (patient.rows.length === 0) {
      patient = await pool.query(
        'INSERT INTO patients (phone_number, preferred_language) VALUES ($1, $2) RETURNING *',
        [patientPhone, 'french']
      );
    }
    
    // Create appointment
    const appointment = await pool.query(
      'INSERT INTO appointments (patient_id, clinic_id, appointment_date, appointment_time, consultation_fee) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [patient.rows[0].id, clinicId, appointmentDate, appointmentTime, 2500]
    );
    
    res.json({
      success: true,
      appointment: appointment.rows[0],
      message: 'Appointment booked successfully',
      messageHausa: 'Alƙawari ya tabbata',
      messageFrench: 'Rendez-vous confirmé'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(\`🏥 Simplified Appointment Domain running on port \${PORT}\`);
  console.log(\`📅 Endpoints: /health, /appointments/available, /appointments\`);
  console.log(\`🔗 Integration ready for USSD communication domain\`);
});
`;

// Write the simplified app to a temp file
const fs = require('fs');
const tempAppPath = path.join(__dirname, 'temp-appointment-app.js');
fs.writeFileSync(tempAppPath, simpleAppCode);

// Run the simplified app
const child = spawn('node', [tempAppPath], {
  stdio: 'inherit',
  env: process.env
});

child.on('close', (code) => {
  console.log(`Simplified appointment domain exited with code ${code}`);
  // Clean up temp file
  try { fs.unlinkSync(tempAppPath); } catch (e) {}
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down simplified appointment domain...');
  child.kill('SIGINT');
  process.exit(0);
});