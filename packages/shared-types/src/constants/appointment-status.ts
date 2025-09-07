/**
 * Appointment status constants for SahaCare Niger Healthcare Platform.
 * 
 * Defines appointment lifecycle status constants with bilingual text
 * support for healthcare workflow management and patient communications
 * in both Hausa and French languages.
 * 
 * @fileoverview Appointment status constants with bilingual support
 * @version 1.0.0
 * @since 2025-08-25
 * @compliance Niger healthcare appointment tracking standards
 */

import { AppointmentStatus } from '../types/appointment.types';

/**
 * Appointment status display configuration with multilingual support.
 * 
 * Provides human-readable status text in both Hausa and French for
 * patient communications and healthcare staff interfaces.
 */
export interface AppointmentStatusConfig {
  /** Internal status identifier */
  status: AppointmentStatus;
  
  /** Display text in Hausa */
  labelHausa: string;
  
  /** Display text in French */
  labelFrench: string;
  
  /** Status description in Hausa */
  descriptionHausa: string;
  
  /** Status description in French */
  descriptionFrench: string;
  
  /** SMS message template in Hausa */
  smsTemplateHausa: string;
  
  /** SMS message template in French */
  smsTemplateFrench: string;
  
  /** Whether status allows rescheduling */
  allowsRescheduling: boolean;
  
  /** Whether status allows cancellation */
  allowsCancellation: boolean;
  
  /** Display color for UI interfaces */
  displayColor: string;
  
  /** Status priority for sorting */
  priority: number;
}

/**
 * Comprehensive appointment status configuration mapping.
 * 
 * Complete configuration for all appointment statuses with bilingual
 * text, SMS templates, and workflow control flags.
 */
export const APPOINTMENT_STATUS_CONFIG: Record<AppointmentStatus, AppointmentStatusConfig> = {
  [AppointmentStatus.PENDING]: {
    status: AppointmentStatus.PENDING,
    labelHausa: 'Ana jira',
    labelFrench: 'En attente',
    descriptionHausa: 'Ranakun magani yana jiran tabbatarwa',
    descriptionFrench: 'Rendez-vous en attente de confirmation',
    smsTemplateHausa: 'Ranakun magan ku yana jiran tabbatarwa',
    smsTemplateFrench: 'Votre rendez-vous est en attente de confirmation',
    allowsRescheduling: true,
    allowsCancellation: true,
    displayColor: '#8B5CF6', // Purple
    priority: 0
  },
  
  [AppointmentStatus.CONFIRMED]: {
    status: AppointmentStatus.CONFIRMED,
    labelHausa: 'An tabbatar',
    labelFrench: 'Confirmé',
    descriptionHausa: 'An tabbatar da ranakun magani',
    descriptionFrench: 'Rendez-vous confirmé',
    smsTemplateHausa: 'An tabbatar da ranakun magan ku a {{clinicName}} ranar {{date}} da karfe {{time}}',
    smsTemplateFrench: 'Votre rendez-vous est confirmé à {{clinicName}} le {{date}} à {{time}}',
    allowsRescheduling: true,
    allowsCancellation: true,
    displayColor: '#2563EB', // Blue
    priority: 1
  },
  
  [AppointmentStatus.ARRIVED]: {
    status: AppointmentStatus.ARRIVED,
    labelHausa: 'Ya iso',
    labelFrench: 'Arrivé',
    descriptionHausa: 'Majiyyaci ya iso kuma yana jiran magani',
    descriptionFrench: 'Patient arrivé et en attente',
    smsTemplateHausa: 'An shiryada ku don magani. Ku jira.',
    smsTemplateFrench: 'Vous êtes enregistré. Veuillez patienter.',
    allowsRescheduling: false,
    allowsCancellation: true,
    displayColor: '#F59E0B', // Amber
    priority: 2
  },
  
  [AppointmentStatus.IN_PROGRESS]: {
    status: AppointmentStatus.IN_PROGRESS,
    labelHausa: 'Ana yi',
    labelFrench: 'En cours',
    descriptionHausa: 'Ana yin magani a yanzu',
    descriptionFrench: 'Consultation en cours',
    smsTemplateHausa: 'Ana yin magan ku a yanzu',
    smsTemplateFrench: 'Votre consultation est en cours',
    allowsRescheduling: false,
    allowsCancellation: false,
    displayColor: '#10B981', // Emerald
    priority: 3
  },
  
  [AppointmentStatus.COMPLETED]: {
    status: AppointmentStatus.COMPLETED,
    labelHausa: 'An kammala',
    labelFrench: 'Terminé',
    descriptionHausa: 'An kammala magani da kyau',
    descriptionFrench: 'Consultation terminée avec succès',
    smsTemplateHausa: 'An kammala magan ku da kyau. Mun gode da zuwan ku.',
    smsTemplateFrench: 'Votre consultation est terminée. Merci de votre visite.',
    allowsRescheduling: false,
    allowsCancellation: false,
    displayColor: '#059669', // Green
    priority: 4
  },
  
  [AppointmentStatus.CANCELLED]: {
    status: AppointmentStatus.CANCELLED,
    labelHausa: 'An soke',
    labelFrench: 'Annulé',
    descriptionHausa: 'An soke ranakun magani',
    descriptionFrench: 'Rendez-vous annulé',
    smsTemplateHausa: 'An soke ranakun magan ku a {{clinicName}}',
    smsTemplateFrench: 'Votre rendez-vous à {{clinicName}} a été annulé',
    allowsRescheduling: true,
    allowsCancellation: false,
    displayColor: '#DC2626', // Red
    priority: 5
  },
  
  [AppointmentStatus.NO_SHOW]: {
    status: AppointmentStatus.NO_SHOW,
    labelHausa: 'Bai zo ba',
    labelFrench: 'Absent',
    descriptionHausa: 'Majiyyaci bai zo ranakun magani ba',
    descriptionFrench: 'Patient absent au rendez-vous',
    smsTemplateHausa: 'Ba ku zo ranakun magan ku ba a {{clinicName}}',
    smsTemplateFrench: 'Vous avez manqué votre rendez-vous à {{clinicName}}',
    allowsRescheduling: true,
    allowsCancellation: false,
    displayColor: '#7C2D12', // Orange-dark
    priority: 6
  },
  
  [AppointmentStatus.RESCHEDULED]: {
    status: AppointmentStatus.RESCHEDULED,
    labelHausa: 'An sake shirya',
    labelFrench: 'Reprogrammé',
    descriptionHausa: 'An sake shirya ranakun magani zuwa wani lokaci',
    descriptionFrench: 'Rendez-vous reprogrammé à une autre date',
    smsTemplateHausa: 'An sake shirya ranakun magan ku zuwa {{newDate}} da karfe {{newTime}}',
    smsTemplateFrench: 'Votre rendez-vous a été reprogrammé au {{newDate}} à {{newTime}}',
    allowsRescheduling: true,
    allowsCancellation: true,
    displayColor: '#7C3AED', // Violet
    priority: 7
  }
};

