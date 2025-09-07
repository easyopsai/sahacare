import React, { useState, useEffect } from 'react';

interface PatientArrivalProps {
  appointmentId: string;
  currentStatus: 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'no-show' | 'in-progress' | 'arrived';
  patientName: string;
  appointmentTime: string;
  onStatusUpdate: (appointmentId: string, newStatus: string, previousStatus: string) => Promise<void>;
  currentLanguage: 'hausa' | 'french';
}

interface UndoState {
  isVisible: boolean;
  countdown: number;
  previousStatus: string;
  newStatus: string;
}

const translations = {
  hausa: {
    arrived: 'YA ISO',
    noShow: 'BAI ZO BA',
    undo: 'Soke',
    undoMessage: 'Ka iya soke wannan!',
    patientArrived: 'Majiyyaci ya isa',
    patientNoShow: 'Majiyyaci bai zo ba',
    processing: 'Ana sarrafa...',
    error: 'Matsala ta faru',
    success: 'An yi nasara'
  },
  french: {
    arrived: 'ARRIVÉ',
    noShow: 'ABSENT',
    undo: 'Annuler',
    undoMessage: 'Vous pouvez annuler cela!',
    patientArrived: 'Patient arrivé',
    patientNoShow: 'Patient absent',
    processing: 'Traitement...',
    error: 'Une erreur s\'est produite',
    success: 'Succès'
  }
};

