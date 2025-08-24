# Security Architecture

Define comprehensive security implementation for SahaCare's healthcare data protection, Niger regulatory compliance, and multi-service authentication across USSD, mobile money, and clinic workflows.

## **Healthcare Data Security Framework**

### **Field-Level Encryption Implementation**

```typescript
// Healthcare data encryption service (shared across appointment/audit domains)
import { createCipher, createDecipher, randomBytes, pbkdf2Sync } from 'crypto';

export class HealthcareEncryption {
  private readonly algorithm = 'aes-256-gcm';
  private readonly keyLength = 32;
  private readonly ivLength = 16;
  private readonly tagLength = 16;
  private readonly saltLength = 64;
  
  // Encrypt sensitive patient data (emergency contact, mobile money number)
  encryptPatientData(plaintext: string, patientId: string): string {
    const salt = randomBytes(this.saltLength);
    const iv = randomBytes(this.ivLength);
    
    // Derive encryption key using patient ID as additional entropy
    const key = pbkdf2Sync(
      process.env.ENCRYPTION_KEY!,
      Buffer.concat([salt, Buffer.from(patientId, 'utf8')]),
      100000, // iterations
      this.keyLength,
      'sha512'
    );
    
    const cipher = createCipher(this.algorithm, key);
    cipher.setAAD(Buffer.from(patientId, 'utf8')); // Additional authenticated data
    
    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    // Combine salt + iv + tag + encrypted data for storage
    return Buffer.concat([salt, iv, tag, Buffer.from(encrypted, 'hex')])
      .toString('base64');
  }
  
  // Decrypt patient data with integrity verification
  decryptPatientData(encryptedData: string, patientId: string): string {
    const buffer = Buffer.from(encryptedData, 'base64');
    
    const salt = buffer.subarray(0, this.saltLength);
    const iv = buffer.subarray(this.saltLength, this.saltLength + this.ivLength);
    const tag = buffer.subarray(this.saltLength + this.ivLength, this.saltLength + this.ivLength + this.tagLength);
    const encrypted = buffer.subarray(this.saltLength + this.ivLength + this.tagLength);
    
    const key = pbkdf2Sync(
      process.env.ENCRYPTION_KEY!,
      Buffer.concat([salt, Buffer.from(patientId, 'utf8')]),
      100000,
      this.keyLength,
      'sha512'
    );
    
    const decipher = createDecipher(this.algorithm, key);
    decipher.setAuthTag(tag);
    decipher.setAAD(Buffer.from(patientId, 'utf8'));
    
    let decrypted = decipher.update(encrypted, undefined, 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}
```

### **Niger Healthcare Compliance Security**

```sql
-- Database-level security for Niger healthcare regulations
-- Row Level Security (RLS) for patient data access control

-- Enable RLS on sensitive tables
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_medical_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Clinic staff can only access their clinic's patients
CREATE POLICY clinic_staff_patient_access ON patients
  FOR ALL TO clinic_staff
  USING (
    EXISTS (
      SELECT 1 FROM appointments a 
      WHERE a.patient_id = patients.id 
      AND a.clinic_id = current_setting('app.current_clinic_id')::uuid
    )
  );

-- Medical staff can access medical profiles only with explicit consent
CREATE POLICY medical_staff_profile_access ON patient_medical_profiles
  FOR SELECT TO medical_staff
  USING (
    EXISTS (
      SELECT 1 FROM patients p 
      WHERE p.id = patient_medical_profiles.patient_id 
      AND p.data_retention_consent = true
    )
  );

-- Audit trail for all patient data access
CREATE OR REPLACE FUNCTION log_patient_access()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (
    user_id, action, resource_type, resource_id, patient_id,
    ip_address, user_agent, metadata
  ) VALUES (
    current_setting('app.current_user_id'),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    COALESCE(NEW.patient_id, OLD.patient_id, NEW.id),
    current_setting('app.client_ip')::inet,
    current_setting('app.user_agent'),
    json_build_object(
      'timestamp', NOW(),
      'table', TG_TABLE_NAME,
      'operation', TG_OP
    )
  );
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Apply audit triggers to all patient-related tables
CREATE TRIGGER audit_patients AFTER INSERT OR UPDATE OR DELETE ON patients
  FOR EACH ROW EXECUTE FUNCTION log_patient_access();

CREATE TRIGGER audit_medical_profiles AFTER INSERT OR UPDATE OR DELETE ON patient_medical_profiles
  FOR EACH ROW EXECUTE FUNCTION log_patient_access();

CREATE TRIGGER audit_appointments AFTER INSERT OR UPDATE OR DELETE ON appointments
  FOR EACH ROW EXECUTE FUNCTION log_patient_access();
```

