/**
 * SahaCare Audit Domain Service Entry Point.
 * 
 * Healthcare compliance audit service with 7-year retention logging,
 * Niger healthcare regulation compliance, and comprehensive patient
 * data access audit trails.
 * 
 * @fileoverview Audit domain microservice main entry point
 * @version 1.0.0
 * @since 2025-08-23
 */

import express from 'express';

const app = express();
const PORT = process.env.PORT || 3004;

app.use(express.json());

/**
 * Health check endpoint for service monitoring
 */
app.get('/health', (_req, res) => {
  res.json({
    service: 'audit-domain',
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
    service: 'SahaCare Audit Domain',
    description: 'Healthcare compliance audit service for Niger',
    version: '1.0.0',
    endpoints: ['/health', '/audits', '/compliance', '/reports']
  });
});

app.listen(PORT, () => {
  console.log(`Audit Domain Service running on port ${PORT}`);
});

export default app;