/**
 * Get appointment status configuration by status value.
 * 
 * @param status - The appointment status to get configuration for
 * @returns The configuration object for the specified status
 */
export function getAppointmentStatusConfig(status: AppointmentStatus): AppointmentStatusConfig {
  return APPOINTMENT_STATUS_CONFIG[status];
}

/**
 * Get localized appointment status label.
 * 
 * @param status - The appointment status
 * @param language - The language for localization
 * @returns Localized status label
 */
export function getAppointmentStatusLabel(
  status: AppointmentStatus,
  language: 'hausa' | 'french'
): string {
  const config = APPOINTMENT_STATUS_CONFIG[status];
  return language === 'hausa' ? config.labelHausa : config.labelFrench;
}

/**
 * Get localized appointment status description.
 * 
 * @param status - The appointment status
 * @param language - The language for localization
 * @returns Localized status description
 */
export function getAppointmentStatusDescription(
  status: AppointmentStatus,
  language: 'hausa' | 'french'
): string {
  const config = APPOINTMENT_STATUS_CONFIG[status];
  return language === 'hausa' ? config.descriptionHausa : config.descriptionFrench;
}

/**
 * Get SMS template for appointment status notification.
 * 
 * @param status - The appointment status
 * @param language - The language for localization
 * @returns SMS template string with placeholder variables
 */
export function getAppointmentStatusSMSTemplate(
  status: AppointmentStatus,
  language: 'hausa' | 'french'
): string {
  const config = APPOINTMENT_STATUS_CONFIG[status];
  return language === 'hausa' ? config.smsTemplateHausa : config.smsTemplateFrench;
}

/**
 * Check if appointment status allows rescheduling.
 * 
 * @param status - The appointment status to check
 * @returns True if status allows rescheduling
 */
export function canRescheduleAppointment(status: AppointmentStatus): boolean {
  return APPOINTMENT_STATUS_CONFIG[status].allowsRescheduling;
}

/**
 * Check if appointment status allows cancellation.
 * 
 * @param status - The appointment status to check
 * @returns True if status allows cancellation
 */
export function canCancelAppointment(status: AppointmentStatus): boolean {
  return APPOINTMENT_STATUS_CONFIG[status].allowsCancellation;
}

/**
 * Get all appointment statuses sorted by priority.
 * 
 * @returns Array of appointment statuses in priority order
 */
export function getAppointmentStatusesByPriority(): AppointmentStatus[] {
  return Object.values(APPOINTMENT_STATUS_CONFIG)
    .sort((a, b) => a.priority - b.priority)
    .map(config => config.status);
}

/**
 * Get appointment statuses that allow specific actions.
 * 
 * @param action - The action to filter by ('reschedule' | 'cancel')
 * @returns Array of statuses that allow the specified action
 */
export function getAppointmentStatusesByAction(
  action: 'reschedule' | 'cancel'
): AppointmentStatus[] {
  return Object.values(APPOINTMENT_STATUS_CONFIG)
    .filter(config => 
      action === 'reschedule' ? config.allowsRescheduling : config.allowsCancellation
    )
    .map(config => config.status);
}