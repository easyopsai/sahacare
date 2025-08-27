import React, { useState, useEffect } from 'react';
import type { UserRole } from '@sahacare/shared-types';
import { calculatePrayerTimes, isNearPrayerTime } from '../utils/islamicCalendar';
import { getCulturalEventInfo } from '../utils/nigerHolidays';

interface PatientInfo {
  id: string;
  name: string;
  phoneNumber: string;
  dateOfBirth: string;
  gender: 'male' | 'female';
  address?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  medicalHistory?: string[];
  allergies?: string[];
  isProxy?: boolean;
  proxyRelation?: string;
  preferredLanguage: 'hausa' | 'french';
}

interface AppointmentDetails {
  id: string;
  patientInfo: PatientInfo;
  doctorName: string;
  service: string;
  date: string;
  time: string;
  duration: number;
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  notes?: string;
  symptoms?: string;
  diagnosis?: string;
  treatment?: string;
  medications?: string[];
  followUpDate?: string;
  paymentStatus: 'pending' | 'paid' | 'partial' | 'failed';
  amount?: number;
  transactionId?: string;
}

interface AppointmentDetailsModalProps {
  appointment: AppointmentDetails | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updatedAppointment: AppointmentDetails) => void;
  onReschedule: (appointmentId: string, newDate: string, newTime: string) => void;
  onCancel: (appointmentId: string, reason: string) => void;
  currentLanguage: 'hausa' | 'french';
  userRole: UserRole;
}

