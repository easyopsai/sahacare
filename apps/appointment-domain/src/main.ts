/**
 * SahaCare Appointment Domain Service Entry Point.
 * 
 * Appointment booking and management service with Niger healthcare
 * compliance, cultural calendar integration, and SlotSnapshot caching
 * for atomic appointment reservation workflows.
 * 
 * @fileoverview Appointment domain microservice main entry point
 * @version 1.0.0
 * @since 2025-08-23
 */

import express from 'express';

const app = express();
const PORT = process.env.PORT || 3003;

app.use(express.json());

/**
 * Health check endpoint for service monitoring
 */
app.get('/health', (_req, res) => {
  res.json({
    service: 'appointment-domain',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

/**
 * Root endpoint with service information
 */
app.get('/', (_req, res) => {
  res.json({
    service: 'SahaCare Appointment Domain',
    description: 'Appointment booking service for Niger healthcare system',
    version: '1.0.0',
    endpoints: ['/health', '/appointments', '/slots', '/calendar']
  });
});

app.listen(PORT, () => {
  console.log(`Appointment Domain Service running on port ${PORT}`);
});

export default app;