## **Multi-Layer Authentication Architecture**

### **JWT-Based Clinic Staff Authentication**

```typescript
// Authentication service for clinic dashboard access
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

export interface ClinicStaffClaims {
  userId: string;
  clinicId: string;
  role: 'admin' | 'nurse' | 'receptionist' | 'doctor';
  permissions: string[];
  language: 'hausa' | 'french';
  sessionId: string;
}

export class ClinicAuthService {
  private readonly jwtSecret = process.env.JWT_SECRET!;
  private readonly jwtExpiry = '8h'; // Clinic shift length
  private readonly refreshTokenExpiry = '7d';
  
  // Generate clinic staff JWT with healthcare-specific claims
  async generateStaffToken(staffId: string, clinicId: string, role: string): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  }> {
    const permissions = await this.getStaffPermissions(staffId, role);
    const sessionId = this.generateSessionId();
    
    const claims: ClinicStaffClaims = {
      userId: staffId,
      clinicId,
      role: role as any,
      permissions,
      language: await this.getStaffLanguagePreference(staffId),
      sessionId
    };
    
    const accessToken = jwt.sign(claims, this.jwtSecret, {
      expiresIn: this.jwtExpiry,
      issuer: 'sahacare-auth',
      audience: 'sahacare-clinic-dashboard'
    });
    
    const refreshToken = jwt.sign(
      { userId: staffId, sessionId, type: 'refresh' },
      this.jwtSecret,
      { expiresIn: this.refreshTokenExpiry }
    );
    
    // Store session for revocation capability
    await this.storeActiveSession(sessionId, staffId, clinicId);
    
    return {
      accessToken,
      refreshToken,
      expiresIn: 8 * 60 * 60 // 8 hours in seconds
    };
  }
  
  // Verify clinic staff authentication with audit logging
  async verifyStaffToken(token: string, requiredPermissions?: string[]): Promise<ClinicStaffClaims> {
    try {
      const claims = jwt.verify(token, this.jwtSecret) as ClinicStaffClaims;
      
      // Verify session is still active
      const sessionActive = await this.verifyActiveSession(claims.sessionId, claims.userId);
      if (!sessionActive) {
        throw new Error('Session expired or revoked');
      }
      
      // Check required permissions for healthcare operations
      if (requiredPermissions && !this.hasRequiredPermissions(claims.permissions, requiredPermissions)) {
        await this.logUnauthorizedAccess(claims.userId, requiredPermissions);
        throw new Error('Insufficient permissions');
      }
      
      return claims;
    } catch (error) {
      await this.logAuthenticationFailure(token, error.message);
      throw error;
    }
  }
  
  private async getStaffPermissions(staffId: string, role: string): Promise<string[]> {
    const rolePermissions: Record<string, string[]> = {
      'admin': ['view_patients', 'edit_patients', 'view_medical_profiles', 'edit_appointments', 'generate_reports', 'manage_staff'],
      'doctor': ['view_patients', 'edit_patients', 'view_medical_profiles', 'edit_medical_profiles', 'edit_appointments'],
      'nurse': ['view_patients', 'edit_patients', 'view_medical_profiles', 'edit_appointments'],
      'receptionist': ['view_patients', 'edit_patients', 'edit_appointments', 'process_payments']
    };
    
    return rolePermissions[role] || [];
  }
}
```

### **USSD Session Security**

