import React, { useState, useEffect } from 'react';
import { calculatePrayerTimes, isNearPrayerTime } from '../utils/islamicCalendar';
import { getCulturalEventInfo, isNigerHoliday } from '../utils/nigerHolidays';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  phone: string;
  email?: string;
  isActive: boolean;
  workingDays: string[];
  breakTimes: Array<{
    start: string;
    end: string;
    reason: string;
  }>;
}

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  doctorId: string;
  date: string;
  appointmentId?: string;
  isBreak?: boolean;
  breakReason?: string;
}

interface DoctorScheduleManagerProps {
  currentLanguage: 'hausa' | 'french';
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  onScheduleUpdate: (doctorId: string, timeSlots: TimeSlot[]) => void;
}

const DoctorScheduleManager: React.FC<DoctorScheduleManagerProps> = ({
  currentLanguage,
  selectedDate,
  onDateChange,
  onScheduleUpdate
}) => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [isAddingBreak, setIsAddingBreak] = useState(false);
  const [newBreak, setNewBreak] = useState({
    startTime: '',
    endTime: '',
    reason: 'lunch'
  });
  const [prayerTimes, setPrayerTimes] = useState<any>({});
  const [culturalEvents, setCulturalEvents] = useState<any>(null);

  const t = {
    hausa: {
      scheduleManager: 'Sarrafa Jadawalin Likitoci',
      selectDoctor: 'Zaɓi Likita',
      addDoctor: 'Kara Likita',
      viewMode: 'Yanayin Gani',
      daily: 'Na Kowace Rana',
      weekly: 'Na Mako',
      monthly: 'Na Wata',
      workingHours: 'Awannin Aiki',
      breakTime: 'Lokacin Hutu',
      addBreak: 'Kara Lokacin Hutu',
      editSchedule: 'Gyara Jadawali',
      saveChanges: 'Ajiye Canje-canje',
      cancel: 'Soke',
      timeSlot: 'Lokacin',
      available: 'Yana Samuwa',
      booked: 'An Yi Ajiye',
      break: 'Hutu',
      unavailable: 'Ba ya Samuwa',
      prayerTime: 'Lokacin Salla',
      culturalEvent: 'Al\'ada/Biki',
      generateSchedule: 'Samar da Jadawali',
      autoSchedule: 'Jadawali Mai Sarrafa Kansa',
      conflictDetection: 'Gano Rikici',
      
      // Break reasons
      breakReasons: {
        lunch: 'Abincin Rana',
        prayer: 'Salla',
        meeting: 'Taro',
        emergency: 'Gaggawa',
        personal: 'Al\'amarin Kansa',
        training: 'Horarwa'
      },
      
      // Days of week
      daysOfWeek: {
        monday: 'Litinin',
        tuesday: 'Talata',
        wednesday: 'Laraba',
        thursday: 'Alhamis',
        friday: 'Jumma\'a',
        saturday: 'Asabar',
        sunday: 'Lahadi'
      },
      
      // Doctor specializations
      specializations: {
        'general-medicine': 'Likitancin Gaba Ɗaya',
        'pediatrics': 'Likitancin Yara',
        'obstetrics': 'Likitancin Mata',
        'surgery': 'Tiyata',
        'cardiology': 'Likitancin Zuciya',
        'dermatology': 'Likitancin Fata',
        'ophthalmology': 'Likitancin Ido',
        'dentistry': 'Likitancin Haƙori'
      },
      
      doctorInfo: 'Bayanan Likita',
      name: 'Suna',
      specialization: 'Fanin Ƙwarewa',
      phone: 'Lambar Waya',
      email: 'Imel',
      workingDays: 'Ranakun Aiki',
      isActive: 'Yana Aiki',
      scheduleConflict: 'Akwai Rikici a Jadawali',
      prayerConflict: 'Lokaci ya yi kusa da lokacin salla',
      holidayNotice: 'Ranar biki ce a Niger',
      optimizeSchedule: 'Inganta Jadawali',
      bulkActions: 'Ayyuka Masu Yawa',
      selectAll: 'Zaɓi Duka',
      makeUnavailable: 'Ka Bar Babu Samun Dama',
      makeAvailable: 'Ka Bar Akwai Dama'
    },
    french: {
      scheduleManager: 'Gestionnaire d\'Horaires Médecins',
      selectDoctor: 'Sélectionner médecin',
      addDoctor: 'Ajouter médecin',
      viewMode: 'Mode d\'affichage',
      daily: 'Quotidien',
      weekly: 'Hebdomadaire',
      monthly: 'Mensuel',
      workingHours: 'Heures de travail',
      breakTime: 'Pause',
      addBreak: 'Ajouter pause',
      editSchedule: 'Modifier horaire',
      saveChanges: 'Enregistrer modifications',
      cancel: 'Annuler',
      timeSlot: 'Créneau horaire',
      available: 'Disponible',
      booked: 'Réservé',
      break: 'Pause',
      unavailable: 'Indisponible',
      prayerTime: 'Temps de prière',
      culturalEvent: 'Événement culturel',
      generateSchedule: 'Générer planning',
      autoSchedule: 'Planification automatique',
      conflictDetection: 'Détection de conflits',
      
      // Break reasons
      breakReasons: {
        lunch: 'Déjeuner',
        prayer: 'Prière',
        meeting: 'Réunion',
        emergency: 'Urgence',
        personal: 'Personnel',
        training: 'Formation'
      },
      
      // Days of week
      daysOfWeek: {
        monday: 'Lundi',
        tuesday: 'Mardi',
        wednesday: 'Mercredi',
        thursday: 'Jeudi',
        friday: 'Vendredi',
        saturday: 'Samedi',
        sunday: 'Dimanche'
      },
      
      // Doctor specializations
      specializations: {
        'general-medicine': 'Médecine Générale',
        'pediatrics': 'Pédiatrie',
        'obstetrics': 'Obstétrique',
        'surgery': 'Chirurgie',
        'cardiology': 'Cardiologie',
        'dermatology': 'Dermatologie',
        'ophthalmology': 'Ophtalmologie',
        'dentistry': 'Dentisterie'
      },
      
      doctorInfo: 'Informations médecin',
      name: 'Nom',
      specialization: 'Spécialisation',
      phone: 'Téléphone',
      email: 'Email',
      workingDays: 'Jours de travail',
      isActive: 'Actif',
      scheduleConflict: 'Conflit d\'horaire détecté',
      prayerConflict: 'Heure proche du temps de prière',
      holidayNotice: 'Jour férié au Niger',
      optimizeSchedule: 'Optimiser planning',
      bulkActions: 'Actions groupées',
      selectAll: 'Tout sélectionner',
      makeUnavailable: 'Rendre indisponible',
      makeAvailable: 'Rendre disponible'
    }
  };

  const messages = t[currentLanguage];

  // Mock doctors data
  useEffect(() => {
    const mockDoctors: Doctor[] = [
      {
        id: '1',
        name: 'Dr. Aisha Mamman',
        specialization: 'general-medicine',
        phone: '+227 90 12 34 56',
        email: 'aisha.mamman@sahacare.ne',
        isActive: true,
        workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        breakTimes: [
          { start: '12:00', end: '13:00', reason: 'lunch' },
          { start: '13:05', end: '13:25', reason: 'prayer' }
        ]
      },
      {
        id: '2',
        name: 'Dr. Ibrahim Souley',
        specialization: 'pediatrics',
        phone: '+227 93 45 67 89',
        email: 'ibrahim.souley@sahacare.ne',
        isActive: true,
        workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'saturday'],
        breakTimes: [
          { start: '12:30', end: '13:30', reason: 'lunch' },
          { start: '15:30', end: '15:50', reason: 'prayer' }
        ]
      },
      {
        id: '3',
        name: 'Dr. Fatima Abdou',
        specialization: 'obstetrics',
        phone: '+227 96 78 90 12',
        isActive: true,
        workingDays: ['monday', 'wednesday', 'friday', 'saturday'],
        breakTimes: [
          { start: '11:30', end: '12:30', reason: 'lunch' },
          { start: '16:00', end: '16:20', reason: 'prayer' }
        ]
      }
    ];
    setDoctors(mockDoctors);
    setSelectedDoctor(mockDoctors[0]);
  }, []);

  // Calculate prayer times for the selected date
  useEffect(() => {
    const prayers = calculatePrayerTimes(selectedDate, 'niamey');
    setPrayerTimes(prayers);
    
    const culturalInfo = getCulturalEventInfo(selectedDate, currentLanguage);
    setCulturalEvents(culturalInfo);
  }, [selectedDate, currentLanguage]);

  // Generate time slots for selected doctor and date
  useEffect(() => {
    if (selectedDoctor) {
      generateTimeSlots();
    }
  }, [selectedDoctor, selectedDate]);

  const generateTimeSlots = () => {
    if (!selectedDoctor) return;

    const dayOfWeek = selectedDate.toLocaleDateString('en-US', { weekday: 'lowercase' });
    const isWorkingDay = selectedDoctor.workingDays.includes(dayOfWeek);
    
    if (!isWorkingDay) {
      setTimeSlots([]);
      return;
    }

    const slots: TimeSlot[] = [];
    const startHour = 8; // 8 AM
    const endHour = 18; // 6 PM
    const slotDuration = 30; // 30 minutes per slot

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minutes = 0; minutes < 60; minutes += slotDuration) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        const endMinutes = minutes + slotDuration;
        const endTimeString = endMinutes >= 60 
          ? `${(hour + 1).toString().padStart(2, '0')}:${(endMinutes - 60).toString().padStart(2, '0')}`
          : `${hour.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;

        // Check if this slot conflicts with break times
        const isBreakTime = selectedDoctor.breakTimes.some(breakTime => {
          const breakStart = breakTime.start;
          const breakEnd = breakTime.end;
          return timeString >= breakStart && timeString < breakEnd;
        });

        // Check if this slot conflicts with prayer times
        const slotDateTime = new Date(`${selectedDate.toDateString()} ${timeString}`);
        const isPrayerConflict = isNearPrayerTime(slotDateTime, prayerTimes, 10);

        const slot: TimeSlot = {
          id: `${selectedDoctor.id}-${selectedDate.toISOString().split('T')[0]}-${timeString}`,
          startTime: timeString,
          endTime: endTimeString,
          isAvailable: !isBreakTime && !isPrayerConflict,
          doctorId: selectedDoctor.id,
          date: selectedDate.toISOString().split('T')[0],
          isBreak: isBreakTime,
          breakReason: isBreakTime ? selectedDoctor.breakTimes.find(bt => 
            timeString >= bt.start && timeString < bt.end
          )?.reason : undefined
        };

        slots.push(slot);
      }
    }

    setTimeSlots(slots);
  };

  const handleSlotToggle = (slotId: string) => {
    setTimeSlots(prev => prev.map(slot => 
      slot.id === slotId 
        ? { ...slot, isAvailable: !slot.isAvailable }
        : slot
    ));
  };

  const addBreakTime = () => {
    if (!selectedDoctor || !newBreak.startTime || !newBreak.endTime) return;

    const updatedDoctor = {
      ...selectedDoctor,
      breakTimes: [
        ...selectedDoctor.breakTimes,
        {
          start: newBreak.startTime,
          end: newBreak.endTime,
          reason: newBreak.reason
        }
      ]
    };

    setDoctors(prev => prev.map(doc => 
      doc.id === selectedDoctor.id ? updatedDoctor : doc
    ));
    setSelectedDoctor(updatedDoctor);
    setIsAddingBreak(false);
    setNewBreak({ startTime: '', endTime: '', reason: 'lunch' });
  };

  const removeBreakTime = (index: number) => {
    if (!selectedDoctor) return;

    const updatedDoctor = {
      ...selectedDoctor,
      breakTimes: selectedDoctor.breakTimes.filter((_, i) => i !== index)
    };

    setDoctors(prev => prev.map(doc => 
      doc.id === selectedDoctor.id ? updatedDoctor : doc
    ));
    setSelectedDoctor(updatedDoctor);
  };

  const getSlotStatusColor = (slot: TimeSlot): string => {
    if (slot.isBreak) {
      if (slot.breakReason === 'prayer') {
        return 'bg-green-100 text-green-800 border-green-300';
      }
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    }
    
    if (!slot.isAvailable) {
      return 'bg-red-100 text-red-800 border-red-300';
    }
    
    if (slot.appointmentId) {
      return 'bg-blue-100 text-blue-800 border-blue-300';
    }
    
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getSlotStatusLabel = (slot: TimeSlot): string => {
    if (slot.isBreak) {
      const reasonKey = slot.breakReason as keyof typeof messages.breakReasons;
      return `${messages.break}: ${messages.breakReasons[reasonKey] || slot.breakReason}`;
    }
    
    if (!slot.isAvailable) {
      return messages.unavailable;
    }
    
    if (slot.appointmentId) {
      return messages.booked;
    }
    
    return messages.available;
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR');
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    const hour24 = parseInt(hours);
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const ampm = hour24 >= 12 ? 'PM' : 'AM';
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <div className="doctor-schedule-manager bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{messages.scheduleManager}</h2>
        
        {/* Cultural Event Warning */}
        {culturalEvents?.hasEvent && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
            <div className="flex items-center text-orange-800">
              <span className="text-2xl mr-3">🎊</span>
              <div>
                <p className="font-medium">{culturalEvents.eventName}</p>
                <p className="text-sm">{culturalEvents.impact}</p>
                <p className="text-sm text-orange-600">{culturalEvents.recommendation}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {/* Doctor Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">{messages.selectDoctor}</label>
          <select
            value={selectedDoctor?.id || ''}
            onChange={(e) => {
              const doctor = doctors.find(d => d.id === e.target.value);
              setSelectedDoctor(doctor || null);
            }}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {doctors.map(doctor => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name} - {messages.specializations[doctor.specialization as keyof typeof messages.specializations]}
              </option>
            ))}
          </select>
        </div>

        {/* Date Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {currentLanguage === 'hausa' ? 'Rana' : 'Date'}
          </label>
          <input
            type="date"
            value={selectedDate.toISOString().split('T')[0]}
            onChange={(e) => onDateChange(new Date(e.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* View Mode */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">{messages.viewMode}</label>
          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as any)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="daily">{messages.daily}</option>
            <option value="weekly">{messages.weekly}</option>
            <option value="monthly">{messages.monthly}</option>
          </select>
        </div>

        {/* Add Break Button */}
        <div className="flex items-end">
          <button
            onClick={() => setIsAddingBreak(true)}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            {messages.addBreak}
          </button>
        </div>
      </div>

      {/* Doctor Information Panel */}
      {selectedDoctor && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">{messages.doctorInfo}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">{messages.name}</label>
              <p className="text-gray-900">{selectedDoctor.name}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">{messages.specialization}</label>
              <p className="text-gray-900">
                {messages.specializations[selectedDoctor.specialization as keyof typeof messages.specializations]}
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">{messages.phone}</label>
              <p className="text-gray-900">{selectedDoctor.phone}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">{messages.isActive}</label>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                selectedDoctor.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {selectedDoctor.isActive ? 
                  (currentLanguage === 'hausa' ? 'Yana Aiki' : 'Actif') : 
                  (currentLanguage === 'hausa' ? 'Ba ya Aiki' : 'Inactif')
                }
              </span>
            </div>
          </div>

          {/* Working Days */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">{messages.workingDays}</label>
            <div className="flex flex-wrap gap-2">
              {selectedDoctor.workingDays.map(day => (
                <span key={day} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                  {messages.daysOfWeek[day as keyof typeof messages.daysOfWeek]}
                </span>
              ))}
            </div>
          </div>

          {/* Break Times */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{messages.breakTime}</label>
            <div className="space-y-2">
              {selectedDoctor.breakTimes.map((breakTime, index) => (
                <div key={index} className="flex items-center justify-between bg-white p-2 rounded border">
                  <span className="text-sm">
                    {formatTime(breakTime.start)} - {formatTime(breakTime.end)} 
                    <span className="text-gray-600 ml-2">
                      ({messages.breakReasons[breakTime.reason as keyof typeof messages.breakReasons]})
                    </span>
                  </span>
                  <button
                    onClick={() => removeBreakTime(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Prayer Times Display */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <h3 className="text-lg font-semibold text-green-800 mb-3 flex items-center">
          <span className="mr-2">🕌</span>
          {currentLanguage === 'hausa' ? 'Lokutan Saloli' : 'Heures de Prière'}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Object.entries(prayerTimes).map(([prayer, time]) => (
            <div key={prayer} className="text-center">
              <div className="text-sm font-medium text-green-800 capitalize">{prayer}</div>
              <div className="text-green-600">{time as string}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Time Slots Grid */}
      <div className="bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            {messages.timeSlot} - {formatDate(selectedDate)}
          </h3>
          
          <div className="flex space-x-2">
            <button
              onClick={generateTimeSlots}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
            >
              {messages.generateSchedule}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2">
          {timeSlots.map(slot => (
            <div
              key={slot.id}
              onClick={() => !slot.isBreak && handleSlotToggle(slot.id)}
              className={`p-3 rounded-lg border-2 text-center cursor-pointer transition-all duration-200 hover:shadow-md ${
                getSlotStatusColor(slot)
              } ${slot.isBreak ? 'cursor-not-allowed opacity-75' : 'hover:scale-105'}`}
            >
              <div className="text-sm font-medium">
                {formatTime(slot.startTime)}
              </div>
              <div className="text-xs mt-1">
                {getSlotStatusLabel(slot)}
              </div>
            </div>
          ))}
        </div>

        {timeSlots.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {currentLanguage === 'hausa' 
              ? 'Babu jadawali a wannan rana' 
              : 'Aucun créneau disponible pour cette date'
            }
          </div>
        )}
      </div>

      {/* Add Break Modal */}
      {isAddingBreak && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">{messages.addBreak}</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {currentLanguage === 'hausa' ? 'Lokacin Farawa' : 'Heure de début'}
                  </label>
                  <input
                    type="time"
                    value={newBreak.startTime}
                    onChange={(e) => setNewBreak(prev => ({ ...prev, startTime: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {currentLanguage === 'hausa' ? 'Lokacin Ƙarewa' : 'Heure de fin'}
                  </label>
                  <input
                    type="time"
                    value={newBreak.endTime}
                    onChange={(e) => setNewBreak(prev => ({ ...prev, endTime: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {currentLanguage === 'hausa' ? 'Dalili' : 'Raison'}
                </label>
                <select
                  value={newBreak.reason}
                  onChange={(e) => setNewBreak(prev => ({ ...prev, reason: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {Object.entries(messages.breakReasons).map(([key, value]) => (
                    <option key={key} value={key}>{value}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={addBreakTime}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                {messages.addBreak}
              </button>
              <button
                onClick={() => setIsAddingBreak(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                {messages.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-6 bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-800 mb-3">
          {currentLanguage === 'hausa' ? 'Bayani' : 'Légende'}
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded mr-2"></div>
            <span>{messages.available}</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded mr-2"></div>
            <span>{messages.booked}</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded mr-2"></div>
            <span>{messages.break}</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-green-100 border border-green-300 rounded mr-2"></div>
            <span>{messages.prayerTime}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorScheduleManager;