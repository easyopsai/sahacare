# Epic 3: Mobile Money Payment Integration

## Epic Overview

**Epic Title:** Mobile Money Payment Integration  
**Epic ID:** EPIC-003  
**Priority:** Critical (MVP Phase 1)  
**Estimated Effort:** 8-10 weeks  
**Dependencies:** Epic 2 (Appointment Management) - receives appointment context for payment processing  

## Epic Description

Enable seamless mobile money payment processing for healthcare appointments through Niger's primary mobile money providers (Airtel Money and Moov Money). This epic completes the patient booking workflow by providing culturally appropriate, accessible payment methods that don't require traditional banking infrastructure, while ensuring secure transaction processing and pre-authorization workflows for appointment deposits.

## Business Value

- **Primary Value:** Removes banking barriers to healthcare access for 85% of Niger's population
- **Impact Metrics:** Target 95% payment success rate, 10,000+ monthly transactions within 6 months
- **Success Criteria:** <10 second payment completion, 2-3% transaction fee revenue model
- **Strategic Importance:** Enables sustainable revenue model while maintaining healthcare accessibility

## Target Users

**Primary:** Patients completing appointment booking with payment
- Context: Arriving from Epic 2 with confirmed appointment requiring payment
- Payment method: Airtel Money or Moov Money mobile wallets
- Expectation: Simple, secure payment without bank account requirements
- Constraint: Must work on USSD interface with minimal data entry

**Secondary:** Healthcare providers receiving payments
- Context: Managing appointment revenue and payment confirmations
- Need: Real-time payment status updates and reconciliation
- Expectation: Reliable payment processing with minimal failed transactions

## User Journey Scope

This epic covers the payment journey from:
1. **Payment Initiation** → Receiving Epic 2 handoff with appointment and payment details
2. **Payment Method Selection** → Choosing between Airtel Money and Moov Money
3. **Pre-Authorization Process** → Securing payment commitment without immediate charge
4. **Payment Confirmation** → Completing transaction with appointment finalization
5. **Payment Management** → Handling refunds, payment failures, and transaction queries

## Technical Architecture

### Core Services
- **Payment Orchestration Service:** `/apps/payment-domain/src/services/payment-orchestration.service.ts`
- **Airtel Money Client:** `/apps/payment-domain/src/integrations/airtel-money.client.ts`
- **Moov Money Integration:** `/apps/payment-domain/src/integrations/moov-money.client.ts`
- **Mobile Money Integration Service:** `/apps/communication-domain/src/services/mobile-money-integration.service.ts`

### Payment Processing
- **Pre-Authorization Workflow:** Hold funds without immediate charge for appointment deposits
- **Transaction Orchestration:** Unified payment processing across multiple mobile money providers
- **Payment Status Tracking:** Real-time status updates with webhook processing
- **Reconciliation System:** Daily payment reconciliation with healthcare providers

### Integration Points
- **Epic 2 Handoff:** Receives confirmed appointment context with payment amount and patient details
- **USSD Gateway:** Extends USSD interface for payment method selection and confirmation
- **Provider Network:** Real-time payment status updates to healthcare providers
- **Audit System:** Complete transaction logging for compliance and dispute resolution

## Detailed User Stories

### Story 3.1: Payment Method Selection & Pricing Display
**As a** patient with a confirmed appointment **I want to** select my preferred mobile money provider and see transparent pricing **so that** I can choose the payment method that works best for me.

**Acceptance Criteria:**
- [ ] Payment options clearly displayed: "1. Airtel Money, 2. Moov Money"
- [ ] Pricing transparency: appointment cost + transaction fee clearly itemized
- [ ] Transaction fee displayed as percentage (2-3%) and absolute amount
- [ ] Payment amount shown in patient's preferred language with cultural number formatting
- [ ] Option to return to appointment details if patient wants to reconsider

**Technical Requirements:**
- Integration with mobile money provider fee structures
- Real-time fee calculation based on transaction amount
- Cultural number formatting for Niger (French decimal formatting)
- Payment method availability validation based on patient's phone number network

### Story 3.2: Airtel Money Pre-Authorization Workflow
**As a** patient using Airtel Money **I want to** authorize payment for my appointment **so that** my appointment is secured while allowing me to complete payment later if needed.