```typescript
// Secure USSD session management with anti-fraud measures
export class USSDSessionSecurity {
  private readonly sessionTimeout = 45000; // 45 seconds for Niger telecom
  private readonly maxSessionsPerPhone = 3; // Prevent session flooding
  private readonly suspiciousActivityThreshold = 10; // Failed attempts per hour
  
  // Create secure USSD session with rate limiting
  async createSecureUSSDSession(phoneNumber: string, shortcode: string): Promise<{
    sessionToken: string;
    sessionId: string;
    expiresAt: Date;
  }> {
    // Rate limiting check
    await this.checkPhoneNumberRateLimit(phoneNumber);
    
    // Generate secure session identifier
    const sessionId = this.generateSecureSessionId();
    const sessionToken = this.generateSessionToken(sessionId, phoneNumber);
    const expiresAt = new Date(Date.now() + this.sessionTimeout);
    
    // Store session with security metadata
    await this.storeUSSDSession(sessionId, {
      phoneNumber,
      shortcode,
      sessionToken,
      expiresAt,
      ipAddress: await this.getCarrierIP(phoneNumber),
      securityFlags: {
        isNewDevice: await this.isNewDevice(phoneNumber),
        riskScore: await this.calculateRiskScore(phoneNumber),
        requiresAdditionalVerification: false
      }
    });
    
    return { sessionToken, sessionId, expiresAt };
  }
  
  // Validate USSD session with fraud detection
  async validateUSSDSession(sessionToken: string, phoneNumber: string): Promise<{
    isValid: boolean;
    sessionId?: string;
    securityWarnings: string[];
  }> {
    const warnings: string[] = [];
    
    try {
      const decoded = jwt.verify(sessionToken, process.env.USSD_SESSION_SECRET!) as any;
      const session = await this.getUSSDSession(decoded.sessionId);
      
      if (!session) {
        warnings.push('Session not found');
        return { isValid: false, securityWarnings: warnings };
      }
      
      // Verify phone number consistency
      if (session.phoneNumber !== phoneNumber) {
        await this.logSuspiciousActivity(phoneNumber, 'Phone number mismatch', {
          sessionPhone: session.phoneNumber,
          requestPhone: phoneNumber
        });
        warnings.push('Phone number mismatch');
        return { isValid: false, securityWarnings: warnings };
      }
      
      // Check session expiry
      if (new Date() > session.expiresAt) {
        await this.cleanupExpiredSession(session.sessionId);
        warnings.push('Session expired');
        return { isValid: false, securityWarnings: warnings };
      }
      
      // Fraud detection checks
      const riskAssessment = await this.assessSessionRisk(session);
      if (riskAssessment.riskLevel === 'HIGH') {
        warnings.push('High risk session detected');
        await this.flagHighRiskSession(session.sessionId, riskAssessment.reasons);
      }
      
      return {
        isValid: true,
        sessionId: session.sessionId,
        securityWarnings: warnings
      };
    } catch (error) {
      await this.logSessionValidationFailure(sessionToken, phoneNumber, error.message);
      warnings.push('Invalid session token');
      return { isValid: false, securityWarnings: warnings };
    }
  }
  
  // Cultural session extension security (for prayer times)
  async extendSessionForCulturalReason(
    sessionId: string,
    reason: 'prayer_time' | 'family_consultation' | 'network_interruption',
    extendMinutes: number
  ): Promise<{ success: boolean; newExpiryTime?: Date }> {
    const session = await this.getUSSDSession(sessionId);
    if (!session) return { success: false };
    
    // Validate extension request
    const maxExtensions: Record<string, number> = {
      'prayer_time': 15, // Maximum 15 minutes for prayer
      'family_consultation': 10, // Family decision time
      'network_interruption': 5 // Network recovery time
    };
    
    if (extendMinutes > maxExtensions[reason]) {
      return { success: false };
    }
    
    // Check if session has been extended too many times
    const extensionCount = await this.getSessionExtensionCount(sessionId);
    if (extensionCount >= 2) { // Maximum 2 extensions per session
      return { success: false };
    }
    
    const newExpiryTime = new Date(session.expiresAt.getTime() + (extendMinutes * 60 * 1000));
    
    await this.updateSessionExpiry(sessionId, newExpiryTime, reason);
    await this.logCulturalExtension(sessionId, reason, extendMinutes);
    
    return { success: true, newExpiryTime };
  }
}
```