const AppointmentDetailsModal: React.FC<AppointmentDetailsModalProps> = ({
  appointment,
  isOpen,
  onClose,
  onUpdate,
  onReschedule,
  onCancel,
  currentLanguage,
  userRole
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'medical' | 'payment' | 'history'>('details');
  const [isEditing, setIsEditing] = useState(false);
  const [editedAppointment, setEditedAppointment] = useState<AppointmentDetails | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showRescheduleDialog, setShowRescheduleDialog] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [prayerWarning, setPrayerWarning] = useState<string | null>(null);

  const t = {
    hausa: {
      appointmentDetails: 'Cikakkun Bayanan Aloka',
      patientInfo: 'Bayanan Majiyyaci',
      medicalInfo: 'Bayanan Likitanci',
      paymentInfo: 'Bayanan Biyan Kuɗi',
      history: 'Tarihi',
      patient: 'Majiyyaci',
      doctor: 'Likita',
      service: 'Sabis',
      date: 'Rana',
      time: 'Lokaci',
      duration: 'Tsawon Lokaci',
      status: 'Matsayi',
      notes: 'Bayanai',
      symptoms: 'Alamun Ciwon',
      diagnosis: 'Gano Cutar',
      treatment: 'Magani',
      medications: 'Magungunan da aka ba',
      followUp: 'Aloka na Bibiya',
      paymentStatus: 'Matsayin Biyan Kuɗi',
      amount: 'Adadin Kuɗi',
      transactionId: 'Lambar Ma\'amala',
      edit: 'Gyara',
      save: 'Ajiye',
      cancel: 'Soke',
      reschedule: 'Sake Shirya',
      rescheduleTitle: 'Sake Shirya Aloka',
      newDate: 'Sabuwar Rana',
      newTime: 'Sabuwar Lokaci',
      confirmReschedule: 'Tabbatar da Sake Shirya',
      markCompleted: 'Yi Alama da Cikakke',
      markNoShow: 'Yi Alama da Rashin Zuwa',
      phoneNumber: 'Lambar Waya',
      address: 'Adireshi',
      emergencyContact: 'Lambar Gaggawa',
      medicalHistory: 'Tarihin Lafiya',
      allergies: 'Abubuwan da ba\'a shan magani',
      preferredLanguage: 'Harshen da ake so',
      proxyInfo: 'Bayanan Wakili',
      cancelAppointment: 'Soke Aloka',
      cancelReason: 'Dalilin Sokewa',
      confirmCancel: 'Tabbatar da Sokewa',
      prayerTimeWarning: 'Gargaɗi: Wannan lokaci yana kusa da lokacin sallar',
      culturalEvent: 'Al\'ada/Biki',
      statusOptions: {
        scheduled: 'An shirya',
        confirmed: 'An tabbatar',
        'in-progress': 'Yana gudana',
        completed: 'An gama',
        cancelled: 'An soke',
        'no-show': 'Bai zo ba'
      },
      paymentStatusOptions: {
        pending: 'Yana jira',
        paid: 'An biya',
        partial: 'An biya wani bangare',
        failed: 'Ya gaza'
      },
      print: 'Buga',
      sendSMS: 'Aika SMS',
      close: 'Rufe'
    },
    french: {
      appointmentDetails: 'Détails du Rendez-vous',
      patientInfo: 'Informations Patient',
      medicalInfo: 'Informations Médicales',
      paymentInfo: 'Informations de Paiement',
      history: 'Historique',
      patient: 'Patient',
      doctor: 'Médecin',
      service: 'Service',
      date: 'Date',
      time: 'Heure',
      duration: 'Durée',
      status: 'Statut',
      notes: 'Notes',
      symptoms: 'Symptômes',
      diagnosis: 'Diagnostic',
      treatment: 'Traitement',
      medications: 'Médicaments prescrits',
      followUp: 'Rendez-vous de suivi',
      paymentStatus: 'Statut de paiement',
      amount: 'Montant',
      transactionId: 'ID de transaction',
      edit: 'Modifier',
      save: 'Enregistrer',
      cancel: 'Annuler',
      reschedule: 'Reprogrammer',
      rescheduleTitle: 'Reprogrammer le rendez-vous',
      newDate: 'Nouvelle date',
      newTime: 'Nouvelle heure',
      confirmReschedule: 'Confirmer la reprogrammation',
      markCompleted: 'Marquer comme terminé',
      markNoShow: 'Marquer absent',
      phoneNumber: 'Numéro de téléphone',
      address: 'Adresse',
      emergencyContact: 'Contact d\'urgence',
      medicalHistory: 'Antécédents médicaux',
      allergies: 'Allergies',
      preferredLanguage: 'Langue préférée',
      proxyInfo: 'Informations représentant',
      cancelAppointment: 'Annuler le rendez-vous',
      cancelReason: 'Raison d\'annulation',
      confirmCancel: 'Confirmer l\'annulation',
      prayerTimeWarning: 'Attention: Cette heure est proche du temps de prière',
      culturalEvent: 'Événement culturel',
      statusOptions: {
        scheduled: 'Programmé',
        confirmed: 'Confirmé',
        'in-progress': 'En cours',
        completed: 'Terminé',
        cancelled: 'Annulé',
        'no-show': 'Absent'
      },
      paymentStatusOptions: {
        pending: 'En attente',
        paid: 'Payé',
        partial: 'Paiement partiel',
        failed: 'Échoué'
      },
      print: 'Imprimer',
      sendSMS: 'Envoyer SMS',
      close: 'Fermer'
    }
  };

  const messages = t[currentLanguage];

  // Check for prayer time conflicts
  useEffect(() => {
    if (appointment && isOpen) {
      const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
      const prayerTimes = calculatePrayerTimes(appointmentDateTime, 'niamey');
      
      if (isNearPrayerTime(appointmentDateTime, prayerTimes, 15)) {
        setPrayerWarning(messages.prayerTimeWarning);
      } else {
        setPrayerWarning(null);
      }
      
      setEditedAppointment(appointment);
    }
  }, [appointment, isOpen, currentLanguage]);

  const handleSave = () => {
    if (editedAppointment) {
      onUpdate(editedAppointment);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    if (appointment && cancelReason.trim()) {
      onCancel(appointment.id, cancelReason);
      setShowCancelDialog(false);
      setCancelReason('');
      onClose();
    }
  };

  const handleReschedule = () => {
    if (appointment && rescheduleDate && rescheduleTime) {
      onReschedule(appointment.id, rescheduleDate, rescheduleTime);
      setShowRescheduleDialog(false);
      setRescheduleDate('');
      setRescheduleTime('');
      onClose();
    }
  };

  const openRescheduleDialog = () => {
    if (appointment) {
      setRescheduleDate(appointment.date);
      setRescheduleTime(appointment.time);
      setShowRescheduleDialog(true);
    }
  };

  const formatCFA = (amount: number): string => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR');
  };

  const getStatusColor = (status: string): string => {
    const statusColors = {
      scheduled: 'bg-blue-100 text-blue-800',
      confirmed: 'bg-green-100 text-green-800',
      'in-progress': 'bg-yellow-100 text-yellow-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
      'no-show': 'bg-red-100 text-red-800'
    };
    return statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentStatusColor = (status: string): string => {
    const statusColors = {
      pending: 'bg-orange-100 text-orange-800',
      paid: 'bg-green-100 text-green-800',
      partial: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800'
    };
    return statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800';
  };

  if (!isOpen || !appointment) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-2">{messages.appointmentDetails}</h2>
              <p className="text-blue-100">
                {appointment.patientInfo.name} - {formatDate(appointment.date)} {appointment.time}
              </p>
            </div>
            
            {/* Status Badge */}
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(appointment.status)}`}>
              {messages.statusOptions[appointment.status]}
            </div>
          </div>
          
          {/* Prayer Time Warning */}
          {prayerWarning && (
            <div className="mt-4 bg-yellow-100 text-yellow-800 px-4 py-2 rounded-lg flex items-center">
              <span className="mr-2">🕌</span>
              <span className="text-sm">{prayerWarning}</span>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {['details', 'medical', 'payment', 'history'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {messages[tab as keyof typeof messages] as string}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              {/* Patient Information */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">{messages.patientInfo}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.patient}</label>
                    <p className="text-gray-900 font-medium">{appointment.patientInfo.name}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.phoneNumber}</label>
                    <p className="text-gray-900">{appointment.patientInfo.phoneNumber}</p>
                  </div>

                  {appointment.patientInfo.isProxy && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">{messages.proxyInfo}</label>
                      <p className="text-blue-600">
                        {currentLanguage === 'hausa' ? 'Wakili:' : 'Représentant:'} {appointment.patientInfo.proxyRelation}
                      </p>
                    </div>
                  )}

                  {appointment.patientInfo.address && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">{messages.address}</label>
                      <p className="text-gray-900">{appointment.patientInfo.address}</p>
                    </div>
                  )}

                  {appointment.patientInfo.emergencyContact && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">{messages.emergencyContact}</label>
                      <p className="text-gray-900">
                        {appointment.patientInfo.emergencyContact.name} - {appointment.patientInfo.emergencyContact.phone}
                        <span className="text-gray-600 ml-2">({appointment.patientInfo.emergencyContact.relationship})</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Appointment Details */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">{messages.appointmentDetails}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.doctor}</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedAppointment?.doctorName || ''}
                        onChange={(e) => setEditedAppointment(prev => prev ? {...prev, doctorName: e.target.value} : null)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      />
                    ) : (
                      <p className="text-gray-900">{appointment.doctorName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.service}</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedAppointment?.service || ''}
                        onChange={(e) => setEditedAppointment(prev => prev ? {...prev, service: e.target.value} : null)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      />
                    ) : (
                      <p className="text-gray-900">{appointment.service}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.date}</label>
                    <p className="text-gray-900">{formatDate(appointment.date)}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.time}</label>
                    <p className="text-gray-900">{appointment.time}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.duration}</label>
                    <p className="text-gray-900">{appointment.duration} min</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.status}</label>
                    {isEditing && userRole === 'doctor' ? (
                      <select
                        value={editedAppointment?.status || ''}
                        onChange={(e) => setEditedAppointment(prev => prev ? {...prev, status: e.target.value as any} : null)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      >
                        {Object.entries(messages.statusOptions).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select>
                    ) : (
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                        {messages.statusOptions[appointment.status]}
                      </span>
                    )}
                  </div>
                </div>

                {/* Notes */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{messages.notes}</label>
                  {isEditing ? (
                    <textarea
                      value={editedAppointment?.notes || ''}
                      onChange={(e) => setEditedAppointment(prev => prev ? {...prev, notes: e.target.value} : null)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 h-24"
                      placeholder={currentLanguage === 'hausa' ? 'Rubuta bayanai...' : 'Ajouter des notes...'}
                    />
                  ) : (
                    <p className="text-gray-900 whitespace-pre-wrap">{appointment.notes || '-'}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Medical Tab */}
          {activeTab === 'medical' && (
            <div className="space-y-6">
              {/* Medical History */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">{messages.medicalHistory}</h3>
                {appointment.patientInfo.medicalHistory && appointment.patientInfo.medicalHistory.length > 0 ? (
                  <ul className="space-y-2">
                    {appointment.patientInfo.medicalHistory.map((item, index) => (
                      <li key={index} className="flex items-center text-gray-700">
                        <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 italic">
                    {currentLanguage === 'hausa' ? 'Babu tarihin lafiya da aka rubuta' : 'Aucun antécédent médical enregistré'}
                  </p>
                )}
              </div>

              {/* Current Visit */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">
                  {currentLanguage === 'hausa' ? 'Ziyarar Yanzu' : 'Visite Actuelle'}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.symptoms}</label>
                    {isEditing && userRole === 'doctor' ? (
                      <textarea
                        value={editedAppointment?.symptoms || ''}
                        onChange={(e) => setEditedAppointment(prev => prev ? {...prev, symptoms: e.target.value} : null)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
                      />
                    ) : (
                      <p className="text-gray-900 whitespace-pre-wrap">{appointment.symptoms || '-'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.diagnosis}</label>
                    {isEditing && userRole === 'doctor' ? (
                      <textarea
                        value={editedAppointment?.diagnosis || ''}
                        onChange={(e) => setEditedAppointment(prev => prev ? {...prev, diagnosis: e.target.value} : null)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
                      />
                    ) : (
                      <p className="text-gray-900 whitespace-pre-wrap">{appointment.diagnosis || '-'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.treatment}</label>
                    {isEditing && userRole === 'doctor' ? (
                      <textarea
                        value={editedAppointment?.treatment || ''}
                        onChange={(e) => setEditedAppointment(prev => prev ? {...prev, treatment: e.target.value} : null)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
                      />
                    ) : (
                      <p className="text-gray-900 whitespace-pre-wrap">{appointment.treatment || '-'}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Allergies */}
              {appointment.patientInfo.allergies && appointment.patientInfo.allergies.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="text-lg font-semibold mb-4 text-red-800 flex items-center">
                    <span className="mr-2">⚠️</span>
                    {messages.allergies}
                  </h3>
                  <ul className="space-y-2">
                    {appointment.patientInfo.allergies.map((allergy, index) => (
                      <li key={index} className="flex items-center text-red-700">
                        <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                        {allergy}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Payment Tab */}
          {activeTab === 'payment' && (
            <div className="space-y-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">{messages.paymentInfo}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.amount}</label>
                    <p className="text-2xl font-bold text-green-600">
                      {appointment.amount ? formatCFA(appointment.amount) : '-'}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{messages.paymentStatus}</label>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getPaymentStatusColor(appointment.paymentStatus)}`}>
                      {messages.paymentStatusOptions[appointment.paymentStatus]}
                    </span>
                  </div>

                  {appointment.transactionId && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">{messages.transactionId}</label>
                      <p className="text-gray-900 font-mono text-sm bg-white px-2 py-1 rounded border">
                        {appointment.transactionId}
                      </p>
                    </div>
                  )}
                </div>

                {appointment.paymentStatus === 'pending' && (
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-yellow-800 text-sm">
                      {currentLanguage === 'hausa' 
                        ? 'Biyan kuɗi bai gama ba. Yi amfani da maɓallin biyan kuɗi don kammala.'
                        : 'Paiement en attente. Utilisez le bouton de paiement pour finaliser.'
                      }
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">{messages.history}</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-gray-200">
                    <span className="text-sm text-gray-600">
                      {currentLanguage === 'hausa' ? 'An ƙirƙira aloka' : 'Rendez-vous créé'}
                    </span>
                    <span className="text-sm font-medium">{formatDate(appointment.date)}</span>
                  </div>
                  
                  {appointment.status !== 'scheduled' && (
                    <div className="flex items-center justify-between py-2 border-b border-gray-200">
                      <span className="text-sm text-gray-600">
                        {currentLanguage === 'hausa' ? 'An tabbatar da aloka' : 'Rendez-vous confirmé'}
                      </span>
                      <span className="text-sm font-medium">{formatDate(appointment.date)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t border-gray-200">
          <div className="flex space-x-3">
            {/* Edit Toggle */}
            {(userRole === 'doctor' || userRole === 'nurse') && (
              <button
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isEditing
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isEditing ? messages.save : messages.edit}
              </button>
            )}

            {/* Reschedule */}
            <button
              onClick={openRescheduleDialog}
              className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 font-medium transition-colors"
            >
              {messages.reschedule}
            </button>

            {/* Cancel Appointment */}
            <button
              onClick={() => setShowCancelDialog(true)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-colors"
            >
              {messages.cancel}
            </button>
          </div>

          <div className="flex space-x-3">
            {/* Print */}
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium transition-colors"
            >
              {messages.print}
            </button>

            {/* Close */}
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 font-medium transition-colors"
            >
              {messages.close}
            </button>
          </div>
        </div>

        {/* Cancel Dialog */}
        {showCancelDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold mb-4">{messages.cancelAppointment}</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {messages.cancelReason}
                </label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 h-24"
                  placeholder={currentLanguage === 'hausa' 
                    ? 'Rubuta dalilin sokewa...'
                    : 'Expliquez la raison de l\'annulation...'
                  }
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleCancel}
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 font-medium"
                >
                  {messages.confirmCancel}
                </button>
                <button
                  onClick={() => setShowCancelDialog(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 font-medium"
                >
                  {messages.close}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reschedule Dialog */}
        {showRescheduleDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold mb-4">{messages.rescheduleTitle}</h3>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {messages.newDate}
                  </label>
                  <input
                    type="date"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {messages.newTime}
                  </label>
                  <select
                    value={rescheduleTime}
                    onChange={(e) => setRescheduleTime(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">{currentLanguage === 'hausa' ? 'Zaɓi lokaci' : 'Sélectionner l\'heure'}</option>
                    <option value="08:00">08:00</option>
                    <option value="08:30">08:30</option>
                    <option value="09:00">09:00</option>
                    <option value="09:30">09:30</option>
                    <option value="10:00">10:00</option>
                    <option value="10:30">10:30</option>
                    <option value="11:00">11:00</option>
                    <option value="11:30">11:30</option>
                    <option value="14:00">14:00</option>
                    <option value="14:30">14:30</option>
                    <option value="15:00">15:00</option>
                    <option value="15:30">15:30</option>
                    <option value="16:00">16:00</option>
                    <option value="16:30">16:30</option>
                    <option value="17:00">17:00</option>
                    <option value="17:30">17:30</option>
                  </select>
                </div>
              </div>
              
              {/* Prayer time warning for new time */}
              {rescheduleDate && rescheduleTime && (() => {
                const newDateTime = new Date(`${rescheduleDate} ${rescheduleTime}`);
                const prayerTimes = calculatePrayerTimes(newDateTime, 'niamey');
                const hasConflict = isNearPrayerTime(newDateTime, prayerTimes, 15);
                
                return hasConflict ? (
                  <div className="mb-4 bg-yellow-100 text-yellow-800 px-4 py-2 rounded-lg flex items-center">
                    <span className="mr-2">🕌</span>
                    <span className="text-sm">{messages.prayerTimeWarning}</span>
                  </div>
                ) : null;
              })()}
              
              <div className="flex space-x-3">
                <button
                  onClick={handleReschedule}
                  disabled={!rescheduleDate || !rescheduleTime}
                  className="flex-1 bg-yellow-600 text-white py-2 px-4 rounded-lg hover:bg-yellow-700 font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {messages.confirmReschedule}
                </button>
                <button
                  onClick={() => {
                    setShowRescheduleDialog(false);
                    setRescheduleDate('');
                    setRescheduleTime('');
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 font-medium"
                >
                  {messages.close}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentDetailsModal;