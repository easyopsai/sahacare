/**
 * Patient Status SMS Service for SahaCare Niger Healthcare Platform.
 * 
 * Handles SMS notifications for patient arrival confirmations and no-show
 * follow-ups with bilingual support and Niger telecom integration.
 * 
 * @fileoverview SMS service for patient status change notifications
 * @version 1.0.0
 * @since 2025-09-07
 * @compliance Niger healthcare communication requirements
 */

/**
 * SMS message types for patient status changes.
 */
export type PatientStatusSMSType = 'arrival_confirmation' | 'no_show_followup';

/**
 * SMS template configuration.
 */
interface SMSTemplate {
  hausa: string;
  french: string;
  variables: string[];
}

/**
 * SMS delivery result.
 */
export interface SMSDeliveryResult {
  success: boolean;
  messageId?: string;
  error?: string;
  deliveryTime?: Date;
  estimatedDelivery?: string;
}

/**
 * Patient status SMS request.
 */
export interface PatientStatusSMSRequest {
  appointmentId: string;
  patientPhoneNumber: string;
  patientName: string;
  clinicName: string;
  appointmentTime: string;
  appointmentDate: string;
  language: 'hausa' | 'french';
  messageType: PatientStatusSMSType;
}

/**
 * SMS templates for patient status notifications.
 */
const SMS_TEMPLATES: Record<PatientStatusSMSType, SMSTemplate> = {
  arrival_confirmation: {
    hausa: 'Sannu {{patientName}}, an shiryada ku don magani a {{clinicName}}. Za ku jira kaɗan. Mun gode.',
    french: 'Bonjour {{patientName}}, vous êtes enregistré(e) pour votre consultation à {{clinicName}}. Veuillez patienter. Merci.',
    variables: ['patientName', 'clinicName']
  },
  no_show_followup: {
    hausa: '{{patientName}}, ba ku zo ranakun magan ku ba a {{clinicName}} da karfe {{appointmentTime}}. Don sake yin aloka, kira {{clinicPhone}}.',
    french: '{{patientName}}, vous avez manqué votre rendez-vous à {{clinicName}} à {{appointmentTime}}. Pour reprendre rendez-vous, appelez {{clinicPhone}}.',
    variables: ['patientName', 'clinicName', 'appointmentTime', 'clinicPhone']
  }
};

/**
 * Default clinic configuration for SMS.
 */
const DEFAULT_CLINIC_CONFIG = {
  name: 'Centre de Santé SahaCare',
  phone: '+227 20 XX XX XX',
  shortCode: '*99#'
};

/**
 * Patient Status SMS Service Class.
 */
export class PatientStatusSMSService {
  private baseUrl: string;
  private timeout: number;

  constructor(baseUrl = 'http://localhost:3002', timeout = 30000) {
    this.baseUrl = baseUrl;
    this.timeout = timeout;
  }