## **Mobile Money Payment Security**

```typescript
// Secure mobile money transaction handling with fraud prevention
export class MobileMoneySecurityService {
  private readonly webhookSecrets = {
    airtel: process.env.AIRTEL_WEBHOOK_SECRET!,
    moov: process.env.MOOV_WEBHOOK_SECRET!
  };
  
  // Verify mobile money webhook signatures
  verifyWebhookSignature(
    payload: string,
    signature: string,
    provider: 'airtel' | 'moov'
  ): boolean {
    const expectedSignature = crypto
      .createHmac('sha256', this.webhookSecrets[provider])
      .update(payload)
      .digest('hex');
    
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  }
  
  // Secure pre-authorization with fraud detection
  async securePreAuthorization(request: {
    phoneNumber: string;
    amount: number;
    appointmentId: string;
    provider: 'airtel' | 'moov';
  }): Promise<{
    success: boolean;
    transactionId?: string;
    fraudWarnings: string[];
    requiresAdditionalVerification: boolean;
  }> {
    const warnings: string[] = [];
    
    // Fraud detection checks
    const fraudScore = await this.calculatePaymentFraudScore({
      phoneNumber: request.phoneNumber,
      amount: request.amount,
      timeOfDay: new Date().getHours(),
      provider: request.provider
    });
    
    if (fraudScore > 0.8) {
      warnings.push('High fraud score detected');
      return {
        success: false,
        fraudWarnings: warnings,
        requiresAdditionalVerification: true
      };
    }
    
    // Check for duplicate transactions
    const duplicateCheck = await this.checkDuplicateTransaction(
      request.appointmentId,
      request.amount
    );
    
    if (duplicateCheck.isDuplicate) {
      warnings.push('Duplicate transaction attempt');
      return {
        success: false,
        fraudWarnings: warnings,
        requiresAdditionalVerification: false
      };
    }
    
    // Proceed with secure pre-authorization
    const result = await this.processSecurePreAuth(request);
    
    // Log transaction for compliance
    await this.logPaymentTransaction({
      ...request,
      transactionId: result.transactionId,
      fraudScore,
      securityChecks: {
        duplicateCheck: duplicateCheck.isDuplicate,
        fraudScore,
        ipGeolocation: await this.getRequestGeolocation(),
        deviceFingerprint: await this.generateDeviceFingerprint(request.phoneNumber)
      }
    });
    
    return {
      success: result.success,
      transactionId: result.transactionId,
      fraudWarnings: warnings,
      requiresAdditionalVerification: fraudScore > 0.6
    };
  }
}
```

## **Niger Regulatory Compliance Security**

### **Central Bank of Niger (BCEAO) Compliance**

```typescript
// Automated compliance reporting for Niger financial regulations
export class BCEAOComplianceService {
  private readonly complianceEndpoint = process.env.BCEAO_COMPLIANCE_URL!;
  private readonly reportingThreshold = 50000; // CFA - transactions requiring reporting
  
  // Automatically report high-value transactions
  async reportHighValueTransaction(transaction: {
    id: string;
    amount: number;
    patientId: string;
    appointmentId: string;
    provider: string;
    timestamp: Date;
  }): Promise<{ reported: boolean; complianceId?: string }> {
    if (transaction.amount < this.reportingThreshold) {
      return { reported: false };
    }
    
    const complianceReport = {
      transactionId: transaction.id,
      amount: transaction.amount,
      currency: 'XOF', // West African CFA Franc
      sector: 'healthcare',
      subsector: 'appointment_booking',
      beneficiaryType: 'medical_service_provider',
      paymentMethod: 'mobile_money',
      provider: transaction.provider,
      timestamp: transaction.timestamp,
      additionalData: {
        appointmentId: transaction.appointmentId,
        healthcareCompliance: true,
        patientConsentVerified: true
      }
    };
    
    const response = await this.submitComplianceReport(complianceReport);
    
    // Store compliance confirmation
    await this.storeComplianceRecord({
      transactionId: transaction.id,
      complianceId: response.complianceId,
      reportedAt: new Date(),
      status: response.status,
      followUpRequired: response.requiresFollowUp
    });
    
    return {
      reported: true,
      complianceId: response.complianceId
    };
  }
  
  // Generate daily compliance summary for Niger authorities
  async generateDailyComplianceSummary(date: Date): Promise<{
    totalTransactions: number;
    totalValue: number;
    reportedTransactions: number;
    suspiciousActivity: number;
    complianceScore: number;
  }> {
    const summary = await this.calculateDailySummary(date);
    
    const complianceReport = {
      reportDate: date,
      merchantId: process.env.SAHACARE_MERCHANT_ID!,
      sector: 'healthcare_appointment_booking',
      summary,
      auditTrail: {
        patientDataAccess: await this.getPatientAccessCount(date),
        medicalDataAccess: await this.getMedicalDataAccessCount(date),
        paymentDisputes: await this.getPaymentDisputeCount(date),
        systemSecurityEvents: await this.getSecurityEventCount(date)
      }
    };
    
    await this.submitDailyComplianceReport(complianceReport);
    return summary;
  }
}
```

