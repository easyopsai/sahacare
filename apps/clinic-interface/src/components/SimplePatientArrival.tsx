/**
 * Simple Patient Arrival Status Component - Demo Version
 * 
 * Simplified version that demonstrates Story 3.2 requirements without external dependencies.
 */

import React, { useState, useCallback } from 'react';

interface SimplePatientArrivalProps {
  patientName: string;
  currentLanguage: 'hausa' | 'french';
}

const SimplePatientArrival: React.FC<SimplePatientArrivalProps> = ({
  patientName,
  currentLanguage
}) => {
  const [status, setStatus] = useState<'scheduled' | 'arrived' | 'no_show'>('scheduled');
  const [showUndo, setShowUndo] = useState(false);
  const [undoCountdown, setUndoCountdown] = useState(10);
  const [flashActive, setFlashActive] = useState(false);

  const t = currentLanguage === 'hausa' ? {
    title: 'Yanayin Majiyyaci',
    arrived: 'YA ZO',
    noShow: 'BAI ZO BA',
    undo: 'SOKE',
    undoMessage: 'Kuskure! Danna nan don sokewa',
    countdown: 'sauye a',
    statusScheduled: 'An shirya',
    statusArrived: 'Ya zo',
    statusNoShow: 'Bai zo ba',
    currentStatus: 'Yanayin yanzu'
  } : {
    title: 'Statut du Patient',
    arrived: 'ARRIVÉ',
    noShow: 'ABSENT',
    undo: 'ANNULER',
    undoMessage: 'Oops! Cliquez ici pour annuler',
    countdown: 'annule dans',
    statusScheduled: 'Programmé',
    statusArrived: 'Arrivé',
    statusNoShow: 'Absent',
    currentStatus: 'Statut actuel'
  };

  const triggerFlash = useCallback((color: string) => {
    setFlashActive(true);
    document.body.style.backgroundColor = color;
    setTimeout(() => {
      document.body.style.backgroundColor = '';
      setFlashActive(false);
    }, 200);
  }, []);

  const handleArrived = useCallback(() => {
    setStatus('arrived');
    triggerFlash('#10B981'); // Green flash
    
    // Mock SMS notification
    console.log(`SMS sent to ${patientName}: Arrival confirmed`);
  }, [patientName, triggerFlash]);

  const handleNoShow = useCallback(() => {
    setStatus('no_show');
    triggerFlash('#DC2626'); // Red flash
    setShowUndo(true);
    
    // Start countdown
    const timer = setInterval(() => {
      setUndoCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setShowUndo(false);
          setUndoCountdown(10);
          return 10;
        }
        return prev - 1;
      });
    }, 1000);
    
    // Auto-hide after 10 seconds
    setTimeout(() => {
      setShowUndo(false);
      setUndoCountdown(10);
    }, 10000);
    
    // Mock SMS notification
    console.log(`SMS sent to ${patientName}: No-show follow-up`);
  }, [patientName, triggerFlash]);

  const handleUndo = useCallback(() => {
    setStatus('scheduled');
    setShowUndo(false);
    setUndoCountdown(10);
    console.log(`Status reverted for ${patientName}`);
  }, [patientName]);

  const getStatusText = () => {
    switch (status) {
      case 'arrived': return t.statusArrived;
      case 'no_show': return t.statusNoShow;
      default: return t.statusScheduled;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'arrived': return 'text-green-700 bg-green-50';
      case 'no_show': return 'text-red-700 bg-red-50';
      default: return 'text-blue-700 bg-blue-50';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {t.title}
        </h3>
        <p className="text-sm text-gray-600">
          {patientName}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* ARRIVED Button */}
        <button
          onClick={handleArrived}
          disabled={status === 'arrived'}
          className={`min-w-[120px] min-h-[80px] px-6 py-4 text-white font-bold text-lg border-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-4 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
            flashActive && status === 'arrived'
              ? 'bg-green-700 border-green-800 shadow-lg scale-105'
              : 'bg-green-600 border-green-700 hover:bg-green-700 focus:ring-green-300'
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <span className="text-2xl">✅</span>
            <span>{t.arrived}</span>
          </div>
        </button>

        {/* NO-SHOW Button */}
        <button
          onClick={handleNoShow}
          disabled={status === 'no_show'}
          className={`min-w-[120px] min-h-[80px] px-6 py-4 text-white font-bold text-lg border-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-4 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
            flashActive && status === 'no_show'
              ? 'bg-red-700 border-red-800 shadow-lg scale-105'
              : 'bg-red-600 border-red-700 hover:bg-red-700 focus:ring-red-300'
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <span className="text-2xl">❌</span>
            <span>{t.noShow}</span>
          </div>
        </button>
      </div>

      {/* Undo Functionality */}
      {showUndo && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-orange-600 text-lg">⚠️</span>
              <span className="text-orange-800 font-medium">
                {t.undoMessage}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-orange-700">
                {t.countdown} {undoCountdown}s
              </span>
              <button
                onClick={handleUndo}
                className="bg-orange-600 text-white px-4 py-2 rounded font-medium hover:bg-orange-700 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-300"
              >
                {t.undo}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Current Status Display */}
      <div className={`p-3 rounded border ${getStatusColor()}`}>
        <div className="text-sm mb-1">
          {t.currentStatus}:
        </div>
        <div className="text-base font-medium">
          {getStatusText()}
        </div>
      </div>
    </div>
  );
};

export default SimplePatientArrival;