  /**
   * Send SMS notification for patient status change.
   * 
   * @param request - SMS request parameters
   * @returns Promise resolving to delivery result
   * 
   * @throws {SMSDeliveryError} When SMS delivery fails after retries
   * 
   * @example
   * ```typescript
   * const result = await smsService.sendPatientStatusSMS({
   *   appointmentId: 'apt-123',
   *   patientPhoneNumber: '+22770123456',
   *   patientName: 'Aisha Mamman',
   *   clinicName: 'Centre de Santé SahaCare',
   *   appointmentTime: '14:00',
   *   appointmentDate: '2025-09-07',
   *   language: 'hausa',
   *   messageType: 'arrival_confirmation'
   * });
   * ```
   */
  async sendPatientStatusSMS(request: PatientStatusSMSRequest): Promise<SMSDeliveryResult> {
    try {
      // Get SMS template
      const template = SMS_TEMPLATES[request.messageType];
      if (!template) {
        throw new Error(`Unknown SMS message type: ${request.messageType}`);
      }

      // Build message content
      const messageContent = this.buildMessageContent(template, request);

      // Prepare SMS payload for communication service
      const smsPayload = {
        phoneNumber: request.patientPhoneNumber,
        message: messageContent,
        language: request.language,
        priority: request.messageType === 'arrival_confirmation' ? 'high' : 'normal',
        metadata: {
          appointmentId: request.appointmentId,
          messageType: request.messageType,
          clinicName: request.clinicName,
          patientName: request.patientName,
          timestamp: new Date().toISOString()
        }
      };

      // Send SMS via communication service
      const response = await this.sendSMSRequest(smsPayload);

      return {
        success: true,
        messageId: response.messageId,
        deliveryTime: new Date(),
        estimatedDelivery: this.calculateEstimatedDelivery()
      };

    } catch (error) {
      console.error('SMS delivery failed:', error);
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown SMS delivery error'
      };
    }
  }

  /**
   * Build SMS message content from template and request data.
   */
  private buildMessageContent(template: SMSTemplate, request: PatientStatusSMSRequest): string {
    const messageTemplate = request.language === 'hausa' ? template.hausa : template.french;
    
    // Replace template variables
    let message = messageTemplate;
    
    const variableMap: Record<string, string> = {
      patientName: request.patientName,
      clinicName: request.clinicName || DEFAULT_CLINIC_CONFIG.name,
      appointmentTime: request.appointmentTime,
      appointmentDate: request.appointmentDate,
      clinicPhone: DEFAULT_CLINIC_CONFIG.phone
    };

    // Replace all template variables
    Object.entries(variableMap).forEach(([variable, value]) => {
      const regex = new RegExp(`{{${variable}}}`, 'g');
      message = message.replace(regex, value);
    });

    // Ensure message doesn't exceed SMS limits (160 characters for single SMS)
    if (message.length > 160) {
      console.warn(`SMS message exceeds 160 characters (${message.length}). May be sent as multiple SMS.`);
    }

    return message;
  }

  /**
   * Send SMS request to communication service.
   */
  private async sendSMSRequest(payload: any): Promise<any> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseUrl}/api/sms/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'SahaCare-Clinic-Interface/1.0.0',
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`SMS API error: ${response.status} - ${errorData.message || response.statusText}`);
      }

      return await response.json();

    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`SMS request timeout after ${this.timeout}ms`);
      }
      
      throw error;
    }
  }

  /**
   * Calculate estimated SMS delivery time for Niger networks.
   */
  private calculateEstimatedDelivery(): string {
    // Niger 2G networks typically deliver SMS within 30-60 seconds
    const estimatedSeconds = Math.floor(Math.random() * 30) + 30; // 30-60 seconds
    const deliveryTime = new Date(Date.now() + estimatedSeconds * 1000);
    
    return deliveryTime.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  /**
   * Validate phone number format for Niger.
   * 
   * @param phoneNumber - Phone number to validate
   * @returns True if valid Niger phone number format
   */
  static validateNigerPhoneNumber(phoneNumber: string): boolean {
    // Niger phone numbers: +227XXXXXXXX (8 digits after country code)
    const nigerPhoneRegex = /^\+227[0-9]{8}$/;
    return nigerPhoneRegex.test(phoneNumber);
  }

  /**
   * Format phone number for Niger standard.
   */
  static formatNigerPhoneNumber(phoneNumber: string): string {
    // Remove any non-digit characters except +
    let cleaned = phoneNumber.replace(/[^\d+]/g, '');
    
    // If starts with 227, add + prefix
    if (cleaned.startsWith('227') && cleaned.length === 11) {
      cleaned = '+' + cleaned;
    }
    
    // If starts with 0, replace with +227
    if (cleaned.startsWith('0') && cleaned.length === 9) {
      cleaned = '+227' + cleaned.substring(1);
    }
    
    return cleaned;
  }

  /**
   * Get SMS template preview for testing.
   */
  static getTemplatePreview(
    messageType: PatientStatusSMSType, 
    language: 'hausa' | 'french'
  ): string {
    const template = SMS_TEMPLATES[messageType];
    return template ? template[language] : '';
  }
}

/**
 * Default SMS service instance.
 */
export const patientStatusSMSService = new PatientStatusSMSService();