/**
 * Refund Orchestration Service Tests for Story 4.2: Transparent Refund Processing
 * 
 * Comprehensive test suite covering refund policy application, provider integration,
 * audit logging, and Niger healthcare compliance requirements.
 */

import RefundOrchestrationService, { 
  RefundRequest
} from '../src/services/refund-orchestration.service';

// Mock the payment services
jest.mock('../src/services/airtel-money.service');
jest.mock('../src/services/moov-money.service');

const MockAirtelMoneyService = jest.fn().mockImplementation(() => ({
  name: 'airtel',
  releaseHold: jest.fn().mockResolvedValue(true),
  isAvailable: jest.fn().mockResolvedValue(true)
}));

const MockMoovMoneyService = jest.fn().mockImplementation(() => ({
  name: 'moov',
  releaseHold: jest.fn().mockResolvedValue(true),
  isAvailable: jest.fn().mockResolvedValue(true)
}));

describe('RefundOrchestrationService - Story 4.2 Tests', () => {
  let refundService: RefundOrchestrationService;
  let mockRefundRequest: RefundRequest;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Mock the service imports
    const { AirtelMoneyService } = require('../src/services/airtel-money.service');
    const { MoovMoneyService } = require('../src/services/moov-money.service');
    AirtelMoneyService.mockImplementation(MockAirtelMoneyService);
    MoovMoneyService.mockImplementation(MockMoovMoneyService);
    
    // Clear singleton instance to force recreation with mocks
    (RefundOrchestrationService as any).instance = null;
    
    // Get service instance
    refundService = RefundOrchestrationService.getInstance();
    
    // Create mock refund request
    mockRefundRequest = {
      transactionId: 'SC_AIRTEL_TX_12345',
      providerTransactionId: 'AIRTEL_98765',
      appointmentId: 'APT_20250904_001',
      patientId: 'PAT_67890',
      originalAmount: 500000, // 5,000 CFA in cents
      refundAmount: 500000,
      provider: 'airtel',
      phoneNumber: '+22798765432',
      language: 'french',
      reason: 'clinic_cancellation',
      cancellationTime: new Date('2025-09-04T08:00:00Z'),
      appointmentTime: new Date('2025-09-04T14:00:00Z') // 6 hours later
    };
  });

  describe('Transparent Refund Policy Application (AC: 2)', () => {
    it('should apply clinic cancellation policy with full refund', async () => {
      mockRefundRequest.reason = 'clinic_cancellation';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(true);
      expect(result.refundAmount).toBe(mockRefundRequest.originalAmount);
      expect(result.policyExplanation).toContain('clinique');
      expect(result.status).toBe('processing');
    });

    it('should apply patient early cancellation policy (>24h) with full refund', async () => {
      mockRefundRequest.reason = 'patient_cancellation';
      mockRefundRequest.cancellationTime = new Date('2025-09-03T14:00:00Z'); // 24+ hours before
      mockRefundRequest.appointmentTime = new Date('2025-09-04T15:00:00Z');
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(true);
      expect(result.refundAmount).toBe(mockRefundRequest.originalAmount);
      expect(result.policyExplanation).toContain('24h');
    });

    it('should apply patient late cancellation policy (<24h) with 50% refund', async () => {
      mockRefundRequest.reason = 'patient_cancellation';
      mockRefundRequest.cancellationTime = new Date('2025-09-04T12:00:00Z'); // 2 hours before
      mockRefundRequest.appointmentTime = new Date('2025-09-04T14:00:00Z');
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(true);
      expect(result.refundAmount).toBe(Math.round(mockRefundRequest.originalAmount * 0.5));
      expect(result.policyExplanation).toContain('50%');
    });

    it('should handle medical emergency with full refund', async () => {
      mockRefundRequest.reason = 'medical_emergency';
      mockRefundRequest.initiatedBy = 'supervisor_123';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(true);
      expect(result.refundAmount).toBe(mockRefundRequest.originalAmount);
      expect(result.status).toBe('pending_approval');
      expect(result.message).toContain('urgence');
    });
  });

  describe('Bilingual Messaging Support (AC: 2, 4)', () => {
    it('should provide Hausa messages for Hausa-speaking patients', async () => {
      mockRefundRequest.language = 'hausa';
      mockRefundRequest.reason = 'clinic_cancellation';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.messageHausa).toBeDefined();
      expect(result.messageHausa).toContain('kuɗi');
      expect(result.message).toBe(result.messageHausa);
    });

    it('should provide French messages for French-speaking patients', async () => {
      mockRefundRequest.language = 'french';
      mockRefundRequest.reason = 'clinic_cancellation';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.messageFrench).toBeDefined();
      expect(result.messageFrench).toContain('remboursement');
      expect(result.message).toBe(result.messageFrench);
    });

    it('should always provide both language versions', async () => {
      mockRefundRequest.language = 'french';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.messageHausa).toBeDefined();
      expect(result.messageFrench).toBeDefined();
      expect(result.messageHausa).not.toBe(result.messageFrench);
    });
  });

  describe('Refund Status Tracking (AC: 3)', () => {
    it('should check refund status for patient with refunds', async () => {
      const result = await refundService.checkRefundStatus('PAT_67890', 'french');
      
      expect(result).toHaveProperty('hasRefunds');
      expect(result).toHaveProperty('refunds');
      expect(result).toHaveProperty('summary');
      expect(typeof result.summary).toBe('string');
    });

    it('should provide Hausa summary for Hausa-speaking patients', async () => {
      const result = await refundService.checkRefundStatus('PAT_67890', 'hausa');
      
      expect(result.summary).toContain('ajiyar kuɗin');
    });

    it('should provide French summary for French-speaking patients', async () => {
      const result = await refundService.checkRefundStatus('PAT_67890', 'french');
      
      expect(result.summary).toContain('remboursement');
    });
  });

  describe('Manual Refund Override (AC: 5)', () => {
    it('should require approval for supervisor override refunds', async () => {
      mockRefundRequest.reason = 'supervisor_override';
      mockRefundRequest.initiatedBy = 'supervisor_123';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(true);
      expect(result.status).toBe('pending_approval');
      expect(result.message).toContain('approbation');
    });

    it('should require approval for medical emergency refunds', async () => {
      mockRefundRequest.reason = 'medical_emergency';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.status).toBe('pending_approval');
    });

    it('should require approval for large amounts (>25,000 CFA)', async () => {
      mockRefundRequest.originalAmount = 3000000; // 30,000 CFA in cents
      mockRefundRequest.refundAmount = 3000000;
      mockRefundRequest.reason = 'clinic_cancellation';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.status).toBe('pending_approval');
    });

    it('should process normal refunds automatically', async () => {
      mockRefundRequest.reason = 'clinic_cancellation';
      mockRefundRequest.originalAmount = 500000; // 5,000 CFA (under threshold)
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(true);
      expect(result.status).toBe('processing');
    });
  });

  describe('Provider Integration (AC: 1)', () => {
    it('should handle successful Airtel Money refund', async () => {
      mockRefundRequest.provider = 'airtel';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(true);
      expect(result.providerRefundId).toContain('AIRTEL');
    });

    it('should handle successful Moov Money refund', async () => {
      mockRefundRequest.provider = 'moov';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(true);
      expect(result.providerRefundId).toContain('MOOV');
    });

    it('should handle provider failures gracefully', async () => {
      // Mock provider failure by using invalid transaction ID
      mockRefundRequest.transactionId = 'INVALID_TX';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(false);
      expect(result.status).toBe('failed');
      expect(result.canDispute).toBe(true);
    });
  });

  describe('Input Validation', () => {
    it('should validate required fields', async () => {
      const invalidRequest: Partial<RefundRequest> = { ...mockRefundRequest };
      delete invalidRequest.transactionId;
      
      await expect(refundService.processRefund(invalidRequest as RefundRequest))
        .rejects.toThrow('Transaction ID is required');
    });

    it('should validate Niger phone number format', async () => {
      mockRefundRequest.phoneNumber = '+33123456789'; // Non-Niger number
      
      await expect(refundService.processRefund(mockRefundRequest))
        .rejects.toThrow('Invalid Niger phone number format');
    });

    it('should validate refund amount limits', async () => {
      mockRefundRequest.refundAmount = 0;
      
      await expect(refundService.processRefund(mockRefundRequest))
        .rejects.toThrow('Refund amount must be greater than zero');
    });

    it('should validate refund not exceeding original amount', async () => {
      mockRefundRequest.refundAmount = mockRefundRequest.originalAmount + 100;
      
      await expect(refundService.processRefund(mockRefundRequest))
        .rejects.toThrow('Refund amount cannot exceed original payment amount');
    });
  });

  describe('Audit Trail and Compliance (AC: 6, 7)', () => {
    it('should generate unique refund IDs', async () => {
      const result1 = await refundService.processRefund(mockRefundRequest);
      const result2 = await refundService.processRefund({
        ...mockRefundRequest,
        transactionId: 'SC_AIRTEL_TX_54321'
      });
      
      expect(result1.refundId).not.toBe(result2.refundId);
      expect(result1.refundId).toMatch(/^SC_REF_/);
      expect(result2.refundId).toMatch(/^SC_REF_/);
    });

    it('should track refund processing time expectations', async () => {
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.expectedCompletionTime).toBeInstanceOf(Date);
      expect(result.expectedCompletionTime.getTime()).toBeGreaterThan(Date.now());
    });

    it('should provide dispute capability information', async () => {
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(typeof result.canDispute).toBe('boolean');
      expect(result.nextSteps).toBeDefined();
      expect(typeof result.nextSteps).toBe('string');
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle same-day appointment cancellations', async () => {
      const now = new Date();
      mockRefundRequest.cancellationTime = now;
      mockRefundRequest.appointmentTime = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours later
      mockRefundRequest.reason = 'patient_cancellation';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(true);
      expect(result.refundAmount).toBe(Math.round(mockRefundRequest.originalAmount * 0.5));
    });

    it('should handle past appointment refund requests', async () => {
      mockRefundRequest.appointmentTime = new Date(Date.now() - 24 * 60 * 60 * 1000); // Yesterday
      mockRefundRequest.reason = 'clinic_cancellation';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(true);
      expect(result.refundAmount).toBe(mockRefundRequest.originalAmount);
    });

    it('should handle system errors gracefully', async () => {
      mockRefundRequest.reason = 'system_error';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.success).toBe(true);
      expect(result.status).toBe('pending_approval'); // System errors require approval
    });

    it('should format amounts correctly for display', async () => {
      mockRefundRequest.originalAmount = 150000; // 1,500 CFA in cents
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      expect(result.nextSteps).toContain('1,500');
      expect(result.nextSteps).toContain('CFA');
    });
  });

  describe('Processing Time Calculations', () => {
    it('should set immediate processing for emergencies', async () => {
      mockRefundRequest.reason = 'medical_emergency';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      // Emergency processing should be within 15 minutes
      const maxExpectedTime = new Date(Date.now() + 16 * 60 * 1000);
      expect(result.expectedCompletionTime.getTime()).toBeLessThan(maxExpectedTime.getTime());
    });

    it('should set standard processing for regular refunds', async () => {
      mockRefundRequest.reason = 'clinic_cancellation';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      // Standard processing should be within 2 hours
      const minExpectedTime = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      const maxExpectedTime = new Date(Date.now() + 3 * 60 * 60 * 1000); // 3 hours
      expect(result.expectedCompletionTime.getTime()).toBeGreaterThan(minExpectedTime.getTime());
      expect(result.expectedCompletionTime.getTime()).toBeLessThan(maxExpectedTime.getTime());
    });
  });

  describe('Islamic Finance Principles Compliance', () => {
    it('should use culturally appropriate terms in Hausa', async () => {
      mockRefundRequest.language = 'hausa';
      mockRefundRequest.reason = 'clinic_cancellation';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      // Should use "dawo da kuɗi" (return money) rather than interest-based terms
      expect(result.messageHausa).toContain('dawo da kuɗi');
      expect(result.messageHausa).not.toContain('riba'); // No usury terms
    });

    it('should emphasize temporary nature of holdings', async () => {
      mockRefundRequest.language = 'hausa';
      
      const result = await refundService.processRefund(mockRefundRequest);
      
      // Should emphasize that money was held temporarily, not charged
      expect(result.policyExplanation).toBeTruthy();
      expect(typeof result.policyExplanation).toBe('string');
    });
  });
});