// Mobile Money Integration Service for USSD Payment Flow
// Integrates with Payment Domain for Airtel Money and Moov Money pre-authorization

import { USSDSession, USSDResponse, USSDResponseType } from '@sahacare/shared-types';

export interface PaymentProviderOption {
  code: string;
  name: string;
  nameHausa: string;
  nameFrench: string;
  icon: string;
  isAvailable: boolean;
}

export interface PaymentRequest {
  appointmentId: string;
  patientId: string;
  phoneNumber: string;
  consultationFee: number;
  provider: 'airtel' | 'moov';
  depositPercentage: 25 | 50 | 100;
  language: 'hausa' | 'french';
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  holdAmount?: number;
  expirationTime?: Date;
  message: string;
  messageHausa: string;
  messageFrench: string;
  fallbackAllowed: boolean;
}

export class MobileMoneyIntegrationService {
  private readonly paymentDomainUrl: string;

  constructor() {
    this.paymentDomainUrl = process.env.PAYMENT_DOMAIN_URL || 'http://localhost:3001';
  }

  /**
   * Get available mobile money providers for Niger
   */
  async getAvailableProviders(): Promise<PaymentProviderOption[]> {
    const providers: PaymentProviderOption[] = [
      {
        code: 'airtel',
        name: 'Airtel Money',
        nameHausa: 'Airtel Money',
        nameFrench: 'Airtel Money',
        icon: '📱',
        isAvailable: true
      },
      {
        code: 'moov',
        name: 'Moov Money',
        nameHausa: 'Moov Money',
        nameFrench: 'Moov Money',
        icon: '💰',
        isAvailable: true
      }
    ];

    // Check actual provider availability
    try {
      const healthResponse = await fetch(`${this.paymentDomainUrl}/payments/health`, {
        method: 'GET',
        timeout: 5000
      });

      if (healthResponse.ok) {
        const healthData = await healthResponse.json();
        
        providers[0].isAvailable = healthData.providers?.airtel === 'available';
        providers[1].isAvailable = healthData.providers?.moov === 'available';
      }
    } catch (error) {
      console.error('Failed to check payment provider availability:', error);
      // Keep providers available as fallback
    }

    return providers.filter(p => p.isAvailable);
  }

  /**
   * Create payment selection menu for USSD
   */
  async createPaymentSelectionMenu(session: USSDSession, consultationFee: number): Promise<USSDResponse> {
    const providers = await this.getAvailableProviders();
    
    if (providers.length === 0) {
      // No payment providers available - skip payment
      return this.createNoPaymentProvidersResponse(session);
    }

    const menuText = this.buildPaymentSelectionMenuText(session.language, providers, consultationFee);
    
    return {
      sessionId: session.sessionId,
      message: menuText,
      type: USSDResponseType.MENU,
      continueSession: true,
      characterCount: menuText.length,
      expectedInputFormat: {
        type: 'numeric',
        minLength: 1,
        maxLength: 1,
        pattern: '^[0-3]$'
      },
      timeoutSeconds: 30,
      nextState: 'DEPOSIT_AMOUNT_SELECTION'
    };
  }

  /**
   * Create deposit amount selection menu
   */
  createDepositAmountSelectionMenu(session: USSDSession, consultationFee: number, provider: 'airtel' | 'moov'): USSDResponse {
    const amounts = [
      { percentage: 25, amount: Math.round(consultationFee * 0.25) },
      { percentage: 50, amount: Math.round(consultationFee * 0.50) },
      { percentage: 100, amount: Math.round(consultationFee * 1.0) }
    ];

    const providerName = provider === 'airtel' ? 'Airtel Money' : 'Moov Money';
    const menuText = session.language === 'hausa'
      ? this.buildDepositMenuHausa(providerName, amounts, consultationFee)
      : this.buildDepositMenuFrench(providerName, amounts, consultationFee);

    return {
      sessionId: session.sessionId,
      message: menuText,
      type: USSDResponseType.MENU,
      continueSession: true,
      characterCount: menuText.length,
      expectedInputFormat: {
        type: 'numeric',
        minLength: 1,
        maxLength: 1,
        pattern: '^[0-4]$'
      },
      timeoutSeconds: 30,
      nextState: 'PAYMENT_CONFIRMATION'
    };
  }

