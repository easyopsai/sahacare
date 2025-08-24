# External APIs

SahaCare integrates with several external services essential for Niger's healthcare and financial infrastructure. Each integration is designed with Niger-specific requirements and resilience patterns.

## **Airtel Money API**

- **Purpose:** Mobile money pre-authorization and payment processing for Niger's largest mobile money provider
- **Documentation:** https://developers.airtel.africa/airtel-money (Partner access required)
- **Base URL(s):** 
  - Sandbox: https://openapiuat.airtel.africa/mfs/sma/v1
  - Production: https://openapi.airtel.africa/mfs/sma/v1
- **Authentication:** OAuth 2.0 with Central Bank of Niger security tokens
- **Rate Limits:** 100 requests/minute per merchant, 1000 daily transaction limit

**Key Endpoints Used:**
- `POST /authorize` - Create pre-authorization hold for appointment deposits
- `POST /payments` - Capture pre-authorized payments when patient arrives
- `POST /refund` - Process refunds for cancelled appointments
- `GET /transaction/{id}/status` - Check transaction status for audit compliance

**Integration Notes:** Airtel Money integration requires legal entity registration in Niger and 5M CFA insurance bond. The API supports Hausa language error messages and cultural calendar-aware transaction timing. Pre-authorization holds expire after 48 hours to align with appointment booking patterns.

## **Moov Money API**

- **Purpose:** Secondary mobile money provider integration for comprehensive coverage across Niger
- **Documentation:** https://developer.moovmoney.ne/api-docs (Local partnership required)
- **Base URL(s):**
  - Sandbox: https://sandbox-api.moovmoney.ne/v2
  - Production: https://api.moovmoney.ne/v2
- **Authentication:** API Key + HMAC signatures with Niger regulatory compliance
- **Rate Limits:** 50 requests/minute per merchant, 500 daily transaction limit

**Key Endpoints Used:**
- `POST /preauth` - Mobile money pre-authorization for deposits
- `POST /capture/{id}` - Complete pre-authorized transactions
- `POST /reverse/{id}` - Transaction reversal for appointment cancellations
- `GET /balance` - Merchant balance for clinic reconciliation

**Integration Notes:** Moov Money requires local partnership agreement and transaction volume projections. The API provides French-language responses and integrates with Niger's national payment switch. Lower rate limits require careful request batching and retry logic.

## **Niger SMS Gateway (Orange Niger)**

- **Purpose:** Bilingual SMS delivery for appointment confirmations, reminders, and payment notifications
- **Documentation:** Internal Orange Niger documentation (Telecom partnership required)
- **Base URL(s):**
  - Production: https://sms.orange.ne/api/v3
- **Authentication:** API Key with Niger telecom regulatory approval
- **Rate Limits:** 1000 SMS per hour per shortcode, burst limits during peak hours

**Key Endpoints Used:**
- `POST /sms/send` - Send individual SMS with language preference
- `POST /sms/bulk` - Batch SMS delivery for appointment reminders
- `GET /sms/{id}/status` - Delivery status tracking for audit compliance
- `POST /sms/callback` - Webhook for delivery receipts

**Integration Notes:** Orange Niger SMS gateway supports both Hausa and French character encoding. Cultural calendar integration ensures SMS delivery respects prayer times and Ramadan schedules. Delivery success rates vary by network congestion (60-90% during peak hours).

## **Niger Telecom USSD Gateway**

- **Purpose:** USSD session management for *99# shortcode appointment booking
- **Documentation:** Niger Telecom technical specifications (Partnership required)
- **Base URL(s):**
  - Production: https://ussd.nigertelecom.ne/gateway
- **Authentication:** Digital certificates + IP whitelisting
- **Rate Limits:** 500 concurrent sessions per shortcode

**Key Endpoints Used:**
- `POST /session/initialize` - Start new USSD appointment booking session
- `POST /session/{id}/continue` - Process user input and navigation
- `POST /session/{id}/terminate` - End session with confirmation
- `GET /session/{id}/status` - Monitor session health and timeouts

**Integration Notes:** Niger Telecom USSD requires 12-20 week shortcode registration process through ARCEP regulatory authority. Session timeouts are aggressive (30-45 seconds) requiring optimized response times. Revenue sharing model takes 15-20% of session fees.

## **Central Bank of Niger Payment Compliance API**

- **Purpose:** Regulatory compliance reporting for healthcare payment transactions
- **Documentation:** BCEAO compliance documentation (Banking license required)
- **Base URL(s):**
  - Production: https://compliance.bceao.int/niger/reporting
- **Authentication:** Banking certificate + regulatory tokens
- **Rate Limits:** 100 reports per day, real-time transaction monitoring

**Key Endpoints Used:**
- `POST /transaction/report` - Submit transaction for compliance review
- `GET /merchant/{id}/status` - Check merchant compliance status
- `POST /dispute/submit` - Submit payment dispute for resolution
- `GET /audit/export` - Export transaction data for regulatory audit

**Integration Notes:** BCEAO compliance API requires healthcare-specific payment processing license. All transactions above 50,000 CFA require real-time reporting. Dispute resolution process averages 5-7 business days through formal regulatory channels.

**External API Integration Strategy:**
- **Circuit breaker patterns** implemented for all external APIs with 3-retry limit
- **Fallback mechanisms** including SMS delivery via alternative gateways
- **Cultural timing awareness** for prayer times and Ramadan restrictions
- **Comprehensive logging** for regulatory audit and dispute resolution
- **Local caching** of API responses to handle network interruptions
- **Health monitoring** with automated alerting for critical service failures

**Detailed Rationale**: These external API integrations are essential for SahaCare's core value proposition in Niger's healthcare ecosystem. Each integration addresses specific infrastructure and regulatory requirements while providing fallback mechanisms for Niger's variable network conditions. The comprehensive approach ensures reliable service delivery across Niger's unique combination of mobile money adoption, telecom infrastructure, and healthcare regulations.
