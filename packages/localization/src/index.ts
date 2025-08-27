/**
 * Bilingual localization system supporting Hausa and French for Niger healthcare.
 * 
 * Provides medical terminology translation, cultural calendar integration,
 * and Islamic calendar support for appointment scheduling and patient communications
 * with comprehensive USSD and SMS template support.
 * 
 * @module @sahacare/localization
 * @version 1.0.0
 * @since 2025-08-27
 * @cultural Islamic calendar integration, prayer time awareness, Ramadan scheduling
 * @languages Hausa, French with medical terminology accuracy
 */

// USSD translations and utilities
export {
  USSD_TRANSLATIONS,
  translate,
  buildUSSDMenu,
  getTranslationLength,
  type SupportedLanguage,
  type USSDTranslationKey
} from './translations/ussd-translations';

// SMS templates and rendering
export {
  SMS_TEMPLATES,
  renderSMSTemplate,
  getSMSTemplateMetadata,
  validateSMSVariables,
  estimateSMSCost,
  shouldRespectPrayerTimes,
  getPreferredDeliveryWindow,
  type SMSLanguage,
  type SMSTemplateType,
  type SMSTemplate
} from './translations/sms-translations';

// Islamic calendar integration
export {
  IslamicCalendarService,
  nigerIslamicCalendar,
  type PrayerTimes,
  type IslamicCalendarEvent,
  type RamadanSchedule
} from './cultural-calendar/islamic-calendar';

/**
 * Primary localization service instance for SahaCare Niger healthcare platform.
 * 
 * Provides unified access to bilingual translations, cultural calendar integration,
 * and Islamic scheduling considerations for healthcare communications.
 * 
 * @example
 * ```typescript
 * import { localizationService } from '@sahacare/localization';
 * 
 * // Translate USSD menu
 * const welcomeText = localizationService.translateUSSD('welcome', 'hausa');
 * 
 * // Render SMS template
 * const appointmentSMS = localizationService.renderSMS('appointmentConfirmation', 'french', {
 *   date: '29/08/2025',
 *   time: '09:00',
 *   clinic: 'Centre de Santé Niamey',
 *   service: 'Consultation générale',
 *   reference: 'APT-001'
 * });
 * 
 * // Check cultural scheduling
 * const isAppropriate = await localizationService.isTimeAppropriate(new Date());
 * ```
 */
// Import types and functions for internal use
import { nigerIslamicCalendar, type PrayerTimes, type RamadanSchedule } from './cultural-calendar/islamic-calendar';
import { USSD_TRANSLATIONS, translate, buildUSSDMenu, type SupportedLanguage } from './translations/ussd-translations';
import { renderSMSTemplate, validateSMSVariables, estimateSMSCost, shouldRespectPrayerTimes, getPreferredDeliveryWindow, type SMSTemplateType, type SMSLanguage } from './translations/sms-translations';

export class SahaCareLocalizationService {
  private islamicCalendar = nigerIslamicCalendar;

  /**
   * Translates USSD interface text with character optimization.
   * 
   * @param key - Translation key from USSD_TRANSLATIONS
   * @param language - Target language (hausa | french)
   * @param useShortVersion - Use optimized short version if available
   * @returns Translated text optimized for 2G USSD display
   */
  translateUSSD(
    key: keyof typeof USSD_TRANSLATIONS,
    language: SupportedLanguage,
    useShortVersion: boolean = false
  ): string {
    return translate(key, language, useShortVersion);
  }

  /**
   * Renders SMS template with variable substitution.
   * 
   * @param templateKey - SMS template identifier
   * @param language - Target language (hausa | french)
   * @param variables - Variables to substitute in template
   * @returns Rendered SMS message with cultural optimization
   */
  renderSMS(
    templateKey: SMSTemplateType,
    language: SMSLanguage,
    variables: Record<string, string> = {}
  ): string {
    return renderSMSTemplate(templateKey, language, variables);
  }

  /**
   * Builds complete USSD menu with cultural adaptations.
   * 
   * @param menuItems - Array of menu item configurations
   * @param language - Target language
   * @param title - Optional menu title
   * @returns Formatted USSD menu string
   */
  buildUSSDMenu(
    menuItems: Array<{ key: keyof typeof USSD_TRANSLATIONS; option: number }>,
    language: SupportedLanguage,
    title?: keyof typeof USSD_TRANSLATIONS
  ): string {
    return buildUSSDMenu(menuItems, language, title);
  }

