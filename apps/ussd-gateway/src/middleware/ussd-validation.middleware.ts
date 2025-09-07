/**
 * USSD Validation Middleware for SahaCare Niger Healthcare Platform.
 * 
 * Validates incoming USSD requests against Niger telecom formats,
 * phone number validation, and healthcare compliance requirements.
 */

import { Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';

/**
 * USSD request validation rules for Niger telecom operators.
 */
export const ussdValidationRules = [
  body('sessionId')
    .notEmpty()
    .withMessage('Session ID is required')
    .isLength({ min: 1, max: 100 })
    .withMessage('Session ID must be between 1-100 characters'),
    
  body('phoneNumber')
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^\+227[0-9]{8}$/)
    .withMessage('Phone number must be in Niger format (+227XXXXXXXX)'),
    
  body('input')
    .optional()
    .isLength({ max: 160 })
    .withMessage('USSD input cannot exceed 160 characters'),
    
  body('serviceCode')
    .optional()
    .equals('*99#')
    .withMessage('Service code must be *99# for SahaCare'),
];

/**
 * USSD validation middleware with Niger-specific healthcare requirements.
 * 
 * Validates USSD request format, phone numbers, and session data
 * while ensuring compliance with Niger telecom standards.
 * 
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export function ussdValidationMiddleware(req: Request, res: Response, next: NextFunction): void {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    console.error('[USSD_VALIDATION_ERROR]', {
      errors: errors.array(),
      sessionId: req.body?.sessionId,
      phoneNumber: hashPhoneNumber(req.body?.phoneNumber || ''),
      timestamp: new Date().toISOString()
    });
    
    // Return USSD-formatted error response
    return res.status(400).json({
      response: getErrorMessageInLanguage('validation_error', req.body?.language || 'french'),
      action: 'end',
      errors: errors.array()
    });
  }
  
  // Additional Niger-specific validations
  if (!isValidNigerPhoneNumber(req.body.phoneNumber)) {
    console.error('[NIGER_PHONE_VALIDATION_ERROR]', {
      phoneNumber: hashPhoneNumber(req.body.phoneNumber),
      sessionId: req.body?.sessionId
    });
    
    return res.status(400).json({
      response: getErrorMessageInLanguage('invalid_phone_niger', req.body?.language || 'french'),
      action: 'end'
    });
  }
  
  // Check for potential healthcare compliance issues
  if (req.body.input && containsSensitiveHealthcareInfo(req.body.input)) {
    console.warn('[HEALTHCARE_COMPLIANCE_WARNING]', {
      sessionId: req.body.sessionId,
      hasHealthcareInfo: true,
      timestamp: new Date().toISOString()
    });
    
    // Continue but flag for audit
    req.body._healthcareInfoDetected = true;
  }
  
  next();
}

/**
 * Validates Niger phone number format and operator codes.
 * 
 * @private
 * @param phoneNumber - Phone number to validate
 * @returns True if valid Niger phone number
 */
function isValidNigerPhoneNumber(phoneNumber: string): boolean {
  if (!phoneNumber || !phoneNumber.startsWith('+227')) {
    return false;
  }
  
  const number = phoneNumber.substring(4); // Remove +227
  
  // Niger mobile operators: Airtel (90-97), Orange (9X), Moov (8X)
  const validPrefixes = ['90', '91', '92', '93', '94', '95', '96', '97', '98', '99', '80', '81', '82', '83'];
  const prefix = number.substring(0, 2);
  
  return validPrefixes.includes(prefix) && number.length === 8;
}

/**
 * Checks for sensitive healthcare information in USSD input.
 * 
 * @private
 * @param input - USSD input text
 * @returns True if sensitive healthcare info detected
 */
function containsSensitiveHealthcareInfo(input: string): boolean {
  const sensitivePatterns = [
    /\b(?:HIV|AIDS|VIH|SIDA)\b/i,
    /\b(?:pregnant|grossesse|enceinte)\b/i,
    /\b(?:symptom|symptôme|douleur|pain)\b/i
  ];
  
  return sensitivePatterns.some(pattern => pattern.test(input));
}

/**
 * Gets error message in specified language (Hausa/French).
 * 
 * @private
 * @param errorKey - Error message key
 * @param language - Target language ('hausa' | 'french')
 * @returns Localized error message
 */
function getErrorMessageInLanguage(errorKey: string, language: 'hausa' | 'french'): string {
  const messages = {
    validation_error: {
      hausa: 'Kuskure a cikin bayanan da aka aika. Ka sake gwadawa.',
      french: 'Erreur dans les données envoyées. Veuillez réessayer.'
    },
    invalid_phone_niger: {
      hausa: 'Lambar wayan ba daidai ba. Yi amfani da lambar Niger (+227XXXXXXXX).',
      french: 'Numéro de téléphone invalide. Utilisez un numéro Niger (+227XXXXXXXX).'
    }
  };
  
  return messages[errorKey as keyof typeof messages]?.[language] || 
         messages[errorKey as keyof typeof messages]?.french || 
         'Une erreur s\'est produite. Veuillez réessayer.';
}

/**
 * Hashes phone number for logging (preserving format).
 * 
 * @private
 * @param phoneNumber - Phone number to hash
 * @returns Hashed phone number
 */
function hashPhoneNumber(phoneNumber: string): string {
  if (!phoneNumber || phoneNumber.length < 4) return 'invalid';
  
  const prefix = phoneNumber.substring(0, 4);
  const suffix = phoneNumber.substring(phoneNumber.length - 2);
  
  return `${prefix}****${suffix}`;
}