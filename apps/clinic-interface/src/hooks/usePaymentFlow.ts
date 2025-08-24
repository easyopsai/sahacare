import { useState, useEffect, useCallback } from 'react';

interface PaymentProvider {
  id: 'airtel-money' | 'moov-money';
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
  };
}

interface PatientInfo {
  name: string;
  phoneNumber: string;
  isProxy?: boolean;
  proxyRelation?: string;
}

type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout' | 'insufficient_funds';
type PaymentStep = 'provider_selection' | 'amount_confirmation' | 'pin_entry' | 'processing' | 'confirmation';

interface PaymentState {
  step: PaymentStep;
  provider: PaymentProvider | null;
  amount: number;
  phoneNumber: string;
  pin: string;
  status: PaymentStatus;
  transactionId: string | null;
  error: string | null;
  remainingTime: number;
}

interface PaymentFlowHook {
  state: PaymentState;
  actions: {
    selectProvider: (provider: PaymentProvider) => void;
    confirmAmount: (amount: number, phone: string) => void;
    enterPin: (pin: string) => void;
    processPayment: () => Promise<void>;
    retryPayment: () => void;
    resetFlow: () => void;
    goBack: () => void;
  };
  validation: {
    isValidAmount: (amount: number) => boolean;
    isValidPin: (pin: string) => boolean;
    isValidPhone: (phone: string) => boolean;
  };
}

const initialState: PaymentState = {
  step: 'provider_selection',
  provider: null,
  amount: 0,
  phoneNumber: '',
  pin: '',
  status: 'idle',
  transactionId: null,
  error: null,
  remainingTime: 300 // 5 minutes timeout
};