  /**
   * Process pre-authorization payment request
   */
  async processPreAuthorization(paymentRequest: PaymentRequest): Promise<PaymentResponse> {
    try {
      const response = await fetch(`${this.paymentDomainUrl}/payments/pre-authorize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          appointmentId: paymentRequest.appointmentId,
          patientId: paymentRequest.patientId,
          consultationFee: paymentRequest.consultationFee,
          depositPercentage: paymentRequest.depositPercentage,
          provider: paymentRequest.provider,
          phoneNumber: paymentRequest.phoneNumber,
          language: paymentRequest.language
        }),
        timeout: 10000
      });

      if (!response.ok) {
        throw new Error(`Payment API error: ${response.status}`);
      }

      const result = await response.json();
      
      return {
        success: result.success,
        transactionId: result.transactionId,
        holdAmount: result.holdAmount,
        expirationTime: result.expirationTime ? new Date(result.expirationTime) : undefined,
        message: result.message,
        messageHausa: result.messageHausa,
        messageFrench: result.messageFrench,
        fallbackAllowed: result.fallbackAllowed || true
      };

    } catch (error) {
      console.error('Pre-authorization request failed:', error);
      
      return {
        success: false,
        message: 'Payment processing failed. You can continue without deposit.',
        messageHausa: 'Biyan kuɗi ya kasa. Za ka iya ci gaba da alƙawari.',
        messageFrench: 'Échec du paiement. Vous pouvez continuer sans dépôt.',
        fallbackAllowed: true
      };
    }
  }

  /**
   * Create payment confirmation response
   */
  createPaymentConfirmationResponse(
    session: USSDSession, 
    paymentResponse: PaymentResponse, 
    provider: string,
    depositAmount: number
  ): USSDResponse {
    if (paymentResponse.success) {
      return this.createSuccessfulPaymentResponse(session, paymentResponse, provider, depositAmount);
    } else {
      return this.createFailedPaymentResponse(session, paymentResponse);
    }
  }

  /**
   * Create appointment confirmation response (with or without payment)
   */
  createAppointmentConfirmationResponse(
    session: USSDSession,
    appointmentId: string,
    hasPayment: boolean,
    paymentDetails?: {
      provider: string;
      amount: number;
      transactionId: string;
    }
  ): USSDResponse {
    const baseMessage = session.language === 'hausa'
      ? `✅ Alƙawari ya tabbata!\nLambar alƙawari: ${appointmentId.slice(-6)}`
      : `✅ Rendez-vous confirmé!\nNuméro: ${appointmentId.slice(-6)}`;

    let fullMessage = baseMessage;

    if (hasPayment && paymentDetails) {
      const paymentMsg = session.language === 'hausa'
        ? `\n💳 Ajiyar kuɗi: ${paymentDetails.amount} CFA\n🏦 ${paymentDetails.provider}\nLambar biyan kuɗi: ${paymentDetails.transactionId.slice(-6)}`
        : `\n💳 Dépôt: ${paymentDetails.amount} CFA\n🏦 ${paymentDetails.provider}\nRéf. paiement: ${paymentDetails.transactionId.slice(-6)}`;
      
      fullMessage += paymentMsg;
    } else {
      const noPaymentMsg = session.language === 'hausa'
        ? `\n📝 Babu ajiyar kuɗi\nZa ka biya a asibitin`
        : `\n📝 Aucun dépôt\nPaiement à la clinique`;
      
      fullMessage += noPaymentMsg;
    }

    const smsMsg = session.language === 'hausa'
      ? `\n📱 Za a aika maka da saƙo`
      : `\n📱 SMS de confirmation envoyé`;

    fullMessage += smsMsg;

    return {
      sessionId: session.sessionId,
      message: fullMessage,
      type: USSDResponseType.END,
      continueSession: false,
      characterCount: fullMessage.length,
      nextState: 'SESSION_COMPLETE'
    };
  }

  /**
   * Build payment selection menu text
   */
  private buildPaymentSelectionMenuText(
    language: 'hausa' | 'french', 
    providers: PaymentProviderOption[], 
    consultationFee: number
  ): string {
    const feeText = `${Math.round(consultationFee / 100)} CFA`;
    
    if (language === 'hausa') {
      let menu = `💰 Zaɓi hanyar biyan kuɗi\nKuɗin kiwon lafiya: ${feeText}\n\n`;
      
      providers.forEach((provider, index) => {
        menu += `${index + 1}. ${provider.icon} ${provider.nameHausa}\n`;
      });
      
      menu += `0. Ci gaba ba tare da ajiyar kuɗi ba`;
      return menu;
    } else {
      let menu = `💰 Choisir mode de paiement\nFrais consultation: ${feeText}\n\n`;
      
      providers.forEach((provider, index) => {
        menu += `${index + 1}. ${provider.icon} ${provider.nameFrench}\n`;
      });
      
      menu += `0. Continuer sans dépôt`;
      return menu;
    }
  }

  /**
   * Build deposit amount menu in Hausa
   */
  private buildDepositMenuHausa(
    providerName: string, 
    amounts: Array<{percentage: number, amount: number}>,
    consultationFee: number
  ): string {
    const feeText = `${Math.round(consultationFee / 100)} CFA`;
    
    let menu = `💳 ${providerName} - Zaɓi adadin ajiyar kuɗi\n`;
    menu += `Jimillar kuɗi: ${feeText}\n\n`;
    
    amounts.forEach((option, index) => {
      const amountText = `${Math.round(option.amount / 100)} CFA`;
      menu += `${index + 1}. ${option.percentage}% - ${amountText}\n`;
    });
    
    menu += `0. Koma baya`;
    return menu;
  }

  /**
   * Build deposit amount menu in French
   */
  private buildDepositMenuFrench(
    providerName: string, 
    amounts: Array<{percentage: number, amount: number}>,
    consultationFee: number
  ): string {
    const feeText = `${Math.round(consultationFee / 100)} CFA`;
    
    let menu = `💳 ${providerName} - Choisir montant du dépôt\n`;
    menu += `Total consultation: ${feeText}\n\n`;
    
    amounts.forEach((option, index) => {
      const amountText = `${Math.round(option.amount / 100)} CFA`;
      menu += `${index + 1}. ${option.percentage}% - ${amountText}\n`;
    });
    
    menu += `0. Retour`;
    return menu;
  }

  /**
   * Create response when no payment providers are available
   */
  private createNoPaymentProvidersResponse(session: USSDSession): USSDResponse {
    const message = session.language === 'hausa'
      ? `⚠️ Babu hanyar biyan kuɗi a yanzu.\n\nZa ka iya ci gaba da alƙawari.\nZa ka biya a asibitin.\n\n1. Ci gaba\n0. Koma baya`
      : `⚠️ Aucun mode de paiement disponible.\n\nVous pouvez continuer sans dépôt.\nPaiement à la clinique.\n\n1. Continuer\n0. Retour`;

    return {
      sessionId: session.sessionId,
      message: message,
      type: USSDResponseType.MENU,
      continueSession: true,
      characterCount: message.length,
      expectedInputFormat: {
        type: 'numeric',
        minLength: 1,
        maxLength: 1,
        pattern: '^[0-1]$'
      },
      timeoutSeconds: 30,
      nextState: 'APPOINTMENT_CONFIRMATION'
    };
  }

  /**
   * Create successful payment response
   */
  private createSuccessfulPaymentResponse(
    session: USSDSession,
    paymentResponse: PaymentResponse,
    provider: string,
    depositAmount: number
  ): USSDResponse {
    const providerName = provider === 'airtel' ? 'Airtel Money' : 'Moov Money';
    const amountText = `${Math.round((depositAmount || 0) / 100)} CFA`;
    
    const message = session.language === 'hausa'
      ? `✅ Ajiyar kuɗi ta yi nasara!\n\n💳 ${providerName}\n💰 ${amountText}\n📱 Tabbatar da wayarku\n\n${paymentResponse.messageHausa}\n\n1. Ci gaba\n0. Koma baya`
      : `✅ Dépôt autorisé avec succès!\n\n💳 ${providerName}\n💰 ${amountText}\n📱 Confirmez sur votre téléphone\n\n${paymentResponse.messageFrench}\n\n1. Continuer\n0. Retour`;

    return {
      sessionId: session.sessionId,
      message: message,
      type: USSDResponseType.MENU,
      continueSession: true,
      characterCount: message.length,
      expectedInputFormat: {
        type: 'numeric',
        minLength: 1,
        maxLength: 1,
        pattern: '^[0-1]$'
      },
      timeoutSeconds: 45,
      nextState: 'APPOINTMENT_FINAL_CONFIRMATION'
    };
  }

  /**
   * Create failed payment response
   */
  private createFailedPaymentResponse(
    session: USSDSession,
    paymentResponse: PaymentResponse
  ): USSDResponse {
    const message = session.language === 'hausa'
      ? `❌ Biyan kuɗi ya kasa\n\n${paymentResponse.messageHausa}\n\n1. Yi ƙoƙari kuma\n2. Ci gaba ba tare da ajiyar kuɗi\n0. Koma baya`
      : `❌ Échec du paiement\n\n${paymentResponse.messageFrench}\n\n1. Réessayer\n2. Continuer sans dépôt\n0. Retour`;

    return {
      sessionId: session.sessionId,
      message: message,
      type: USSDResponseType.MENU,
      continueSession: true,
      characterCount: message.length,
      expectedInputFormat: {
        type: 'numeric',
        minLength: 1,
        maxLength: 1,
        pattern: '^[0-2]$'
      },
      timeoutSeconds: 30,
      nextState: 'PAYMENT_RETRY_OR_CONTINUE'
    };
  }
}

export default MobileMoneyIntegrationService;