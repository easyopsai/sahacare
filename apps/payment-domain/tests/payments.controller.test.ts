/**
 * Payment Controller Tests for SahaCare Niger Mobile Money Integration
 * Tests pre-authorization hold endpoints with healthcare compliance validation
 */

import { Request, Response, NextFunction } from 'express';
import { PaymentsController } from '../src/controllers/payments.controller';
import PaymentOrchestrationService from '../src/services/payment-orchestration.service';
import RefundOrchestrationService from '../src/services/refund-orchestration.service';

// Mock the services
jest.mock('../src/services/payment-orchestration.service');
jest.mock('../src/services/refund-orchestration.service');
jest.mock('../src/integrations/airtel-money.client');

describe('PaymentsController - Pre-Authorization Tests', () => {
  let controller: PaymentsController;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let mockOrchestrationService: jest.Mocked<PaymentOrchestrationService>;
  let mockRefundService: jest.Mocked<RefundOrchestrationService>;

  beforeEach(() => {
    // Setup mocks
    mockOrchestrationService = {
      processPreAuthorization: jest.fn(),
      getPaymentSummary: jest.fn(),
      releaseHold: jest.fn(),
    } as any;

    mockRefundService = {
      processRefund: jest.fn(),
      checkRefundStatus: jest.fn(),
    } as any;

    // Mock RefundOrchestrationService.getInstance()
    (RefundOrchestrationService.getInstance as jest.Mock) = jest.fn().mockReturnValue(mockRefundService);

    controller = new PaymentsController({
      paymentService: mockOrchestrationService
    });

    mockRequest = {
      body: {},
      params: {},
      headers: {},
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
    };

    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('preAuthorizeAirtel', () => {
    it('should successfully process Airtel Money pre-authorization', async () => {
      const validRequest = {
        appointmentId: 'APT_12345',
        patientId: 'PAT_67890',
        amount: 5000,
        phoneNumber: '+22798765432',
        language: 'french'
      };

      const expectedResponse = {
        success: true,
        transactionId: 'SC_AIRTEL_TX_12345',
        providerTransactionId: 'AIRTEL_98765',
        holdAmount: 5000,
        expirationTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
        status: 'pending' as const,
        message: 'Dépôt autorisé avec succès. Les fonds seront retenus pendant 48 heures.',
        messageHausa: 'Ajiyar kuɗi ta yi nasara. Za a riƙe kuɗin har tsawon sa\'o\'i 48.',
        messageFrench: 'Dépôt autorisé avec succès. Les fonds seront retenus pendant 48 heures.',
        fallbackAllowed: false
      };

      mockRequest.body = validRequest;
      mockOrchestrationService.processPreAuthorization.mockResolvedValueOnce(expectedResponse);

      await controller.preAuthorizeAirtel(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockOrchestrationService.processPreAuthorization).toHaveBeenCalledWith({
        appointmentId: 'APT_12345',
        patientId: 'PAT_67890',
        amount: 5000,
        currency: 'XOF',
        provider: 'airtel',
        phoneNumber: '+22798765432',
        consultationFee: 5000,
        depositPercentage: 50,
        language: 'french'
      });

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        transactionId: expectedResponse.transactionId,
        holdAmount: expectedResponse.holdAmount,
        expiresAt: expectedResponse.expirationTime,
        message: expectedResponse.messageFrench,
        status: expectedResponse.status
      });
    });
  });

  describe('preAuthorizeMoov', () => {
    it('should successfully process Moov Money pre-authorization', async () => {
      const validRequest = {
        appointmentId: 'APT_12345',
        patientId: 'PAT_67890',
        amount: 2500,
        phoneNumber: '+22787654321',
        language: 'hausa'
      };

      const expectedResponse = {
        success: true,
        transactionId: 'SC_MOOV_TX_12345',
        providerTransactionId: 'MOOV_54321',
        holdAmount: 2500,
        expirationTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
        status: 'pending' as const,
        message: 'Ajiyar kuɗi ta yi nasara. Za a riƙe kuɗin har tsawon sa\'o\'i 48.',
        messageHausa: 'Ajiyar kuɗi ta yi nasara. Za a riƙe kuɗin har tsawon sa\'o\'i 48.',
        messageFrench: 'Dépôt autorisé avec succès. Les fonds seront retenus pendant 48 heures.',
        fallbackAllowed: false
      };

      mockRequest.body = validRequest;
      mockOrchestrationService.processPreAuthorization.mockResolvedValueOnce(expectedResponse);

      await controller.preAuthorizeMoov(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockOrchestrationService.processPreAuthorization).toHaveBeenCalledWith({
        appointmentId: 'APT_12345',
        patientId: 'PAT_67890',
        amount: 2500,
        currency: 'XOF',
        provider: 'moov',
        phoneNumber: '+22787654321',
        consultationFee: 2500,
        depositPercentage: 50,
        language: 'hausa'
      });

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        transactionId: expectedResponse.transactionId,
        holdAmount: expectedResponse.holdAmount,
        expiresAt: expectedResponse.expirationTime,
        message: expectedResponse.messageHausa,
        status: expectedResponse.status
      });
    });

    it('should handle pre-authorization failures gracefully', async () => {
      const validRequest = {
        appointmentId: 'APT_12345',
        patientId: 'PAT_67890',
        amount: 2500,
        phoneNumber: '+22787654321',
        language: 'hausa'
      };

      const failureResponse = {
        success: false,
        transactionId: 'SC_MOOV_TX_FAIL',
        holdAmount: 0,
        expirationTime: new Date(),
        status: 'failed' as const,
        message: 'Babu isasshen kuɗi. Za ka iya ci gaba da alƙawari.',
        messageHausa: 'Babu isasshen kuɗi. Za ka iya ci gaba da alƙawari.',
        messageFrench: 'Fonds insuffisants. Vous pouvez continuer sans dépôt.',
        fallbackAllowed: true
      };

      mockRequest.body = validRequest;
      mockOrchestrationService.processPreAuthorization.mockResolvedValueOnce(failureResponse);

      await controller.preAuthorizeMoov(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: failureResponse.message,
        fallbackAllowed: failureResponse.fallbackAllowed
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle service errors gracefully', async () => {
      const validRequest = {
        appointmentId: 'APT_12345',
        patientId: 'PAT_67890',
        amount: 5000,
        phoneNumber: '+22798765432',
        language: 'french'
      };

      mockRequest.body = validRequest;
      mockOrchestrationService.processPreAuthorization.mockRejectedValueOnce(
        new Error('Service temporarily unavailable')
      );

      await controller.preAuthorizeAirtel(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('Refund Processing (Story 4.2)', () => {
    describe('processRefund', () => {
      it('should successfully process clinic cancellation refund', async () => {
        const refundRequest = {
          transactionId: 'SC_AIRTEL_TX_12345',
          providerTransactionId: 'AIRTEL_98765',
          appointmentId: 'APT_001',
          patientId: 'PAT_001',
          originalAmount: 500000,
          refundAmount: 500000,
          provider: 'airtel',
          phoneNumber: '+22798765432',
          language: 'french',
          reason: 'clinic_cancellation',
          cancellationTime: '2025-09-04T08:00:00Z',
          appointmentTime: '2025-09-04T14:00:00Z'
        };

        const expectedResponse = {
          success: true,
          refundId: 'SC_REF_12345',
          refundAmount: 500000,
          expectedCompletionTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
          status: 'processing' as const,
          message: 'Remboursement en cours. Terminé dans les 2 heures.',
          messageHausa: 'Ana gudana da dawo da kuɗi. Za a kammala cikin sa\'o\'i 2.',
          messageFrench: 'Remboursement en cours. Terminé dans les 2 heures.',
          policyExplanation: 'La clinique a annulé le rendez-vous. Remboursement intégral.',
          canDispute: false,
          nextSteps: 'Remboursement de 5,000 CFA dans 2 heures'
        };

        mockRequest.body = refundRequest;
        mockRefundService.processRefund.mockResolvedValueOnce(expectedResponse);

        await controller.processRefund(mockRequest as Request, mockResponse as Response, mockNext);

        expect(mockRefundService.processRefund).toHaveBeenCalledWith({
          transactionId: refundRequest.transactionId,
          providerTransactionId: refundRequest.providerTransactionId,
          appointmentId: refundRequest.appointmentId,
          patientId: refundRequest.patientId,
          originalAmount: refundRequest.originalAmount,
          refundAmount: refundRequest.refundAmount,
          provider: refundRequest.provider,
          phoneNumber: refundRequest.phoneNumber,
          language: refundRequest.language,
          reason: refundRequest.reason,
          cancellationTime: new Date(refundRequest.cancellationTime),
          appointmentTime: new Date(refundRequest.appointmentTime)
        });

        expect(mockResponse.status).toHaveBeenCalledWith(200);
        expect(mockResponse.json).toHaveBeenCalledWith({
          success: true,
          refundId: expectedResponse.refundId,
          refundAmount: expectedResponse.refundAmount,
          expectedCompletionTime: expectedResponse.expectedCompletionTime,
          status: expectedResponse.status,
          message: expectedResponse.message,
          policyExplanation: expectedResponse.policyExplanation,
          nextSteps: expectedResponse.nextSteps
        });
      });

      it('should handle refund processing failures', async () => {
        const refundRequest = {
          transactionId: 'INVALID_TX',
          reason: 'clinic_cancellation',
          language: 'hausa'
        };

        const failureResponse = {
          success: false,
          refundId: 'SC_REF_FAIL',
          refundAmount: 0,
          expectedCompletionTime: new Date(),
          status: 'failed' as const,
          message: 'Matsala wajen dawo da kuɗin.',
          messageHausa: 'Matsala wajen dawo da kuɗin.',
          messageFrench: 'Problème lors du remboursement.',
          policyExplanation: 'Transaction invalide. Contactez le support.',
          canDispute: true,
          nextSteps: 'Ka iya karba taimakon aiki a lambar *99*4#'
        };

        mockRequest.body = refundRequest;
        mockRefundService.processRefund.mockResolvedValueOnce(failureResponse);

        await controller.processRefund(mockRequest as Request, mockResponse as Response, mockNext);

        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
          success: false,
          refundId: failureResponse.refundId,
          message: failureResponse.message,
          canDispute: failureResponse.canDispute,
          nextSteps: failureResponse.nextSteps
        });
      });
    });

    describe('checkRefundStatus', () => {
      it('should check refund status for patient', async () => {
        const expectedResponse = {
          hasRefunds: true,
          refunds: [
            {
              refundId: 'SC_REF_12345',
              appointmentId: 'APT_001',
              amount: 500000,
              status: 'processing' as const,
              expectedCompletion: new Date(),
              message: 'Refund en cours'
            }
          ],
          summary: 'Vous avez 1 remboursement en cours'
        };

        mockRequest.params = { patientId: 'PAT_001' };
        mockRequest.query = { language: 'french' };
        mockRefundService.checkRefundStatus.mockResolvedValueOnce(expectedResponse);

        await controller.checkRefundStatus(mockRequest as Request, mockResponse as Response, mockNext);

        expect(mockRefundService.checkRefundStatus).toHaveBeenCalledWith('PAT_001', 'french');
        expect(mockResponse.status).toHaveBeenCalledWith(200);
        expect(mockResponse.json).toHaveBeenCalledWith({
          success: true,
          hasRefunds: expectedResponse.hasRefunds,
          refunds: expectedResponse.refunds,
          summary: expectedResponse.summary
        });
      });
    });

    describe('getRefundPolicy', () => {
      it('should return refund policy in French', async () => {
        mockRequest.query = { language: 'french' };

        await controller.getRefundPolicy(mockRequest as Request, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(200);
        expect(mockResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            success: true,
            policy: expect.objectContaining({
              rules: expect.objectContaining({
                clinic_cancellation: expect.objectContaining({
                  refundPercentage: 100,
                  description: expect.stringContaining('clinique')
                }),
                patient_early: expect.objectContaining({
                  refundPercentage: 100,
                  description: expect.stringContaining('24h')
                }),
                patient_late: expect.objectContaining({
                  refundPercentage: 50,
                  description: expect.stringContaining('50%')
                })
              })
            }),
            lastUpdated: expect.any(String)
          })
        );
      });

      it('should return refund policy in Hausa', async () => {
        mockRequest.query = { language: 'hausa' };

        await controller.getRefundPolicy(mockRequest as Request, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(200);
        const jsonCall = (mockResponse.json as jest.Mock).mock.calls[0][0];
        expect(jsonCall.policy.rules.clinic_cancellation.description).toContain('asibiti');
      });
    });

    describe('initiateManualRefund', () => {
      it('should process manual refund with supervisor approval', async () => {
        const manualRefundRequest = {
          transactionId: 'SC_AIRTEL_TX_12345',
          appointmentId: 'APT_001',
          patientId: 'PAT_001',
          originalAmount: 500000,
          provider: 'airtel',
          phoneNumber: '+22798765432',
          appointmentTime: '2025-09-04T14:00:00Z',
          reason: 'medical_emergency',
          supervisorId: 'SUPER_001',
          justification: 'Patient had medical emergency',
          language: 'french'
        };

        const expectedResponse = {
          success: true,
          refundId: 'SC_REF_MANUAL_001',
          refundAmount: 500000,
          expectedCompletionTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
          status: 'pending_approval' as const,
          message: 'Remboursement en attente d\'approbation',
          messageHausa: 'Dawo da kuɗi yana jiran izini',
          messageFrench: 'Remboursement en attente d\'approbation',
          policyExplanation: 'Remboursement manuel nécessitant approbation superviseur',
          canDispute: false,
          nextSteps: 'Attendre approbation dans 24h'
        };

        mockRequest.body = manualRefundRequest;
        mockRefundService.processRefund.mockResolvedValueOnce(expectedResponse);

        await controller.initiateManualRefund(mockRequest as Request, mockResponse as Response, mockNext);

        expect(mockResponse.status).toHaveBeenCalledWith(200);
        expect(mockResponse.json).toHaveBeenCalledWith({
          success: true,
          refundId: expectedResponse.refundId,
          status: expectedResponse.status,
          message: expectedResponse.message,
          requiresApproval: true
        });
      });
    });
  });
});