  /**
   * Checks if current time is appropriate for healthcare communications.
   * 
   * @param checkTime - Time to validate for cultural appropriateness
   * @returns Promise resolving to appropriateness check with cultural context
   */
  async isTimeAppropriate(checkTime: Date): Promise<{
    isAppropriate: boolean;
    reason?: string;
    nextAppropriateTime?: Date;
    culturalContext?: string;
  }> {
    // Check prayer time conflicts
    const prayerConflict = await this.islamicCalendar.isPrayerTimeConflict(checkTime);
    if (prayerConflict.hasConflict) {
      return {
        isAppropriate: false,
        reason: `Prayer time conflict: ${prayerConflict.prayerName}`,
        ...(prayerConflict.nextAvailableTime && { nextAppropriateTime: prayerConflict.nextAvailableTime }),
        culturalContext: 'Respect Islamic prayer schedule'
      };
    }

    // Check Islamic calendar events
    const events = await this.islamicCalendar.getIslamicEvents(checkTime, checkTime);
    const todaysEvents = events.filter(event => 
      event.date.toDateString() === checkTime.toDateString()
    );

    for (const event of todaysEvents) {
      if (event.healthcareImpact.avoidAppointments) {
        return {
          isAppropriate: false,
          reason: `Islamic holiday: ${event.nameFrench} (${event.nameHausa})`,
          ...(event.healthcareImpact.specialConsiderations && { culturalContext: event.healthcareImpact.specialConsiderations })
        };
      }
    }

    // Check Ramadan considerations
    const ramadanSchedule = await this.islamicCalendar.getRamadanSchedule(checkTime);
    if (ramadanSchedule && ramadanSchedule.isCurrentlyRamadan) {
      return {
        isAppropriate: true,
        culturalContext: 'Ramadan period - consider fasting schedule for optimal patient care'
      };
    }

    return {
      isAppropriate: true,
      culturalContext: 'Time is culturally appropriate for healthcare communications'
    };
  }

  /**
   * Gets prayer times for specific date.
   * 
   * @param date - Date for prayer time calculation
   * @returns Promise resolving to prayer times for Niger
   */
  async getPrayerTimes(date: Date): Promise<PrayerTimes> {
    return this.islamicCalendar.getPrayerTimes(date);
  }

  /**
   * Gets current Ramadan schedule if applicable.
   * 
   * @param date - Date to check for Ramadan period
   * @returns Promise resolving to Ramadan schedule or null
   */
  async getRamadanSchedule(date: Date): Promise<RamadanSchedule | null> {
    return this.islamicCalendar.getRamadanSchedule(date);
  }

  /**
   * Validates SMS template variables and estimates cost.
   * 
   * @param templateKey - SMS template identifier
   * @param language - Target language
   * @param variables - Variables to validate and estimate
   * @returns Validation and cost estimation results
   */
  validateAndEstimateSMS(
    templateKey: SMSTemplateType,
    language: SMSLanguage,
    variables: Record<string, string>
  ): {
    validation: ReturnType<typeof validateSMSVariables>;
    costEstimate: ReturnType<typeof estimateSMSCost>;
    culturalInfo: {
      respectsPrayerTimes: boolean;
      preferredDeliveryWindow: string;
    };
  } {
    return {
      validation: validateSMSVariables(templateKey, variables),
      costEstimate: estimateSMSCost(templateKey, language, variables),
      culturalInfo: {
        respectsPrayerTimes: shouldRespectPrayerTimes(templateKey),
        preferredDeliveryWindow: getPreferredDeliveryWindow(templateKey)
      }
    };
  }

  /**
   * Suggests culturally appropriate appointment time.
   * 
   * @param requestedDate - Requested appointment date
   * @param preferredTime - Preferred appointment time
   * @returns Promise resolving to cultural scheduling recommendation
   */
  async suggestAppointmentTime(requestedDate: Date, preferredTime: string) {
    return this.islamicCalendar.suggestAppointmentTime(requestedDate, preferredTime);
  }
}

/**
 * Default localization service instance for SahaCare Niger healthcare platform.
 * 
 * Pre-configured for Niger cultural context with Islamic calendar integration,
 * prayer time awareness, and bilingual Hausa/French healthcare terminology.
 */
export const localizationService = new SahaCareLocalizationService();

/**
 * Quick access functions for common localization tasks.
 */
export const quickTranslate = {
  /**
   * Quick USSD translation helper.
   */
  ussd: (key: keyof typeof USSD_TRANSLATIONS, language: SupportedLanguage) => 
    translate(key, language),
  
  /**
   * Quick SMS rendering helper.
   */
  sms: (templateKey: SMSTemplateType, language: SMSLanguage, variables: Record<string, string> = {}) => 
    renderSMSTemplate(templateKey, language, variables)
};