**Acceptance Criteria:**
- [ ] USSD prompt initiates Airtel Money authorization: "*126*1*amount*recipient#"
- [ ] Pre-authorization holds appointment cost without immediate deduction
- [ ] Patient receives Airtel Money confirmation with transaction reference
- [ ] Authorization valid for 24 hours with automatic release if appointment not confirmed
- [ ] Clear instructions provided in patient's preferred language (Hausa/French)

**Technical Requirements:**
- Airtel Money API integration for pre-authorization requests
- Transaction reference generation and tracking
- 24-hour TTL for pre-authorization with automatic cleanup
- Webhook handling for Airtel Money status updates
- Error handling for insufficient funds, invalid PIN, network issues

### Story 3.3: Moov Money Pre-Authorization Workflow
**As a** patient using Moov Money **I want to** authorize payment for my appointment **so that** I have an alternative to Airtel Money with the same convenience.

**Acceptance Criteria:**
- [ ] USSD prompt initiates Moov Money authorization: "*555*1*amount*recipient#"
- [ ] Pre-authorization process mirrors Airtel Money functionality
- [ ] Patient receives Moov Money confirmation with transaction reference
- [ ] Authorization valid for 24 hours with automatic cleanup
- [ ] Unified user experience regardless of mobile money provider choice

**Technical Requirements:**
- Moov Money API integration with Niger-specific endpoints
- Transaction reference mapping between SahaCare and Moov Money systems
- Webhook processing for Moov Money transaction status updates
- Error handling and retry mechanisms for Moov Money-specific failures
- Rate limiting and API quota management

### Story 3.4: Payment Confirmation & Appointment Finalization
**As a** patient who has authorized payment **I want to** receive clear confirmation that my appointment and payment are both secured **so that** I know my healthcare visit is fully confirmed.

**Acceptance Criteria:**
- [ ] Final confirmation screen shows: appointment details + payment status
- [ ] Appointment reference number and payment transaction ID both provided
- [ ] Next steps clearly explained: "Your appointment is confirmed. Arrive 15 minutes early."
- [ ] Cultural considerations included: "Dr. [Name] will see you after Asr prayer"
- [ ] Contact information provided for appointment or payment questions

**Technical Requirements:**
- Appointment status update to "payment_confirmed" in appointment database
- Payment transaction logging with full audit trail
- SMS confirmation sending (Epic 6 integration)
- Provider notification of confirmed appointment with payment status
- Transaction data synchronization between payment and appointment systems

### Story 3.5: Payment Failure Handling & Recovery
**As a** patient whose payment authorization fails **I want to** understand what went wrong and have options to try again **so that** I don't lose my appointment due to a technical issue.

**Acceptance Criteria:**
- [ ] Clear error messages: "Insufficient funds", "Invalid PIN", "Network error"
- [ ] Error messages localized in patient's preferred language
- [ ] Option to retry payment with same or different mobile money provider
- [ ] Appointment slot held for 10 additional minutes for payment retry
- [ ] Alternative contact method provided if USSD payment consistently fails

**Technical Requirements:**
- Comprehensive error code mapping from mobile money providers
- Error message localization in Hausa and French
- Appointment slot extension mechanism for payment retries
- Payment retry logic with exponential backoff
- Fallback communication channels (SMS payment instructions)

### Story 3.6: Payment Status Tracking & Queries
**As a** patient **I want to** check the status of my payment and appointment **so that** I can verify everything is properly confirmed before my healthcare visit.

**Acceptance Criteria:**
- [ ] USSD menu option "Check My Payment" available from main menu
- [ ] Payment status lookup by phone number and appointment reference
- [ ] Status display: "Payment Confirmed", "Payment Pending", "Payment Failed"
- [ ] Option to retry failed payments or contact support
- [ ] Transaction reference number provided for mobile money provider queries

**Technical Requirements:**
- Payment status lookup service with phone number-based authentication
- Real-time payment status synchronization with mobile money providers
- Transaction history storage with status change logging
- Integration with appointment system for payment-appointment status correlation
- Customer service integration for payment dispute handling

### Story 3.7: Healthcare Provider Payment Dashboard
**As a** healthcare provider **I want to** see real-time payment status for my appointments **so that** I can manage my practice revenue and patient coordination effectively.

**Acceptance Criteria:**
- [ ] Provider dashboard shows appointment list with payment status indicators
- [ ] Payment status: "Confirmed", "Pending", "Failed", "Refunded"
- [ ] Daily payment summary with total revenue and transaction counts
- [ ] Payment reconciliation reports for accounting purposes
- [ ] Ability to process refunds for cancelled appointments

