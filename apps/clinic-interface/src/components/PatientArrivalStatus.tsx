/**
 * Patient Arrival Status Management Component for SahaCare Niger Healthcare Platform.
 * 
 * Provides large ARRIVED and NO-SHOW buttons with immediate visual confirmation,
 * supporting bilingual interface (Hausa/French) and healthcare compliance.
 * Implements Story 3.2 requirements with tactile certainty and audit logging.
 * 
 * @fileoverview Patient arrival status buttons with visual feedback
 * @version 1.0.0
 * @since 2025-09-07
 * @compliance Niger healthcare audit requirements
 * @security Staff identification logging for all status changes
 */

import React, { useState, useCallback, useEffect } from 'react';
import { AppointmentStatus } from '@sahacare/shared-types';

interface PatientArrivalStatusProps {
  /** Appointment ID for status updates */
  appointmentId: string;
  
  /** Current appointment status */
  currentStatus: AppointmentStatus;
  
  /** Patient name for confirmation display */
  patientName: string;
  
  /** Current interface language */
  currentLanguage: 'hausa' | 'french';
  
  /** Staff member identifier for audit logging */
  staffId: string;
  
  /** Callback for status update with audit information */
  onStatusUpdate: (
    appointmentId: string, 
    newStatus: AppointmentStatus,
    staffId: string,
    timestamp: Date,
    previousStatus: AppointmentStatus
  ) => Promise<void>;
  
  /** Callback for SMS trigger */
  onSMSTrigger: (
    appointmentId: string,
    messageType: 'arrival_confirmation' | 'no_show_followup',
    language: 'hausa' | 'french'
  ) => Promise<void>;
  
  /** Whether component is in loading state */
  loading?: boolean;
  
  /** Whether patient status updates are disabled */
  disabled?: boolean;
}

/**
 * Visual feedback state for button interactions.
 */
interface VisualFeedback {
  type: 'arrived' | 'no_show' | null;
  active: boolean;
  undoCountdown?: number;
}

/**
 * Bilingual translations for patient arrival interface.
 */
const translations = {
  hausa: {
    arrivedButton: 'YA ZO',
    noShowButton: 'BAI ZO BA',
    confirmArrived: 'An tabbatar: Ya zo',
    confirmNoShow: 'An tabbatar: Bai zo ba',
    undoMessage: 'Kuskure! Danna nan don sokewa',
    undoCountdown: 'sauye a',
    screenFlashArrived: 'An shiryada majiyyaci',
    screenFlashNoShow: 'An yi rajista: Bai zo ba',
    statusUpdated: 'An sabunta yanayin majiyyaci',
    error: 'Kuskure yayin sabuntawa',
    arrivedSuccess: 'An tabbatar cewa {{patientName}} ya zo',
    noShowSuccess: 'An tabbatar cewa {{patientName}} bai zo ba',
    undoSuccess: 'An soke kuskuren da aka yi'
  },
  french: {
    arrivedButton: 'ARRIVÉ',
    noShowButton: 'ABSENT',
    confirmArrived: 'Confirmé: Arrivé',
    confirmNoShow: 'Confirmé: Absent',
    undoMessage: 'Oops! Cliquez ici pour annuler',
    undoCountdown: 'annule dans',
    screenFlashArrived: 'Patient enregistré comme arrivé',
    screenFlashNoShow: 'Patient marqué comme absent',
    statusUpdated: 'Statut patient mis à jour',
    error: 'Erreur lors de la mise à jour',
    arrivedSuccess: 'Confirmé que {{patientName}} est arrivé',
    noShowSuccess: 'Confirmé que {{patientName}} était absent',
    undoSuccess: 'Action précédente annulée avec succès'
  }
};

