/**
 * Mobile money payment provider constants for SahaCare Niger Healthcare Platform.
 * 
 * Defines Niger mobile money provider configurations with API endpoints,
 * transaction limits, supported currencies, and cultural considerations
 * for Airtel Money and Moov Money integration.
 * 
 * @fileoverview Mobile money provider constants for Niger market
 * @version 1.0.0
 * @since 2025-08-25
 * @compliance Niger financial services and mobile money regulations
 */

/**
 * Mobile money provider identifiers.
 */
export enum MobileMoneyProvider {
  /** Airtel Money Niger */
  AIRTEL_MONEY = 'airtel_money',
  
  /** Moov Money Niger */
  MOOV_MONEY = 'moov_money'
}

/**
 * Payment provider configuration interface.
 * 
 * Comprehensive configuration for mobile money providers including
 * API endpoints, transaction limits, and Niger market specific settings.
 */
export interface PaymentProviderConfig {
  /** Provider identifier */
  provider: MobileMoneyProvider;
  
  /** Display name in English */
  displayName: string;
  
  /** Display name in Hausa */
  displayNameHausa: string;
  
  /** Display name in French */
  displayNameFrench: string;
  
  /** Provider logo URL */
  logoUrl: string;
  
  /** Primary brand color */
  brandColor: string;
  
  /** Supported phone number prefixes for Niger */
  phoneNumberPrefixes: string[];
  
  /** API configuration */
  apiConfig: PaymentProviderAPIConfig;
  
  /** Transaction limits */
  transactionLimits: PaymentTransactionLimits;
  
  /** Supported currencies */
  supportedCurrencies: string[];
  
  /** Service availability */
  availability: PaymentProviderAvailability;
  
  /** Fee structure */
  feeStructure: PaymentFeeStructure;
  
  /** Integration status */
  integrationStatus: PaymentIntegrationStatus;
}

/**
 * Payment provider API configuration.
 */
export interface PaymentProviderAPIConfig {
  /** Base API URL */
  baseUrl: string;
  
  /** Sandbox/test API URL */
  sandboxUrl: string;
  
  /** API version */
  apiVersion: string;
  
  /** Authentication method */
  authMethod: 'oauth2' | 'api_key' | 'basic_auth';
  
  /** Request timeout in milliseconds */
  timeoutMs: number;
  
  /** Maximum retry attempts */
  maxRetries: number;
  
  /** Webhook URL for transaction notifications */
  webhookUrl?: string;
}

/**
 * Transaction limits for mobile money providers.
 */
export interface PaymentTransactionLimits {
  /** Minimum transaction amount in XOF */
  minAmountXOF: number;
  
  /** Maximum single transaction amount in XOF */
  maxAmountXOF: number;
  
  /** Daily transaction limit in XOF */
  dailyLimitXOF: number;
  
  /** Monthly transaction limit in XOF */
  monthlyLimitXOF: number;
  
  /** Maximum transactions per day */
  maxTransactionsPerDay: number;
}

/**
 * Payment provider availability configuration.
 */
export interface PaymentProviderAvailability {
  /** Whether provider is currently available */
  isAvailable: boolean;
  
  /** Operating hours */
  operatingHours: {
    /** Start time (24h format) */
    startTime: string;
    
    /** End time (24h format) */
    endTime: string;
    
    /** Days of week (0 = Sunday) */
    operatingDays: number[];
  };
  
  /** Maintenance windows */
  maintenanceWindows: Array<{
    startTime: string;
    endTime: string;
    description: string;
  }>;
  
  /** Supported Niger regions */
  supportedRegions: string[];
}

/**
 * Payment fee structure.
 */
export interface PaymentFeeStructure {
  /** Fee type */
  feeType: 'flat' | 'percentage' | 'tiered';
  
  /** Flat fee amount in XOF */
  flatFeeXOF?: number;
  
  /** Percentage fee (0-100) */
  percentageFee?: number;
  
  /** Tiered fee structure */
  tieredFees?: Array<{
    minAmount: number;
    maxAmount: number;
    feeXOF: number;
  }>;
  
  /** Who pays the fee */
  feePaidBy: 'customer' | 'merchant' | 'split';
}

/**
 * Payment integration status.
 */
export enum PaymentIntegrationStatus {
  /** Fully integrated and operational */
  ACTIVE = 'active',
  
  /** Integration under development */
  DEVELOPMENT = 'development',
  
  /** Testing phase */
  TESTING = 'testing',
  
  /** Temporarily disabled */
  DISABLED = 'disabled',
  
  /** Maintenance mode */
  MAINTENANCE = 'maintenance'
}