**Technical Requirements:**
- Provider dashboard integration (Epic 5 dependency)
- Real-time payment status updates via WebSocket or Server-Sent Events
- Payment reconciliation service with daily/weekly reporting
- Refund processing workflow with mobile money provider APIs
- Provider authentication and authorization for payment data access

### Story 3.8: Automated Refund Processing
**As a** patient who needs to cancel a paid appointment **I want to** receive my refund automatically **so that** I'm not financially penalized for appointment changes beyond my control.

**Acceptance Criteria:**
- [ ] Automatic refund processing for provider-initiated cancellations
- [ ] Refund processing for patient cancellations >24 hours before appointment
- [ ] Refund amount: full appointment cost minus processing fee (if applicable)
- [ ] Refund timeline: processed within 2 business days
- [ ] SMS notification when refund is initiated and completed

**Technical Requirements:**
- Automated refund workflow with business rule engine
- Mobile money provider refund API integration
- Refund status tracking and notification system
- Accounting integration for refund transaction recording
- Dispute resolution workflow for refund failures

### Story 3.9: Payment Analytics & Monitoring
**As the** system **I need to** track payment performance and identify issues **so that** payment success rates remain high and revenue is maximized.

**Acceptance Criteria:**
- [ ] Real-time payment success rate monitoring (target >95%)
- [ ] Transaction failure analysis by error type and mobile money provider
- [ ] Revenue tracking with daily/weekly/monthly reporting
- [ ] Payment performance alerts for success rate drops below 90%
- [ ] Mobile money provider performance comparison and optimization

**Technical Requirements:**
- Payment metrics collection and aggregation service
- Performance monitoring with threshold-based alerting
- Revenue analytics with provider-specific breakdowns
- A/B testing framework for payment flow optimization
- Integration with Niger business intelligence requirements

## Technical Implementation Details

### Payment Orchestration Architecture
```typescript
interface PaymentRequest {
  appointmentId: string;
  patientPhoneNumber: string;
  providerId: string;
  amount: {
    appointmentFee: number;
    transactionFee: number;
    total: number;
    currency: 'XOF'; // West African CFA franc
  };
  paymentMethod: 'airtel_money' | 'moov_money';
  culturalContext: {
    language: 'hausa' | 'french';
    timezone: 'Africa/Niamey';
  };
}
```

### Pre-Authorization Data Model
```typescript
interface PaymentPreAuthorization {
  id: string;
  appointmentId: string;
  patientPhoneHash: string;
  paymentProvider: 'airtel_money' | 'moov_money';
  amount: number;
  status: 'pending' | 'authorized' | 'failed' | 'expired' | 'captured';
  providerTransactionId: string;
  authorizationCode: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  metadata: {
    providerResponse: any;
    retryCount: number;
    failureReason?: string;
  };
}
```

### Mobile Money Integration Interfaces
```typescript
interface AirtelMoneyClient {
  requestPreAuthorization(request: PaymentRequest): Promise<PreAuthResponse>;
  capturePayment(authorizationId: string): Promise<CaptureResponse>;
  checkTransactionStatus(transactionId: string): Promise<StatusResponse>;
  processRefund(transactionId: string, amount: number): Promise<RefundResponse>;
}

interface MoovMoneyClient {
  // Similar interface with Moov-specific implementations
  requestPreAuthorization(request: PaymentRequest): Promise<PreAuthResponse>;
  capturePayment(authorizationId: string): Promise<CaptureResponse>;
  // ... other methods
}
```

### Performance Requirements
- **Payment Completion Time:** <10 seconds from Epic 2 handoff to confirmation
- **Success Rate:** >95% for payment authorizations
- **Throughput:** Support 1,000+ concurrent payment requests
- **Availability:** 99.5% payment system uptime

### Security & Compliance
- PCI DSS compliance for payment data handling
- Mobile money provider security requirements adherence
- Transaction data encryption in transit and at rest
- Audit trail requirements for Niger financial regulations

## Integration Architecture

### Epic 2 → Epic 3 Handoff
```typescript
interface Epic2PaymentContext {
  appointmentId: string;
  appointmentDetails: {
    providerId: string;
    providerName: string;
    appointmentDate: string;
    appointmentTime: string;
    referenceNumber: string;
  };
  paymentDetails: {
    baseAmount: number;
    transactionFeePercentage: number;
    totalAmount: number;
  };
  patientContext: {
    phoneNumber: string;
    language: 'hausa' | 'french';
    preferredPaymentMethod?: 'airtel_money' | 'moov_money';
  };
}
```