export const usePaymentFlow = (patientInfo: PatientInfo): PaymentFlowHook => {
  const [state, setState] = useState<PaymentState>(initialState);

  // Timer for payment timeout
  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (state.step === 'processing' && state.remainingTime > 0) {
      timer = setInterval(() => {
        setState(prev => {
          if (prev.remainingTime <= 1) {
            return {
              ...prev,
              remainingTime: 0,
              status: 'timeout',
              error: 'Payment timed out'
            };
          }
          return {
            ...prev,
            remainingTime: prev.remainingTime - 1
          };
        });
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [state.step, state.remainingTime]);

  // Detect carrier from phone number
  const detectCarrier = useCallback((phone: string): 'airtel' | 'moov' | null => {
    const cleanPhone = phone.replace(/[\s-()]/g, '');
    
    // Niger phone number patterns
    if (cleanPhone.match(/^(\+227|227)?[0-9]{8}$/)) {
      // Airtel Niger: 90, 91, 96, 97
      if (cleanPhone.match(/(90|91|96|97)/)) {
        return 'airtel';
      }
      // Moov Niger: 93, 94, 95, 98
      if (cleanPhone.match(/(93|94|95|98)/)) {
        return 'moov';
      }
    }
    
    return null;
  }, []);

  // Validation functions
  const isValidAmount = useCallback((amount: number): boolean => {
    return amount >= 100 && amount <= 500000; // 100 XOF to 500,000 XOF
  }, []);

  const isValidPin = useCallback((pin: string): boolean => {
    return /^\d{4}$/.test(pin); // 4-digit PIN
  }, []);

  const isValidPhone = useCallback((phone: string): boolean => {
    const cleanPhone = phone.replace(/[\s-()]/g, '');
    return /^(\+227|227)?[0-9]{8}$/.test(cleanPhone);
  }, []);

  // Mock payment API simulation
  const simulatePaymentAPI = useCallback(async (paymentData: {
    provider: PaymentProvider;
    amount: number;
    phone: string;
    pin: string;
  }): Promise<{ success: boolean; transactionId?: string; error?: string }> => {
    // Simulate network delay (Niger 2G conditions)
    await new Promise(resolve => setTimeout(resolve, 3000 + Math.random() * 2000));
    
    // Simulate different scenarios
    const scenarios = [
      { success: true, probability: 0.7 }, // 70% success rate
      { success: false, error: 'insufficient_funds', probability: 0.15 },
      { success: false, error: 'invalid_pin', probability: 0.10 },
      { success: false, error: 'network_error', probability: 0.05 }
    ];
    
    const random = Math.random();
    let cumulativeProbability = 0;
    
    for (const scenario of scenarios) {
      cumulativeProbability += scenario.probability;
      if (random <= cumulativeProbability) {
        if (scenario.success) {
          return {
            success: true,
            transactionId: `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`
          };
        } else {
          return {
            success: false,
            error: scenario.error
          };
        }
      }
    }
    
    // Fallback
    return { success: false, error: 'unknown_error' };
  }, []);

  // Actions
  const selectProvider = useCallback((provider: PaymentProvider) => {
    setState(prev => ({
      ...prev,
      provider,
      step: 'amount_confirmation',
      error: null
    }));
  }, []);

  const confirmAmount = useCallback((amount: number, phone: string) => {
    if (!isValidAmount(amount)) {
      setState(prev => ({
        ...prev,
        error: 'Invalid amount'
      }));
      return;
    }

    if (!isValidPhone(phone)) {
      setState(prev => ({
        ...prev,
        error: 'Invalid phone number'
      }));
      return;
    }

    setState(prev => ({
      ...prev,
      amount,
      phoneNumber: phone,
      step: 'pin_entry',
      error: null
    }));
  }, [isValidAmount, isValidPhone]);

  const enterPin = useCallback((pin: string) => {
    if (!isValidPin(pin)) {
      setState(prev => ({
        ...prev,
        error: 'PIN must be 4 digits'
      }));
      return;
    }

    setState(prev => ({
      ...prev,
      pin,
      error: null
    }));
  }, [isValidPin]);

  const processPayment = useCallback(async () => {
    if (!state.provider || !state.amount || !state.phoneNumber || !state.pin) {
      setState(prev => ({
        ...prev,
        error: 'Missing payment information'
      }));
      return;
    }

    setState(prev => ({
      ...prev,
      step: 'processing',
      status: 'processing',
      error: null,
      remainingTime: 300
    }));

    try {
      const result = await simulatePaymentAPI({
        provider: state.provider,
        amount: state.amount,
        phone: state.phoneNumber,
        pin: state.pin
      });

      if (result.success) {
        setState(prev => ({
          ...prev,
          step: 'confirmation',
          status: 'success',
          transactionId: result.transactionId || null
        }));
      } else {
        let status: PaymentStatus = 'failed';
        
        switch (result.error) {
          case 'insufficient_funds':
            status = 'insufficient_funds';
            break;
          case 'invalid_pin':
          case 'network_error':
          case 'unknown_error':
          default:
            status = 'failed';
            break;
        }

        setState(prev => ({
          ...prev,
          status,
          error: result.error || 'Payment failed'
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        status: 'failed',
        error: 'Network error occurred'
      }));
    }
  }, [state.provider, state.amount, state.phoneNumber, state.pin, simulatePaymentAPI]);

  const retryPayment = useCallback(() => {
    setState(prev => ({
      ...prev,
      step: 'pin_entry',
      status: 'idle',
      error: null,
      pin: '' // Clear PIN for security
    }));
  }, []);

  const resetFlow = useCallback(() => {
    setState(initialState);
  }, []);

  const goBack = useCallback(() => {
    setState(prev => {
      switch (prev.step) {
        case 'amount_confirmation':
          return { ...prev, step: 'provider_selection', error: null };
        case 'pin_entry':
          return { ...prev, step: 'amount_confirmation', error: null };
        case 'processing':
          return { ...prev, step: 'pin_entry', status: 'idle', error: null };
        case 'confirmation':
          return initialState; // Reset completely
        default:
          return prev;
      }
    });
  }, []);

  return {
    state,
    actions: {
      selectProvider,
      confirmAmount,
      enterPin,
      processPayment,
      retryPayment,
      resetFlow,
      goBack
    },
    validation: {
      isValidAmount,
      isValidPin,
      isValidPhone
    }
  };
};