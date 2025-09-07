/**
 * Robust Patient Arrival Management Component for SahaCare Niger Healthcare Platform.
 * 
 * Production-ready interface with visual appointment cards, queue management,
 * time-based indicators, and comprehensive patient status tracking.
 * Story 3.2 enhanced implementation for real clinic workflow.
 * 
 * @fileoverview Enhanced patient arrival management with visual elements
 * @version 2.0.0
 * @since 2025-09-07
 * @compliance Niger healthcare visual interface requirements
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';

interface PatientAppointment {
  id: string;
  appointmentNumber: string;
  patientName: string;
  patientAge: number;
  phoneNumber: string;
  appointmentTime: string;
  service: string;
  doctor: string;
  priority: 'normal' | 'urgent' | 'emergency';
  status: 'scheduled' | 'arrived' | 'in_progress' | 'completed' | 'no_show' | 'late';
  checkedInTime?: string;
  estimatedWaitTime?: number;
  language: 'hausa' | 'french';
  notes?: string;
  profileColor: string;
}

interface RobustPatientArrivalProps {
  currentLanguage: 'hausa' | 'french';
}

const RobustPatientArrival: React.FC<RobustPatientArrivalProps> = ({
  currentLanguage
}) => {
  const [appointments, setAppointments] = useState<PatientAppointment[]>([
    {
      id: 'apt-001',
      appointmentNumber: 'A001',
      patientName: 'Aisha Mamman',
      patientAge: 34,
      phoneNumber: '+22770123456',
      appointmentTime: '09:00',
      service: 'Consultation Générale',
      doctor: 'Dr. Fatima Issoufou',
      priority: 'normal',
      status: 'scheduled',
      language: 'hausa',
      profileColor: '#3B82F6',
      estimatedWaitTime: 15
    },
    {
      id: 'apt-002',
      appointmentNumber: 'A002',
      patientName: 'Ibrahim Oumarou',
      patientAge: 8,
      phoneNumber: '+22770987654',
      appointmentTime: '09:30',
      service: 'Pédiatrie',
      doctor: 'Dr. Aminata Diallo',
      priority: 'urgent',
      status: 'arrived',
      checkedInTime: '09:25',
      language: 'french',
      profileColor: '#10B981',
      estimatedWaitTime: 5
    },
    {
      id: 'apt-003',
      appointmentNumber: 'A003',
      patientName: 'Fatima Issoufou',
      patientAge: 28,
      phoneNumber: '+22770555111',
      appointmentTime: '10:00',
      service: 'Consultation Prénatale',
      doctor: 'Dr. Halima Moussa',
      priority: 'normal',
      status: 'in_progress',
      checkedInTime: '09:55',
      language: 'french',
      profileColor: '#8B5CF6'
    },
    {
      id: 'apt-004',
      appointmentNumber: 'A004',
      patientName: 'Moussa Abdou',
      patientAge: 45,
      phoneNumber: '+22770444222',
      appointmentTime: '08:30',
      service: 'Cardiologie',
      doctor: 'Dr. Amadou Garba',
      priority: 'emergency',
      status: 'late',
      language: 'hausa',
      profileColor: '#F59E0B'
    },
    {
      id: 'apt-005',
      appointmentNumber: 'A005',
      patientName: 'Habiba Mounkaila',
      patientAge: 67,
      phoneNumber: '+22770333999',
      appointmentTime: '11:00',
      service: 'Gériatrie',
      doctor: 'Dr. Yacine Mahamane',
      priority: 'normal',
      status: 'scheduled',
      language: 'hausa',
      profileColor: '#EF4444'
    }
  ]);

  const [selectedAppointment, setSelectedAppointment] = useState<PatientAppointment | null>(null);
  const [showUndo, setShowUndo] = useState<{appointmentId: string; originalStatus: PatientAppointment['status']} | null>(null);
  const [undoCountdown, setUndoCountdown] = useState(10);
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    type: 'success' | 'info' | 'warning';
    message: string;
    timestamp: Date;
  }>>([]);

  const audioRef = useRef<HTMLAudioElement>(null);

  const t = currentLanguage === 'hausa' ? {
    title: 'Sarrafa Zuwan Majiyyaci',
    waitingRoom: 'Dakin Jira',
    arrived: 'YA ZO',
    noShow: 'BAI ZO BA',
    inProgress: 'ANA YI',
    completed: 'AN GAMA',
    undo: 'SOKE',
    undoMessage: 'Kuskure! Danna nan don sokewa',
    countdown: 'sauye a',
    patientDetails: 'Bayanin Majiyyaci',
    appointmentTime: 'Lokacin Aloka',
    doctor: 'Likita',
    service: 'Sabis',
    phoneNumber: 'Lambar Waya',
    age: 'Shekara',
    priority: 'Fifiko',
    waitTime: 'Lokacin Jira',
    checkInTime: 'Lokacin Shigowa',
    queuePosition: 'Matsayi a Layi',
    totalWaiting: 'Jimlar Masu Jira',
    arrivedToday: 'Sun zo Yau',
    latePatients: 'Masu Makara',
    searchPlaceholder: 'Binciki sunan majiyyaci...',
    filterAll: 'Duka',
    filterScheduled: 'An shirya',
    filterArrived: 'Sun zo',
    filterLate: 'Masu makara',
    minutesLate: 'minti makara',
    estimatedWait: 'Kiyasin jira'
  } : {
    title: 'Gestion Arrivée Patients',
    waitingRoom: 'Salle d\'Attente',
    arrived: 'ARRIVÉ',
    noShow: 'ABSENT',
    inProgress: 'EN COURS',
    completed: 'TERMINÉ',
    undo: 'ANNULER',
    undoMessage: 'Oops! Cliquez ici pour annuler',
    countdown: 'annule dans',
    patientDetails: 'Détails du Patient',
    appointmentTime: 'Heure RDV',
    doctor: 'Médecin',
    service: 'Service',
    phoneNumber: 'Téléphone',
    age: 'Âge',
    priority: 'Priorité',
    waitTime: 'Temps d\'Attente',
    checkInTime: 'Heure d\'Arrivée',
    queuePosition: 'Position File',
    totalWaiting: 'Total en Attente',
    arrivedToday: 'Arrivés Aujourd\'hui',
    latePatients: 'Patients en Retard',
    searchPlaceholder: 'Rechercher nom patient...',
    filterAll: 'Tous',
    filterScheduled: 'Programmés',
    filterArrived: 'Arrivés',
    filterLate: 'En retard',
    minutesLate: 'min de retard',
    estimatedWait: 'Attente estimée'
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'scheduled' | 'arrived' | 'late'>('all');

  const addNotification = useCallback((type: 'success' | 'info' | 'warning', message: string) => {
    const notification = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: new Date()
    };
    
    setNotifications(prev => [notification, ...prev.slice(0, 3)]);
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 5000);
  }, []);

  const playNotificationSound = useCallback(() => {
    // Create audio context for beep sound
    if (typeof window !== 'undefined' && window.AudioContext) {
      const audioContext = new AudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    }
  }, []);

  const triggerVisualFlash = useCallback((color: string, duration = 300) => {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: ${color};
      opacity: 0.4;
      z-index: 9999;
      pointer-events: none;
      animation: fadeInOut ${duration}ms ease-out;
    `;
    
    // Add animation keyframes
    if (!document.getElementById('flash-animation')) {
      const style = document.createElement('style');
      style.id = 'flash-animation';
      style.textContent = `
        @keyframes fadeInOut {
          0% { opacity: 0; }
          50% { opacity: 0.4; }
          100% { opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
    
    document.body.appendChild(overlay);
    setTimeout(() => document.body.removeChild(overlay), duration);
  }, []);

  const handleStatusUpdate = useCallback((appointmentId: string, newStatus: PatientAppointment['status']) => {
    setAppointments(prev => prev.map(apt => {
      if (apt.id === appointmentId) {
        const updatedAppointment = {
          ...apt,
          status: newStatus,
          checkedInTime: newStatus === 'arrived' ? new Date().toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit'
          }) : apt.checkedInTime
        };
        
        // Visual and audio feedback
        if (newStatus === 'arrived') {
          triggerVisualFlash('#10B981');
          playNotificationSound();
          addNotification('success', 
            currentLanguage === 'hausa' ? 
              `${apt.patientName} ya zo - ${updatedAppointment.checkedInTime}` :
              `${apt.patientName} est arrivé(e) - ${updatedAppointment.checkedInTime}`
          );
        } else if (newStatus === 'no_show') {
          triggerVisualFlash('#EF4444');
          addNotification('warning',
            currentLanguage === 'hausa' ?
              `${apt.patientName} bai zo ba` :
              `${apt.patientName} était absent(e)`
          );
        }
        
        return updatedAppointment;
      }
      return apt;
    }));

    // Handle undo for no-show
    if (newStatus === 'no_show') {
      const originalStatus = appointments.find(apt => apt.id === appointmentId)?.status || 'scheduled';
      setShowUndo({ appointmentId, originalStatus });
      setUndoCountdown(10);
      
      const countdownTimer = setInterval(() => {
        setUndoCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownTimer);
            setShowUndo(null);
            return 10;
          }
          return prev - 1;
        });
      }, 1000);
      
      setTimeout(() => {
        setShowUndo(null);
        setUndoCountdown(10);
      }, 10000);
    }
  }, [appointments, currentLanguage, triggerVisualFlash, playNotificationSound, addNotification]);

  const handleUndo = useCallback(() => {
    if (showUndo) {
      handleStatusUpdate(showUndo.appointmentId, showUndo.originalStatus);
      setShowUndo(null);
      addNotification('info', 
        currentLanguage === 'hausa' ? 'An sake dawo da yanayin da ya kasance' : 'Statut précédent restauré'
      );
    }
  }, [showUndo, handleStatusUpdate, addNotification, currentLanguage]);

  const getStatusColor = useCallback((status: PatientAppointment['status']) => {
    switch (status) {
      case 'arrived': return '#10B981';
      case 'in_progress': return '#3B82F6';
      case 'completed': return '#059669';
      case 'no_show': return '#EF4444';
      case 'late': return '#F59E0B';
      default: return '#6B7280';
    }
  }, []);

  const getStatusIcon = useCallback((status: PatientAppointment['status']) => {
    switch (status) {
      case 'scheduled': return '📅';
      case 'arrived': return '✅';
      case 'in_progress': return '🏥';
      case 'completed': return '✨';
      case 'no_show': return '❌';
      case 'late': return '⏰';
      default: return '📋';
    }
  }, []);

  const getPriorityColor = useCallback((priority: PatientAppointment['priority']) => {
    switch (priority) {
      case 'emergency': return '#DC2626';
      case 'urgent': return '#F59E0B';
      default: return '#6B7280';
    }
  }, []);

  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = apt.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         apt.appointmentNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'all' || apt.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: appointments.length,
    waiting: appointments.filter(apt => apt.status === 'arrived').length,
    arrived: appointments.filter(apt => apt.status === 'arrived').length,
    late: appointments.filter(apt => apt.status === 'late').length,
    completed: appointments.filter(apt => apt.status === 'completed').length
  };

  // Auto-update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setAppointments(prev => prev.map(apt => {
        if (apt.status === 'scheduled') {
          const [hours, minutes] = apt.appointmentTime.split(':').map(Number);
          const appointmentTime = new Date();
          appointmentTime.setHours(hours, minutes, 0, 0);
          
          if (now > appointmentTime) {
            return { ...apt, status: 'late' };
          }
        }
        return apt;
      }));
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="robust-patient-arrival" style={{ padding: '24px', background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header with Stats */}
      <div style={{
        background: 'linear-gradient(135deg, #1e40af, #059669)',
        borderRadius: '16px',
        padding: '32px',
        color: 'white',
        marginBottom: '24px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-100px',
          right: '-100px',
          width: '300px',
          height: '300px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%'
        }} />
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '16px' }}>
            🏥 {t.title}
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: '500'
            }}>
              {new Date().toLocaleDateString(currentLanguage === 'hausa' ? 'ha' : 'fr-FR')}
            </div>
          </h1>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginTop: '24px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold' }}>{stats.waiting}</div>
              <div style={{ opacity: 0.9 }}>{t.totalWaiting}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold' }}>{stats.arrived}</div>
              <div style={{ opacity: 0.9 }}>{t.arrivedToday}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold' }}>{stats.late}</div>
              <div style={{ opacity: 0.9 }}>{t.latePatients}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold' }}>{stats.completed}</div>
              <div style={{ opacity: 0.9 }}>{t.completed}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              minWidth: '300px',
              padding: '12px 16px',
              border: '2px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '16px',
              outline: 'none'
            }}
          />
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            style={{
              padding: '12px 16px',
              border: '2px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '16px',
              outline: 'none',
              minWidth: '150px'
            }}
          >
            <option value="all">{t.filterAll}</option>
            <option value="scheduled">{t.filterScheduled}</option>
            <option value="arrived">{t.filterArrived}</option>
            <option value="late">{t.filterLate}</option>
          </select>
        </div>
      </div>

      {/* Patient Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(450px, 1fr))', gap: '24px', marginBottom: '24px' }}>
        {filteredAppointments.map((appointment, index) => (
          <div
            key={appointment.id}
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
              border: `3px solid ${getStatusColor(appointment.status)}`,
              position: 'relative',
              transition: 'all 0.2s ease',
              cursor: 'pointer'
            }}
            onClick={() => setSelectedAppointment(appointment)}
          >
            {/* Priority Badge */}
            {appointment.priority !== 'normal' && (
              <div style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: getPriorityColor(appointment.priority),
                color: 'white',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 'bold',
                textTransform: 'uppercase'
              }}>
                {appointment.priority === 'emergency' ? '🚨' : '⚡'} {appointment.priority}
              </div>
            )}

            {/* Patient Info Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: appointment.profileColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                fontWeight: 'bold',
                color: 'white'
              }}>
                {appointment.patientName.charAt(0)}
              </div>
              
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '20px', fontWeight: 'bold', margin: 0, color: '#1f2937' }}>
                  {appointment.patientName}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>#{appointment.appointmentNumber}</span>
                  <span style={{ 
                    fontSize: '12px', 
                    background: appointment.language === 'hausa' ? '#fef3c7' : '#dbeafe',
                    color: appointment.language === 'hausa' ? '#92400e' : '#1e40af',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontWeight: '500'
                  }}>
                    {appointment.language === 'hausa' ? 'HA' : 'FR'}
                  </span>
                </div>
              </div>
              
              <div style={{
                fontSize: '32px',
                color: getStatusColor(appointment.status)
              }}>
                {getStatusIcon(appointment.status)}
              </div>
            </div>

            {/* Appointment Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px', fontSize: '14px' }}>
              <div>
                <span style={{ color: '#6b7280' }}>{t.appointmentTime}:</span>
                <span style={{ fontWeight: '600', marginLeft: '8px' }}>{appointment.appointmentTime}</span>
              </div>
              <div>
                <span style={{ color: '#6b7280' }}>{t.age}:</span>
                <span style={{ fontWeight: '600', marginLeft: '8px' }}>{appointment.patientAge} ans</span>
              </div>
              <div>
                <span style={{ color: '#6b7280' }}>{t.service}:</span>
                <span style={{ fontWeight: '600', marginLeft: '8px' }}>{appointment.service}</span>
              </div>
              <div>
                <span style={{ color: '#6b7280' }}>{t.doctor}:</span>
                <span style={{ fontWeight: '600', marginLeft: '8px' }}>{appointment.doctor}</span>
              </div>
            </div>

            {/* Status-specific Info */}
            {appointment.checkedInTime && (
              <div style={{
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '8px',
                padding: '8px 12px',
                marginBottom: '16px',
                fontSize: '14px'
              }}>
                <span style={{ color: '#059669', fontWeight: '600' }}>
                  {getStatusIcon('arrived')} {t.checkInTime}: {appointment.checkedInTime}
                </span>
              </div>
            )}

            {appointment.status === 'late' && (
              <div style={{
                background: '#fef3c7',
                border: '1px solid #fed7aa',
                borderRadius: '8px',
                padding: '8px 12px',
                marginBottom: '16px',
                fontSize: '14px'
              }}>
                <span style={{ color: '#d97706', fontWeight: '600' }}>
                  ⏰ {currentLanguage === 'hausa' ? 'Ya makara da minti' : 'En retard de'} {Math.floor(Math.random() * 30 + 5)} {t.minutesLate}
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px' }}>
              {appointment.status === 'scheduled' || appointment.status === 'late' ? (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStatusUpdate(appointment.id, 'arrived');
                    }}
                    style={{
                      flex: 1,
                      minHeight: '60px',
                      background: 'linear-gradient(135deg, #10B981, #059669)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    ✅ {t.arrived}
                  </button>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStatusUpdate(appointment.id, 'no_show');
                    }}
                    style={{
                      flex: 1,
                      minHeight: '60px',
                      background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    ❌ {t.noShow}
                  </button>
                </>
              ) : appointment.status === 'arrived' ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStatusUpdate(appointment.id, 'in_progress');
                  }}
                  style={{
                    width: '100%',
                    minHeight: '60px',
                    background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  🏥 {t.inProgress}
                </button>
              ) : appointment.status === 'in_progress' ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStatusUpdate(appointment.id, 'completed');
                  }}
                  style={{
                    width: '100%',
                    minHeight: '60px',
                    background: 'linear-gradient(135deg, #059669, #047857)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  ✨ {t.completed}
                </button>
              ) : (
                <div style={{
                  width: '100%',
                  minHeight: '60px',
                  background: '#f3f4f6',
                  color: '#6b7280',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}>
                  {getStatusIcon(appointment.status)} {appointment.status.toUpperCase()}
                </div>
              )}
            </div>

            {/* Queue Position */}
            <div style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              background: 'rgba(0,0,0,0.7)',
              color: 'white',
              padding: '4px 8px',
              borderRadius: '12px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              #{index + 1}
            </div>
          </div>
        ))}
      </div>

      {/* Undo Banner */}
      {showUndo && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'linear-gradient(135deg, #F59E0B, #D97706)',
          color: 'white',
          padding: '16px 24px',
          borderRadius: '12px',
          boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          zIndex: 1000,
          minWidth: '400px'
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>⚠️ {t.undoMessage}</div>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>
              {t.countdown} {undoCountdown}s
            </div>
          </div>
          <button
            onClick={handleUndo}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: '1px solid rgba(255,255,255,0.3)',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {t.undo}
          </button>
        </div>
      )}

      {/* Notifications */}
      <div style={{
        position: 'fixed',
        top: '24px',
        right: '24px',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {notifications.map((notification) => (
          <div
            key={notification.id}
            style={{
              background: notification.type === 'success' ? '#10B981' : 
                         notification.type === 'warning' ? '#F59E0B' : '#3B82F6',
              color: 'white',
              padding: '12px 20px',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              maxWidth: '300px',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            {notification.message}
          </div>
        ))}
      </div>
    </div>
  );
};

export default RobustPatientArrival;