const PatientArrival: React.FC<PatientArrivalProps> = ({
  appointmentId,
  currentStatus,
  patientName,
  appointmentTime,
  onStatusUpdate,
  currentLanguage
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [undoState, setUndoState] = useState<UndoState>({
    isVisible: false,
    countdown: 0,
    previousStatus: '',
    newStatus: ''
  });
  const [flashEffect, setFlashEffect] = useState<'green' | 'red' | null>(null);
  const [buttonScale, setButtonScale] = useState<'arrived' | 'noShow' | null>(null);

  const t = translations[currentLanguage];

  // Countdown timer for UNDO functionality
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (undoState.isVisible && undoState.countdown > 0) {
      timer = setTimeout(() => {
        setUndoState(prev => ({ ...prev, countdown: prev.countdown - 1 }));
      }, 1000);
    } else if (undoState.isVisible && undoState.countdown === 0) {
      setUndoState({ isVisible: false, countdown: 0, previousStatus: '', newStatus: '' });
    }
    
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [undoState.isVisible, undoState.countdown]);

  // Clear flash effect after animation
  useEffect(() => {
    if (flashEffect) {
      const timer = setTimeout(() => setFlashEffect(null), 300);
      return () => clearTimeout(timer);
    }
  }, [flashEffect]);

  // Clear button scale effect after animation
  useEffect(() => {
    if (buttonScale) {
      const timer = setTimeout(() => setButtonScale(null), 200);
      return () => clearTimeout(timer);
    }
  }, [buttonScale]);

  const handleStatusChange = async (newStatus: 'arrived' | 'no_show') => {
    if (isProcessing || currentStatus === newStatus) return;

    try {
      setIsProcessing(true);
      
      // Visual feedback
      const color = newStatus === 'arrived' ? 'green' : 'red';
      const scaleButton = newStatus === 'arrived' ? 'arrived' : 'noShow';
      
      setFlashEffect(color);
      setButtonScale(scaleButton);

      const previousStatus = currentStatus;
      
      // Call the status update function
      await onStatusUpdate(appointmentId, newStatus, previousStatus);

      // Show UNDO functionality for NO-SHOW only
      if (newStatus === 'no_show') {
        setUndoState({
          isVisible: true,
          countdown: 10,
          previousStatus,
          newStatus
        });
      }

    } catch (error) {
      console.error('Status update failed:', error);
      // TODO: Show error toast notification
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUndo = async () => {
    if (!undoState.isVisible || isProcessing) return;

    try {
      setIsProcessing(true);
      await onStatusUpdate(appointmentId, undoState.previousStatus, undoState.newStatus);
      setUndoState({ isVisible: false, countdown: 0, previousStatus: '', newStatus: '' });
    } catch (error) {
      console.error('Undo failed:', error);
      // TODO: Show error toast notification
    } finally {
      setIsProcessing(false);
    }
  };

  const isDisabled = (status: 'arrived' | 'no_show') => {
    return isProcessing || currentStatus === status || currentStatus === 'completed';
  };

  return (
    <div className="patient-arrival-container relative">
      {/* Full-screen flash effect */}
      {flashEffect && (
        <div 
          className={`fixed inset-0 pointer-events-none z-50 ${
            flashEffect === 'green' ? 'bg-green-500' : 'bg-red-500'
          } opacity-20 animate-pulse`}
          style={{ animationDuration: '300ms', animationIterationCount: '1' }}
        />
      )}

      {/* Patient Information */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {patientName}
        </h3>
        <p className="text-sm text-gray-600">
          {appointmentTime}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {currentLanguage === 'hausa' ? 'Matsayi' : 'Statut'}: 
          <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
            currentStatus === 'arrived' ? 'bg-blue-100 text-blue-800' :
            currentStatus === 'no-show' ? 'bg-red-100 text-red-800' :
            currentStatus === 'confirmed' ? 'bg-green-100 text-green-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {currentStatus}
          </span>
        </p>
      </div>

      {/* Large Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* ARRIVED Button */}
        <button
          onClick={() => handleStatusChange('arrived')}
          disabled={isDisabled('arrived')}
          className={`
            patient-arrival-btn patient-arrival-btn--arrived
            relative overflow-hidden
            min-w-[120px] min-h-[80px] 
            bg-green-600 hover:bg-green-700 
            disabled:bg-gray-400 disabled:cursor-not-allowed
            text-white font-bold text-lg
            rounded-lg border-2 border-green-700
            shadow-lg hover:shadow-xl
            transition-all duration-200
            focus:outline-none focus:ring-4 focus:ring-green-300
            active:transform active:scale-95
            ${buttonScale === 'arrived' ? 'animate-pulse transform scale-105' : ''}
            ${isProcessing ? 'opacity-75' : ''}
          `}
          style={{
            minWidth: '120px',
            minHeight: '80px',
            touchAction: 'manipulation'
          }}
          aria-label={`${t.arrived} - ${t.patientArrived}`}
        >
          <div className="flex flex-col items-center justify-center">
            {isProcessing && currentStatus !== 'arrived' ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mb-1"></div>
            ) : (
              <span className="text-2xl mb-1">✓</span>
            )}
            <span className="text-sm font-bold">
              {t.arrived}
            </span>
          </div>
        </button>

        {/* NO-SHOW Button */}
        <button
          onClick={() => handleStatusChange('no_show')}
          disabled={isDisabled('no_show')}
          className={`
            patient-arrival-btn patient-arrival-btn--no-show
            relative overflow-hidden
            min-w-[120px] min-h-[80px] 
            bg-red-600 hover:bg-red-700 
            disabled:bg-gray-400 disabled:cursor-not-allowed
            text-white font-bold text-lg
            rounded-lg border-2 border-red-700
            shadow-lg hover:shadow-xl
            transition-all duration-200
            focus:outline-none focus:ring-4 focus:ring-red-300
            active:transform active:scale-95
            ${buttonScale === 'noShow' ? 'animate-pulse transform scale-105' : ''}
            ${isProcessing ? 'opacity-75' : ''}
          `}
          style={{
            minWidth: '120px',
            minHeight: '80px',
            touchAction: 'manipulation'
          }}
          aria-label={`${t.noShow} - ${t.patientNoShow}`}
        >
          <div className="flex flex-col items-center justify-center">
            {isProcessing && currentStatus !== 'no-show' ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mb-1"></div>
            ) : (
              <span className="text-2xl mb-1">✗</span>
            )}
            <span className="text-sm font-bold">
              {t.noShow}
            </span>
          </div>
        </button>
      </div>

      {/* UNDO Toast Notification */}
      {undoState.isVisible && (
        <div className="undo-toast fixed bottom-4 right-4 bg-red-600 text-white p-4 rounded-lg shadow-lg z-40 min-w-[300px]">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="font-semibold text-sm">{t.undoMessage}</p>
              <p className="text-xs mt-1">
                {currentLanguage === 'hausa' ? `Daƙiƙa ${undoState.countdown}` : `${undoState.countdown} secondes`}
              </p>
            </div>
            <button
              onClick={handleUndo}
              disabled={isProcessing}
              className="ml-4 bg-white text-red-600 px-3 py-1 rounded font-semibold text-sm hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-white disabled:opacity-50"
            >
              {t.undo}
            </button>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-red-700 rounded-full h-1 mt-2">
            <div 
              className="bg-white h-1 rounded-full transition-all duration-1000 ease-linear"
              style={{ width: `${((10 - undoState.countdown) / 10) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Accessibility Screen Reader Information */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {isProcessing && `${t.processing} ${patientName}`}
        {undoState.isVisible && `${t.undoMessage} ${undoState.countdown} ${currentLanguage === 'hausa' ? 'daƙiƙa' : 'secondes'}`}
      </div>
    </div>
  );
};

export default PatientArrival;