### Mobile Money Provider APIs
```typescript
// Airtel Money Niger API Configuration
interface AirtelMoneyConfig {
  baseUrl: 'https://openapi.airtel.africa/mw/v2';
  clientId: string;
  clientSecret: string;
  environment: 'sandbox' | 'production';
  countryCode: 'NE'; // Niger
  currency: 'XOF';
}

// Moov Money Niger API Configuration  
interface MoovMoneyConfig {
  baseUrl: 'https://api.moov-africa.ne/v1';
  merchantId: string;
  apiKey: string;
  environment: 'test' | 'production';
  webhookSecret: string;
}
```

### Webhook Processing
```typescript
interface PaymentWebhook {
  providerId: 'airtel_money' | 'moov_money';
  transactionId: string;
  status: 'success' | 'failed' | 'pending' | 'cancelled';
  amount: number;
  timestamp: string;
  signature: string; // For webhook verification
  metadata: {
    appointmentId?: string;
    patientPhoneHash?: string;
    errorCode?: string;
    errorMessage?: string;
  };
}
```

## Definition of Done

Epic 3 is complete when:
- [ ] All 9 user stories have passed UAT with Niger mobile money users
- [ ] 95% payment success rate achieved in load testing with 1,000 concurrent users
- [ ] Airtel Money and Moov Money integrations fully functional with Niger APIs
- [ ] Pre-authorization workflow prevents appointment double-booking and payment conflicts
- [ ] Payment completion time consistently <10 seconds for 95% of transactions
- [ ] Refund processing works automatically within 2 business days
- [ ] Payment status tracking provides real-time updates to patients and providers
- [ ] Cultural localization complete for payment amounts and transaction messages
- [ ] Epic 2 handoff preserves all appointment context through payment completion
- [ ] Provider payment dashboard shows accurate real-time payment status

## Risks & Mitigation

**Risk 1: Mobile Money Provider API Reliability**
- *Mitigation:* Multi-provider redundancy, comprehensive retry mechanisms, API health monitoring

**Risk 2: Niger Regulatory Compliance for Financial Services**
- *Mitigation:* Legal consultation with Niger fintech regulations, compliance audit integration

**Risk 3: High Transaction Failure Rates**
- *Mitigation:* Extensive testing with Niger mobile networks, user education about payment best practices

**Risk 4: Foreign Exchange Rate Fluctuations (XOF)**
- *Mitigation:* Daily rate updates, transparent pricing display, rate change notifications

**Risk 5: Payment Security Vulnerabilities**
- *Mitigation:* Security audit of payment flows, PCI DSS compliance validation, penetration testing

## Success Metrics

**Quantitative:**
- 95% payment authorization success rate
- <10 second average payment completion time
- 10,000+ monthly payment transactions within 6 months
- <1% transaction dispute rate
- 2-3% sustainable transaction fee revenue model

**Qualitative:**
- Patients report payment process is "simple and trustworthy"
- Healthcare providers experience "reliable payment processing"
- Mobile money users find SahaCare payments "as easy as other services"
- Cultural feedback confirms "appropriate handling of financial transactions"

## Revenue Model

**Transaction Fee Structure:**
- **Patient Fee:** 2.5% of appointment cost (transparent, included in total)
- **Provider Fee:** 1.5% of appointment revenue (deducted from provider payment)
- **Minimum Fee:** 100 XOF (~$0.15) per transaction
- **Maximum Fee:** 2,000 XOF (~$3.00) per transaction

**Revenue Projections:**
- Month 1-3: 1,000 transactions/month = ~$375 monthly revenue
- Month 4-6: 5,000 transactions/month = ~$1,875 monthly revenue
- Month 7-12: 10,000+ transactions/month = ~$3,750+ monthly revenue

## Niger-Specific Considerations

- **Mobile Money Adoption:** 40% of adults use mobile money, growing 15% annually
- **Preferred Providers:** Airtel Money (60% market share), Moov Money (35% market share)
- **Transaction Limits:** Airtel Money max 500,000 XOF (~$750), Moov Money max 300,000 XOF (~$450)
- **Network Reliability:** Account for 2G network conditions in payment timeout settings
- **Cultural Sensitivity:** Ensure payment amounts don't conflict with Islamic financial principles