const PatientArrivalStatus: React.FC<PatientArrivalStatusProps> = ({
  appointmentId,
  currentStatus,
  patientName,
  currentLanguage,
  staffId,
  onStatusUpdate,
  onSMSTrigger,
  loading = false,
  disabled = false
}) => {
  const [visualFeedback, setVisualFeedback] = useState<VisualFeedback>({ type: null, active: false });
  const [undoTimer, setUndoTimer] = useState<NodeJS.Timeout | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusBeforeUndo, setStatusBeforeUndo] = useState<AppointmentStatus | null>(null);

  const t = translations[currentLanguage];

  /**
   * Clear any active undo timer and visual feedback.
   */
  const clearTimers = useCallback(() => {
    if (undoTimer) {
      clearTimeout(undoTimer);
      setUndoTimer(null);
    }
    setVisualFeedback({ type: null, active: false });
    setStatusBeforeUndo(null);
  }, [undoTimer]);

  /**
   * Handle screen flash visual feedback effect.
   */
  const triggerScreenFlash = useCallback((type: 'arrived' | 'no_show') => {
    const flashColor = type === 'arrived' ? '#10B981' : '#DC2626'; // Green or Red
    
    // Create full-screen flash overlay
    const flashOverlay = document.createElement('div');
    flashOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background-color: ${flashColor};
      opacity: 0.3;
      z-index: 9999;
      pointer-events: none;
      transition: opacity 0.3s ease-out;
    `;
    
    document.body.appendChild(flashOverlay);
    
    // Fade out flash
    setTimeout(() => {
      flashOverlay.style.opacity = '0';
      setTimeout(() => {
        document.body.removeChild(flashOverlay);
      }, 300);
    }, 100);
  }, []);

  /**
   * Handle patient arrival confirmation.
   */
  const handleArrivalConfirmation = useCallback(async () => {
    if (isProcessing || disabled || currentStatus === AppointmentStatus.CHECKED_IN) return;
    
    setIsProcessing(true);
    
    try {
      // Immediate visual feedback
      setVisualFeedback({ type: 'arrived', active: true });
      triggerScreenFlash('arrived');
      
      // Update status with audit information
      await onStatusUpdate(
        appointmentId,
        AppointmentStatus.CHECKED_IN,
        staffId,
        new Date(),
        currentStatus
      );
      
      // Trigger SMS confirmation
      await onSMSTrigger(appointmentId, 'arrival_confirmation', currentLanguage);
      
      // Success confirmation
      setVisualFeedback({ 
        type: 'arrived', 
        active: false 
      });
      
    } catch (error) {
      console.error('Error updating arrival status:', error);
      setVisualFeedback({ type: null, active: false });
      // TODO: Show error notification to user
    } finally {
      setIsProcessing(false);
    }
  }, [
    appointmentId, 
    currentStatus, 
    staffId, 
    currentLanguage, 
    onStatusUpdate, 
    onSMSTrigger, 
    triggerScreenFlash, 
    isProcessing, 
    disabled
  ]);

  /**
   * Handle no-show status with undo functionality.
   */
  const handleNoShowStatus = useCallback(async () => {
    if (isProcessing || disabled || currentStatus === AppointmentStatus.NO_SHOW) return;
    
    setIsProcessing(true);
    
    try {
      // Store current status for potential undo
      setStatusBeforeUndo(currentStatus);
      
      // Immediate visual feedback
      setVisualFeedback({ type: 'no_show', active: true, undoCountdown: 10 });
      triggerScreenFlash('no_show');
      
      // Update status with audit information
      await onStatusUpdate(
        appointmentId,
        AppointmentStatus.NO_SHOW,
        staffId,
        new Date(),
        currentStatus
      );
      
      // Trigger SMS follow-up
      await onSMSTrigger(appointmentId, 'no_show_followup', currentLanguage);
      
      // Start 10-second undo countdown
      const countdown = setInterval(() => {
        setVisualFeedback(prev => {
          if (prev.undoCountdown && prev.undoCountdown > 1) {
            return { ...prev, undoCountdown: prev.undoCountdown - 1 };
          } else {
            clearInterval(countdown);
            return { type: null, active: false };
          }
        });
      }, 1000);
      
      // Clear undo option after 10 seconds
      const clearTimer = setTimeout(() => {
        clearTimers();
      }, 10000);
      
      setUndoTimer(clearTimer);
      
    } catch (error) {
      console.error('Error updating no-show status:', error);
      setVisualFeedback({ type: null, active: false });
      setStatusBeforeUndo(null);
      // TODO: Show error notification to user
    } finally {
      setIsProcessing(false);
    }
  }, [
    appointmentId, 
    currentStatus, 
    staffId, 
    currentLanguage, 
    onStatusUpdate, 
    onSMSTrigger, 
    triggerScreenFlash, 
    isProcessing, 
    disabled,
    clearTimers
  ]);

  /**
   * Handle undo action for no-show status.
   */
  const handleUndoAction = useCallback(async () => {
    if (!statusBeforeUndo || isProcessing) return;
    
    setIsProcessing(true);
    
    try {
      // Revert to previous status
      await onStatusUpdate(
        appointmentId,
        statusBeforeUndo,
        staffId,
        new Date(),
        AppointmentStatus.NO_SHOW
      );
      
      clearTimers();
      
    } catch (error) {
      console.error('Error during undo action:', error);
      // TODO: Show error notification to user
    } finally {
      setIsProcessing(false);
    }
  }, [statusBeforeUndo, appointmentId, staffId, onStatusUpdate, clearTimers, isProcessing]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  /**
   * Get button styles based on status and feedback state.
   */
  const getButtonStyles = (buttonType: 'arrived' | 'no_show') => {
    const isActive = visualFeedback.type === buttonType && visualFeedback.active;
    const baseStyles = `
      min-w-[120px] min-h-[80px] px-6 py-4 
      text-white font-bold text-lg 
      border-2 rounded-lg 
      transition-all duration-200 
      focus:outline-none focus:ring-4 
      active:scale-95
      disabled:opacity-50 disabled:cursor-not-allowed
    `;
    
    if (buttonType === 'arrived') {
      return `${baseStyles} ${
        isActive 
          ? 'bg-green-700 border-green-800 shadow-lg scale-105' 
          : 'bg-green-600 border-green-700 hover:bg-green-700 focus:ring-green-300'
      }`;
    } else {
      return `${baseStyles} ${
        isActive 
          ? 'bg-red-700 border-red-800 shadow-lg scale-105' 
          : 'bg-red-600 border-red-700 hover:bg-red-700 focus:ring-red-300'
      }`;
    }
  };

  const canMarkArrived = currentStatus !== AppointmentStatus.CHECKED_IN && 
                        currentStatus !== AppointmentStatus.IN_PROGRESS &&
                        currentStatus !== AppointmentStatus.COMPLETED;
                        
  const canMarkNoShow = currentStatus !== AppointmentStatus.NO_SHOW &&
                       currentStatus !== AppointmentStatus.COMPLETED;

  return (
    <div className="patient-arrival-status bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {currentLanguage === 'hausa' ? 'Yanayin Majiyyaci' : 'Statut du Patient'}
        </h3>
        <p className="text-sm text-gray-600">
          {patientName}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* ARRIVED Button */}
        <button
          onClick={handleArrivalConfirmation}
          disabled={!canMarkArrived || isProcessing || loading || disabled}
          className={getButtonStyles('arrived')}
          aria-label={`${t.arrivedButton} - ${patientName}`}
        >
          <div className="flex items-center justify-center space-x-2">
            <span className="text-2xl">✅</span>
            <span>{t.arrivedButton}</span>
          </div>
          {visualFeedback.type === 'arrived' && visualFeedback.active && (
            <div className="text-sm mt-1">
              {t.confirmArrived}
            </div>
          )}
        </button>

        {/* NO-SHOW Button */}
        <button
          onClick={handleNoShowStatus}
          disabled={!canMarkNoShow || isProcessing || loading || disabled}
          className={getButtonStyles('no_show')}
          aria-label={`${t.noShowButton} - ${patientName}`}
        >
          <div className="flex items-center justify-center space-x-2">
            <span className="text-2xl">❌</span>
            <span>{t.noShowButton}</span>
          </div>
          {visualFeedback.type === 'no_show' && visualFeedback.active && (
            <div className="text-sm mt-1">
              {t.confirmNoShow}
            </div>
          )}
        </button>
      </div>

      {/* Undo Functionality */}
      {visualFeedback.type === 'no_show' && 
       visualFeedback.active && 
       visualFeedback.undoCountdown && 
       visualFeedback.undoCountdown > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-orange-600 text-lg">⚠️</span>
              <span className="text-orange-800 font-medium">
                {t.undoMessage}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-orange-700">
                {t.undoCountdown} {visualFeedback.undoCountdown}s
              </span>
              <button
                onClick={handleUndoAction}
                disabled={isProcessing}
                className="bg-orange-600 text-white px-4 py-2 rounded font-medium hover:bg-orange-700 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-300"
                aria-label={`${t.undoMessage} - ${patientName}`}
              >
                {currentLanguage === 'hausa' ? 'SOKE' : 'ANNULER'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Current Status Display */}
      <div className="mt-6 p-3 bg-gray-50 rounded border">
        <div className="text-sm text-gray-600 mb-1">
          {currentLanguage === 'hausa' ? 'Yanayin yanzu:' : 'Statut actuel:'}
        </div>
        <div className={`text-base font-medium ${
          currentStatus === AppointmentStatus.CHECKED_IN ? 'text-green-700' :
          currentStatus === AppointmentStatus.NO_SHOW ? 'text-red-700' :
          currentStatus === AppointmentStatus.SCHEDULED ? 'text-blue-700' :
          'text-gray-700'
        }`}>
          {currentStatus === AppointmentStatus.CHECKED_IN ? t.confirmArrived :
           currentStatus === AppointmentStatus.NO_SHOW ? t.confirmNoShow :
           currentStatus === AppointmentStatus.SCHEDULED ? 
             (currentLanguage === 'hausa' ? 'An shirya' : 'Programmé') :
           currentStatus}
        </div>
      </div>

      {/* Accessibility announcements */}
      <div 
        role="status" 
        aria-live="polite" 
        aria-atomic="true" 
        className="sr-only"
      >
        {visualFeedback.type === 'arrived' && visualFeedback.active && 
          t.arrivedSuccess.replace('{{patientName}}', patientName)}
        {visualFeedback.type === 'no_show' && visualFeedback.active && 
          t.noShowSuccess.replace('{{patientName}}', patientName)}
      </div>
    </div>
  );
};

export default PatientArrivalStatus;