/**
 * Complete payment provider configurations for Niger market.
 */
export const PAYMENT_PROVIDER_CONFIGS: Record<MobileMoneyProvider, PaymentProviderConfig> = {
  [MobileMoneyProvider.AIRTEL_MONEY]: {
    provider: MobileMoneyProvider.AIRTEL_MONEY,
    displayName: 'Airtel Money',
    displayNameHausa: 'Airtel Money',
    displayNameFrench: 'Airtel Money',
    logoUrl: '/assets/logos/airtel-money.png',
    brandColor: '#FF0000',
    phoneNumberPrefixes: ['96', '97', '98'],
    apiConfig: {
      baseUrl: 'https://api.airtel.africa/merchant/v2',
      sandboxUrl: 'https://sandbox.airtel.africa/merchant/v2',
      apiVersion: 'v2',
      authMethod: 'oauth2',
      timeoutMs: 30000,
      maxRetries: 3,
      ...(process.env.AIRTEL_MONEY_WEBHOOK_URL && { webhookUrl: process.env.AIRTEL_MONEY_WEBHOOK_URL })
    },
    transactionLimits: {
      minAmountXOF: 100, // 100 XOF minimum
      maxAmountXOF: 500000, // 500,000 XOF maximum per transaction
      dailyLimitXOF: 2000000, // 2,000,000 XOF daily limit
      monthlyLimitXOF: 50000000, // 50,000,000 XOF monthly limit
      maxTransactionsPerDay: 50
    },
    supportedCurrencies: ['XOF'],
    availability: {
      isAvailable: true,
      operatingHours: {
        startTime: '06:00',
        endTime: '23:00',
        operatingDays: [1, 2, 3, 4, 5, 6, 0] // All days
      },
      maintenanceWindows: [
        {
          startTime: '02:00',
          endTime: '04:00',
          description: 'Daily system maintenance'
        }
      ],
      supportedRegions: ['niamey', 'maradi', 'zinder', 'tahoua', 'agadez', 'dosso', 'tillaberi', 'diffa']
    },
    feeStructure: {
      feeType: 'tiered',
      tieredFees: [
        { minAmount: 100, maxAmount: 2500, feeXOF: 50 },
        { minAmount: 2501, maxAmount: 10000, feeXOF: 100 },
        { minAmount: 10001, maxAmount: 50000, feeXOF: 250 },
        { minAmount: 50001, maxAmount: 500000, feeXOF: 500 }
      ],
      feePaidBy: 'customer'
    },
    integrationStatus: PaymentIntegrationStatus.ACTIVE
  },
  
  [MobileMoneyProvider.MOOV_MONEY]: {
    provider: MobileMoneyProvider.MOOV_MONEY,
    displayName: 'Moov Money',
    displayNameHausa: 'Moov Money',
    displayNameFrench: 'Moov Money',
    logoUrl: '/assets/logos/moov-money.png',
    brandColor: '#00A651',
    phoneNumberPrefixes: ['90', '91', '92', '93', '94', '95'],
    apiConfig: {
      baseUrl: 'https://api.moov-africa.ne/v1',
      sandboxUrl: 'https://sandbox.moov-africa.ne/v1',
      apiVersion: 'v1',
      authMethod: 'api_key',
      timeoutMs: 25000,
      maxRetries: 3,
      ...(process.env.MOOV_MONEY_WEBHOOK_URL && { webhookUrl: process.env.MOOV_MONEY_WEBHOOK_URL })
    },
    transactionLimits: {
      minAmountXOF: 200, // 200 XOF minimum
      maxAmountXOF: 750000, // 750,000 XOF maximum per transaction
      dailyLimitXOF: 2500000, // 2,500,000 XOF daily limit
      monthlyLimitXOF: 75000000, // 75,000,000 XOF monthly limit
      maxTransactionsPerDay: 40
    },
    supportedCurrencies: ['XOF'],
    availability: {
      isAvailable: true,
      operatingHours: {
        startTime: '05:00',
        endTime: '22:30',
        operatingDays: [1, 2, 3, 4, 5, 6, 0] // All days
      },
      maintenanceWindows: [
        {
          startTime: '01:30',
          endTime: '03:30',
          description: 'Nightly system backup and maintenance'
        }
      ],
      supportedRegions: ['niamey', 'maradi', 'zinder', 'tahoua', 'agadez', 'dosso', 'tillaberi', 'diffa']
    },
    feeStructure: {
      feeType: 'percentage',
      percentageFee: 1.5, // 1.5% fee
      feePaidBy: 'split' // Split between customer and merchant
    },
    integrationStatus: PaymentIntegrationStatus.ACTIVE
  }
};