## **Security Monitoring and Incident Response**

```typescript
// Real-time security monitoring for healthcare data protection
export class HealthcareSecurityMonitor {
  private readonly alertThresholds = {
    failedLogins: 5, // per user per hour
    patientDataAccess: 50, // per user per day
    suspiciousPayments: 3, // per phone number per day
    ussdSessionAnomalies: 10 // per phone number per hour
  };
  
  // Real-time threat detection
  async detectSecurityThreat(event: {
    type: 'login_failure' | 'data_access' | 'payment_anomaly' | 'ussd_anomaly';
    userId: string;
    details: Record<string, any>;
    timestamp: Date;
  }): Promise<{
    threatLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    actions: string[];
    requiresImmedateResponse: boolean;
  }> {
    const riskScore = await this.calculateRiskScore(event);
    
    let threatLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    const actions: string[] = [];
    
    if (riskScore > 0.9) {
      threatLevel = 'CRITICAL';
      actions.push('Immediately suspend user account');
      actions.push('Alert security team');
      actions.push('Initiate incident response protocol');
      
      // Automatically suspend high-risk accounts
      await this.suspendUserAccount(event.userId, 'Automated security suspension - high risk detected');
      
    } else if (riskScore > 0.7) {
      threatLevel = 'HIGH';
      actions.push('Require additional authentication');
      actions.push('Enhanced audit logging');
      actions.push('Manager notification');
      
    } else if (riskScore > 0.4) {
      threatLevel = 'MEDIUM';
      actions.push('Enhanced monitoring');
      actions.push('Log detailed audit trail');
    }
    
    // Log security event for compliance
    await this.logSecurityEvent({
      ...event,
      riskScore,
      threatLevel,
      actionsTriggered: actions,
      investigationRequired: threatLevel === 'HIGH' || threatLevel === 'CRITICAL'
    });
    
    return {
      threatLevel,
      actions,
      requiresImmedateResponse: threatLevel === 'CRITICAL'
    };
  }
}
```

**Security Architecture Summary:**
- **Healthcare Data Protection**: Field-level encryption with patient-specific keys, database row-level security, comprehensive audit trails
- **Multi-Layer Authentication**: JWT-based clinic staff auth with role-based permissions, secure USSD session management with cultural extensions
- **Mobile Money Security**: Webhook signature verification, fraud detection, duplicate transaction prevention
- **Niger Regulatory Compliance**: Automated BCEAO reporting, daily compliance summaries, healthcare-specific audit requirements
- **Security Monitoring**: Real-time threat detection, automated incident response, comprehensive security logging

**Detailed Rationale**: This security architecture ensures SahaCare meets Niger's healthcare data protection regulations while providing robust security across all interaction channels. The field-level encryption protects sensitive patient data, the multi-layer authentication supports both USSD and clinic dashboard workflows, and the compliance automation ensures regulatory adherence. The cultural considerations (prayer time session extensions) demonstrate how security can accommodate Niger's social requirements without compromising protection.
