/**
 * Health Check Controller Tests for SahaCare USSD Gateway.
 * 
 * Validates health-check endpoint functionality, Niger network optimizations,
 * and healthcare compliance monitoring as specified in Story 1.1 AC #10.
 */

import { Request, Response } from 'express';
import { HealthCheckController } from '../health-check.controller';

describe('HealthCheckController', () => {
  let controller: HealthCheckController;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    controller = new HealthCheckController();
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  describe('healthCheck', () => {
    it('should return healthy status for basic health check', async () => {
      // Act
      await controller.healthCheck(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          service: 'SahaCare USSD Gateway',
          status: expect.stringMatching(/healthy|degraded/),
          timestamp: expect.any(String),
          responseTime: expect.any(Number),
        })
      );
    });

    it('should include Niger-specific health components', async () => {
      // Act
      await controller.healthCheck(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      const callArgs = (mockResponse.json as jest.Mock).mock.calls[0][0];
      
      expect(callArgs).toHaveProperty('components');
      expect(callArgs.components).toHaveProperty('database');
      expect(callArgs.components).toHaveProperty('cache');
      expect(callArgs.components).toHaveProperty('ussdGateway');
      expect(callArgs.components).toHaveProperty('nigerTelecom');
    });

    it('should complete health check within Niger 2G network time constraints', async () => {
      const startTime = Date.now();

      // Act
      await controller.healthCheck(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      const responseTime = Date.now() - startTime;
      expect(responseTime).toBeLessThan(2000); // Niger 2G target: <2 seconds
    });

    it('should handle health check errors gracefully', async () => {
      // Arrange - Force an error by mocking internal method failure
      jest.spyOn(controller as any, 'checkDatabaseHealth').mockRejectedValue(
        new Error('Database connection failed')
      );

      // Act
      await controller.healthCheck(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(503);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          service: 'SahaCare USSD Gateway',
          status: 'unhealthy',
          error: 'Database connection failed',
        })
      );
    });
  });

  describe('readinessCheck', () => {
    it('should return ready status when all dependencies are available', async () => {
      // Act
      await controller.readinessCheck(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          ready: true,
          dependencies: expect.objectContaining({
            database: expect.any(Boolean),
            cache: expect.any(Boolean),
            ussdServices: expect.any(Boolean),
          }),
        })
      );
    });
  });

  describe('livenessCheck', () => {
    it('should return alive status with system metrics', async () => {
      // Act  
      await controller.livenessCheck(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          alive: true,
          uptime: expect.any(Number),
          memoryUsageMB: expect.any(Number),
        })
      );
    });

    it('should detect memory pressure for Niger resource constraints', async () => {
      // Act
      await controller.livenessCheck(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      const callArgs = (mockResponse.json as jest.Mock).mock.calls[0][0];
      expect(callArgs.memoryUsageMB).toBeLessThan(512); // Reasonable memory usage
    });
  });

  describe('Niger Healthcare Compliance', () => {
    it('should include healthcare compliance metadata in health responses', async () => {
      // Act
      await controller.healthCheck(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      const callArgs = (mockResponse.json as jest.Mock).mock.calls[0][0];
      expect(callArgs).toHaveProperty('timestamp');
      expect(callArgs).toHaveProperty('responseTime');
      
      // Validate timestamp format for audit compliance
      expect(new Date(callArgs.timestamp).getTime()).toBeGreaterThan(0);
    });

    it('should maintain sub-2 second response time for Niger 2G networks', async () => {
      // This is a performance requirement test for Niger infrastructure
      const iterations = 5;
      const responseTimes: number[] = [];

      for (let i = 0; i < iterations; i++) {
        const startTime = Date.now();
        
        await controller.healthCheck(
          mockRequest as Request,
          { ...mockResponse, json: jest.fn(), status: jest.fn().mockReturnThis() } as any
        );
        
        responseTimes.push(Date.now() - startTime);
      }

      // Assert average response time meets Niger 2G requirements
      const averageResponseTime = responseTimes.reduce((a, b) => a + b, 0) / iterations;
      expect(averageResponseTime).toBeLessThan(500); // Well under 2s target
    });
  });
});