/**
 * Get payment provider configuration by provider ID.
 * 
 * @param provider - The mobile money provider
 * @returns Provider configuration object
 */
export function getPaymentProviderConfig(provider: MobileMoneyProvider): PaymentProviderConfig {
  return PAYMENT_PROVIDER_CONFIGS[provider];
}

/**
 * Get provider by phone number prefix.
 * 
 * @param phoneNumber - Niger phone number in +227XXXXXXXX format
 * @returns Matching mobile money provider or null
 */
export function getProviderByPhoneNumber(phoneNumber: string): MobileMoneyProvider | null {
  // Extract the prefix from Niger phone number (+227XXXXXXXX)
  const prefix = phoneNumber.replace('+227', '').slice(0, 2);
  
  for (const [providerId, config] of Object.entries(PAYMENT_PROVIDER_CONFIGS)) {
    if (config.phoneNumberPrefixes.includes(prefix)) {
      return providerId as MobileMoneyProvider;
    }
  }
  
  return null;
}

/**
 * Get localized provider display name.
 * 
 * @param provider - The mobile money provider
 * @param language - Display language
 * @returns Localized provider name
 */
export function getProviderDisplayName(
  provider: MobileMoneyProvider,
  language: 'hausa' | 'french' | 'english' = 'french'
): string {
  const config = PAYMENT_PROVIDER_CONFIGS[provider];
  
  switch (language) {
    case 'hausa':
      return config.displayNameHausa;
    case 'french':
      return config.displayNameFrench;
    default:
      return config.displayName;
  }
}

/**
 * Check if provider is available for transaction.
 * 
 * @param provider - The mobile money provider
 * @param region - Niger region code
 * @returns True if provider is available
 */
export function isProviderAvailable(
  provider: MobileMoneyProvider,
  region?: string
): boolean {
  const config = PAYMENT_PROVIDER_CONFIGS[provider];
  
  if (!config.availability.isAvailable) {
    return false;
  }
  
  if (region && !config.availability.supportedRegions.includes(region)) {
    return false;
  }
  
  // Check operating hours
  const now = new Date();
  const currentDay = now.getDay();
  const currentTime = now.toTimeString().slice(0, 5); // HH:mm format
  
  const { operatingDays, startTime, endTime } = config.availability.operatingHours;
  
  if (!operatingDays.includes(currentDay)) {
    return false;
  }
  
  if (currentTime < startTime || currentTime > endTime) {
    return false;
  }
  
  return true;
}

/**
 * Validate transaction amount against provider limits.
 * 
 * @param provider - The mobile money provider
 * @param amount - Transaction amount in XOF
 * @returns Validation result with error message if invalid
 */
export function validateTransactionAmount(
  provider: MobileMoneyProvider,
  amount: number
): { isValid: boolean; error?: string } {
  const config = PAYMENT_PROVIDER_CONFIGS[provider];
  const limits = config.transactionLimits;
  
  if (amount < limits.minAmountXOF) {
    return {
      isValid: false,
      error: `Amount must be at least ${limits.minAmountXOF} XOF`
    };
  }
  
  if (amount > limits.maxAmountXOF) {
    return {
      isValid: false,
      error: `Amount cannot exceed ${limits.maxAmountXOF} XOF`
    };
  }
  
  return { isValid: true };
}

/**
 * Calculate transaction fee for provider.
 * 
 * @param provider - The mobile money provider
 * @param amount - Transaction amount in XOF
 * @returns Calculated fee amount in XOF
 */
export function calculateTransactionFee(
  provider: MobileMoneyProvider,
  amount: number
): number {
  const config = PAYMENT_PROVIDER_CONFIGS[provider];
  const { feeStructure } = config;
  
  switch (feeStructure.feeType) {
    case 'flat':
      return feeStructure.flatFeeXOF || 0;
      
    case 'percentage':
      return Math.round(amount * (feeStructure.percentageFee || 0) / 100);
      
    case 'tiered':
      if (!feeStructure.tieredFees) return 0;
      
      for (const tier of feeStructure.tieredFees) {
        if (amount >= tier.minAmount && amount <= tier.maxAmount) {
          return tier.feeXOF;
        }
      }
      return 0;
      
    default:
      return 0;
  }
}

/**
 * Get all available payment providers for a region.
 * 
 * @param region - Niger region code
 * @returns Array of available providers
 */
export function getAvailableProviders(region?: string): MobileMoneyProvider[] {
  return Object.values(MobileMoneyProvider).filter(provider => 
    isProviderAvailable(provider, region)
  );
}