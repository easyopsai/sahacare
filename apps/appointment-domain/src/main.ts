/**
 * Main entry point for SahaCare Appointment Domain Service
 * 
 * Initializes the appointment booking service with database connections,
 * Redis caching, and REST API endpoints for Niger healthcare compliance.
 * 
 * @fileoverview Appointment domain service main entry point
 * @version 1.0.0
 * @since 2025-08-31
 * @compliance Niger healthcare service initialization and lifecycle
 */

import { createApp } from './app';
import { initializeServices, stopServices } from './services/service-container';

/**
 * Main application startup function.
 */
async function main(): Promise<void> {
    try {
        console.log('🏥 Starting SahaCare Appointment Domain Service...');
        console.log('📍 Niger Healthcare Appointment Booking System');
        console.log('🌍 Timezone: Africa/Niamey');
        console.log('🗣️  Languages: Hausa, French');
        console.log('');

        // Initialize all services with dependency injection
        const serviceContainer = await initializeServices();
        
        // Create and configure Express application
        const app = createApp(serviceContainer);
        
        // Get port configuration
        const port = process.env.APPOINTMENT_DOMAIN_PORT || 3003;
        
        // Start HTTP server
        const server = app.listen(port, () => {
            console.log('');
            console.log('✅ SahaCare Appointment Domain Service started successfully');
            console.log(`🌐 Server running on port ${port}`);
            console.log(`📊 Service state: ${serviceContainer.getState()}`);
            console.log('');
            console.log('Available endpoints:');
            console.log('  📋 Health: GET /health');
            console.log('  🏥 Deep Health: GET /health/detailed');
            console.log('  👥 Patients: /api/patients/*');
            console.log('  📅 Appointments: /api/appointments/*');
            console.log('  ⚡ Availability: GET /api/appointments/availability');
            console.log('  📊 Metrics: GET /api/appointments/performance-metrics');
            console.log('');
            console.log('🚀 Ready to accept requests for Niger healthcare appointment booking!');
        });

        // Graceful shutdown handlers
        const gracefulShutdown = async (signal: string) => {
            console.log(`\n📤 Received ${signal}, starting graceful shutdown...`);
            
            // Stop accepting new connections
            server.close(async (error) => {
                if (error) {
                    console.error('❌ Error closing HTTP server:', error);
                }
                
                try {
                    // Stop all services
                    await stopServices();
                    console.log('✅ SahaCare Appointment Domain Service shut down gracefully');
                    process.exit(0);
                } catch (shutdownError) {
                    console.error('❌ Error during service shutdown:', shutdownError);
                    process.exit(1);
                }
            });
            
            // Force shutdown after 10 seconds
            setTimeout(() => {
                console.error('❌ Forced shutdown due to timeout');
                process.exit(1);
            }, 10000);
        };

        // Register shutdown handlers
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
        
        // Handle uncaught exceptions
        process.on('uncaughtException', (error) => {
            console.error('💥 Uncaught Exception:', error);
            gracefulShutdown('uncaughtException');
        });
        
        // Handle unhandled promise rejections
        process.on('unhandledRejection', (reason, promise) => {
            console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
            gracefulShutdown('unhandledRejection');
        });

    } catch (error) {
        console.error('💥 Failed to start SahaCare Appointment Domain Service:', error);
        process.exit(1);
    }
}

// Start the application
if (require.main === module) {
    main();
}