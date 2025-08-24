import React, { useState, useEffect } from 'react';

interface Doctor {
  id: string;
  name: string;
  nameHausa?: string;
  nameFrench?: string;
  specialty: string;
  specialtyHausa?: string;
  photo?: string;
  phone?: string;
  email?: string;
  workingDays: string[];
  workingHours: {
    start: string;
    end: string;
    lunchBreak?: {
      start: string;
      end: string;
    };
  };
  status: 'available' | 'busy' | 'on-leave' | 'emergency';
  timeSlots: { time: string; status: 'available' | 'booked' | 'break'; patientName?: string; appointmentId?: string }[];
  todayStats: {
    totalSlots: number;
    bookedSlots: number;
    availableSlots: number;
    revenue: number;
  };
}

interface SimpleDoctorScheduleProps {
  currentLanguage: 'hausa' | 'french';
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  onScheduleUpdate: (doctorId: string, timeSlots: any[]) => void;
  onAppointmentClick?: (appointmentId: string) => void;
  onDoctorProfileClick?: (doctorId: string) => void;
  userRole?: 'admin' | 'manager' | 'receptionist' | 'doctor';
}

const SimpleDoctorSchedule: React.FC<SimpleDoctorScheduleProps> = ({
  currentLanguage,
  selectedDate,
  onDateChange,
  onScheduleUpdate,
  onAppointmentClick,
  onDoctorProfileClick,
  userRole = 'receptionist'
}) => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'calendar'>('grid');
  const [filterStatus, setFilterStatus] = useState<'all' | 'available' | 'busy' | 'on-leave'>('all');
  const [showStatsPanel, setShowStatsPanel] = useState(false);
  
  // Initialize doctors data
  useEffect(() => {
    const initialDoctors: Doctor[] = [
      { 
        id: 'dr1', 
        name: 'Dr. Aisha Mamman',
        nameHausa: 'Likitiya Aisha Mamman',
        nameFrench: 'Dr. Aisha Mamman',
        specialty: 'Médecine Générale',
        specialtyHausa: 'Likitancin Gabaɗaya',
        phone: '+227 90 12 34 56',
        email: 'aisha.mamman@sahacare.ne',
        workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        workingHours: {
          start: '08:00',
          end: '17:00',
          lunchBreak: {
            start: '12:00',
            end: '13:00'
          }
        },
        status: 'available',
        timeSlots: [
          { time: '08:00', status: 'available' },
          { time: '09:00', status: 'available' },
          { time: '10:00', status: 'booked', patientName: 'Halima Sani', appointmentId: 'apt001' },
          { time: '11:00', status: 'available' },
          { time: '14:00', status: 'available' },
          { time: '15:00', status: 'booked', patientName: 'Ibrahim Moussa', appointmentId: 'apt002' },
          { time: '16:00', status: 'available' }
        ],
        todayStats: {
          totalSlots: 7,
          bookedSlots: 2,
          availableSlots: 5,
          revenue: 5000
        }
      },
      { 
        id: 'dr2', 
        name: 'Dr. Ibrahim Souley',
        nameHausa: 'Likita Ibrahim Souley',
        nameFrench: 'Dr. Ibrahim Souley',
        specialty: 'Pédiatrie',
        specialtyHausa: 'Likitancin Yara',
        phone: '+227 96 78 90 12',
        email: 'ibrahim.souley@sahacare.ne',
        workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
        workingHours: {
          start: '08:00',
          end: '16:00',
          lunchBreak: {
            start: '12:30',
            end: '13:30'
          }
        },
        status: 'busy',
        timeSlots: [
          { time: '08:00', status: 'booked', patientName: 'Fatima Ali', appointmentId: 'apt003' },
          { time: '09:00', status: 'booked', patientName: 'Musa Garba', appointmentId: 'apt004' },
          { time: '10:00', status: 'booked', patientName: 'Khadija Usman', appointmentId: 'apt005' },
          { time: '11:00', status: 'break' },
          { time: '14:00', status: 'available' },
          { time: '15:00', status: 'available' }
        ],
        todayStats: {
          totalSlots: 6,
          bookedSlots: 3,
          availableSlots: 2,
          revenue: 7500
        }
      },
      { 
        id: 'dr3', 
        name: 'Dr. Fatima Abdou',
        nameHausa: 'Likitiya Fatima Abdou',
        nameFrench: 'Dr. Fatima Abdou',
        specialty: 'Obstétrique',
        specialtyHausa: 'Likitancin Haihuwa',
        phone: '+227 90 55 44 33',
        email: 'fatima.abdou@sahacare.ne',
        workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        workingHours: {
          start: '07:00',
          end: '15:00',
          lunchBreak: {
            start: '11:30',
            end: '12:30'
          }
        },
        status: 'available',
        timeSlots: [
          { time: '07:00', status: 'available' },
          { time: '08:00', status: 'available' },
          { time: '09:00', status: 'booked', patientName: 'Amina Hassan', appointmentId: 'apt006' },
          { time: '10:00', status: 'available' },
          { time: '13:00', status: 'booked', patientName: 'Zainab Ahmed', appointmentId: 'apt007' },
          { time: '14:00', status: 'available' }
        ],
        todayStats: {
          totalSlots: 6,
          bookedSlots: 2,
          availableSlots: 4,
          revenue: 6000
        }
      },
      { 
        id: 'dr4', 
        name: 'Dr. Moussa Issoufou',
        nameHausa: 'Likita Moussa Issoufou',
        nameFrench: 'Dr. Moussa Issoufou',
        specialty: 'Cardiologie',
        specialtyHausa: 'Likitancin Zuciya',
        phone: '+227 94 22 11 88',
        email: 'moussa.issoufou@sahacare.ne',
        workingDays: ['tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
        workingHours: {
          start: '09:00',
          end: '17:00',
          lunchBreak: {
            start: '13:00',
            end: '14:00'
          }
        },
        status: 'on-leave',
        timeSlots: [
          { time: '09:00', status: 'break' },
          { time: '10:00', status: 'break' },
          { time: '11:00', status: 'break' },
          { time: '12:00', status: 'break' },
          { time: '15:00', status: 'break' },
          { time: '16:00', status: 'break' }
        ],
        todayStats: {
          totalSlots: 6,
          bookedSlots: 0,
          availableSlots: 0,
          revenue: 0
        }
      }
    ];
    setDoctors(initialDoctors);
    setSelectedDoctorId(initialDoctors[0].id);
  }, []);

  const handleTimeSlotClick = (doctorId: string, timeIndex: number) => {
    const doctor = doctors.find(d => d.id === doctorId);
    const slot = doctor?.timeSlots[timeIndex];
    
    // If it's a booked appointment, open appointment details
    if (slot?.status === 'booked' && slot.appointmentId && onAppointmentClick) {
      onAppointmentClick(slot.appointmentId);
      return;
    }
    
    // Otherwise, cycle through statuses for manual scheduling
    setDoctors(prevDoctors => 
      prevDoctors.map(doctor => {
        if (doctor.id === doctorId) {
          const newTimeSlots = [...doctor.timeSlots];
          const currentStatus = newTimeSlots[timeIndex].status;
          
          // Cycle through statuses: available -> booked -> break -> available
          if (currentStatus === 'available') {
            newTimeSlots[timeIndex].status = 'booked';
            newTimeSlots[timeIndex].patientName = 'Nouvelle reservation';
            newTimeSlots[timeIndex].appointmentId = `temp-${Date.now()}`;
          } else if (currentStatus === 'booked') {
            newTimeSlots[timeIndex].status = 'break';
            delete newTimeSlots[timeIndex].patientName;
            delete newTimeSlots[timeIndex].appointmentId;
          } else {
            newTimeSlots[timeIndex].status = 'available';
            delete newTimeSlots[timeIndex].patientName;
            delete newTimeSlots[timeIndex].appointmentId;
          }
          
          return { ...doctor, timeSlots: newTimeSlots };
        }
        return doctor;
      })
    );
  };

  // Filter doctors based on status
  const filteredDoctors = doctors.filter(doctor => {
    if (filterStatus === 'all') return true;
    return doctor.status === filterStatus;
  });

  // Calculate overall statistics
  const overallStats = doctors.reduce((acc, doctor) => {
    acc.totalDoctors += 1;
    acc.availableDoctors += doctor.status === 'available' ? 1 : 0;
    acc.totalSlots += doctor.todayStats.totalSlots;
    acc.bookedSlots += doctor.todayStats.bookedSlots;
    acc.totalRevenue += doctor.todayStats.revenue;
    return acc;
  }, {
    totalDoctors: 0,
    availableDoctors: 0,
    totalSlots: 0,
    bookedSlots: 0,
    totalRevenue: 0
  });

  // Helper function to get doctor display name
  const getDoctorDisplayName = (doctor: Doctor): string => {
    if (currentLanguage === 'hausa' && doctor.nameHausa) {
      return doctor.nameHausa;
    }
    return doctor.name;
  };

  // Helper function to get specialty display name
  const getSpecialtyDisplayName = (doctor: Doctor): string => {
    if (currentLanguage === 'hausa' && doctor.specialtyHausa) {
      return doctor.specialtyHausa;
    }
    return doctor.specialty;
  };

  const handleScheduleUpdate = async () => {
    setIsUpdating(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Trigger the callback with updated data
      doctors.forEach(doctor => {
        onScheduleUpdate(doctor.id, doctor.timeSlots);
      });
      
      setLastUpdated(new Date());
      
      // Show success message
      console.log('✅ Planning mis à jour avec succès!', {
        date: selectedDate.toISOString().split('T')[0],
        doctors: doctors.map(d => ({ id: d.id, name: d.name, slots: d.timeSlots }))
      });
      
    } catch (error) {
      console.error('❌ Erreur lors de la mise à jour:', error);
    } finally {
      setIsUpdating(false);
    }
  };
  return (
    <div className="doctor-management-interface bg-white rounded-lg shadow-lg">
      {/* Header with Controls */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              👨‍⚕️ {currentLanguage === 'hausa' ? 'Tsarin Jadawalin Likitoci' : 'Gestion des Médecins'}
            </h1>
            <p className="text-gray-600">
              {currentLanguage === 'hausa' 
                ? `Ranar yau: ${selectedDate.toLocaleDateString('ha-NE')}`
                : `Aujourd'hui: ${selectedDate.toLocaleDateString('fr-FR')}`
              }
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {/* Date Navigation */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onDateChange(new Date(selectedDate.getTime() - 24*60*60*1000))}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title={currentLanguage === 'hausa' ? 'Jiya' : 'Hier'}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <span className="text-sm font-medium text-gray-700 min-w-[100px] text-center">
                {selectedDate.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR')}
              </span>
              <button
                onClick={() => onDateChange(new Date(selectedDate.getTime() + 24*60*60*1000))}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title={currentLanguage === 'hausa' ? 'Gobe' : 'Demain'}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* View Mode Toggle */}
            <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                  viewMode === 'grid' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span className="mr-1">⊞</span>
                {currentLanguage === 'hausa' ? 'Grid' : 'Grille'}
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span className="mr-1">☰</span>
                {currentLanguage === 'hausa' ? 'Jeri' : 'Liste'}
              </button>
            </div>

            {/* Filter Status */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">
                {currentLanguage === 'hausa' ? 'Duka Likitoci' : 'Tous les médecins'}
              </option>
              <option value="available">
                {currentLanguage === 'hausa' ? 'Masu samuwa' : 'Disponibles'}
              </option>
              <option value="busy">
                {currentLanguage === 'hausa' ? 'Masu aiki' : 'Occupés'}
              </option>
              <option value="on-leave">
                {currentLanguage === 'hausa' ? 'Hutu' : 'En congé'}
              </option>
            </select>

            {/* Stats Toggle */}
            <button
              onClick={() => setShowStatsPanel(!showStatsPanel)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                showStatsPanel
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              📊 {currentLanguage === 'hausa' ? 'Takaitaccen Bayani' : 'Statistiques'}
            </button>
          </div>
        </div>

        {/* Statistics Panel */}
        {showStatsPanel && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-600">{overallStats.totalDoctors}</div>
              <div className="text-sm text-blue-800">
                {currentLanguage === 'hausa' ? 'Jimlar Likitoci' : 'Total Médecins'}
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-600">{overallStats.availableDoctors}</div>
              <div className="text-sm text-green-800">
                {currentLanguage === 'hausa' ? 'Masu samuwa' : 'Disponibles'}
              </div>
            </div>
            <div className="bg-orange-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-orange-600">{overallStats.totalSlots}</div>
              <div className="text-sm text-orange-800">
                {currentLanguage === 'hausa' ? 'Jimlar Lokuta' : 'Total Créneaux'}
              </div>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600">{overallStats.bookedSlots}</div>
              <div className="text-sm text-purple-800">
                {currentLanguage === 'hausa' ? 'An ajiye' : 'Réservés'}
              </div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-yellow-600">
                {(overallStats.totalRevenue / 1000).toFixed(1)}k CFA
              </div>
              <div className="text-sm text-yellow-800">
                {currentLanguage === 'hausa' ? 'Kudaden yau' : 'Revenus aujourd\'hui'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="p-6">
        {viewMode === 'grid' ? (
          // Grid View
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredDoctors.map((doctor) => (
              <div
                key={doctor.id}
                className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Doctor Header */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {getDoctorDisplayName(doctor).charAt(3)}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {getDoctorDisplayName(doctor)}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {getSpecialtyDisplayName(doctor)}
                        </p>
                        <div className="flex items-center mt-1">
                          <span className={`w-2 h-2 rounded-full mr-2 ${
                            doctor.status === 'available' ? 'bg-green-500' :
                            doctor.status === 'busy' ? 'bg-orange-500' :
                            doctor.status === 'on-leave' ? 'bg-gray-400' : 'bg-red-500'
                          }`}></span>
                          <span className="text-xs text-gray-500">
                            {doctor.status === 'available' 
                              ? (currentLanguage === 'hausa' ? 'Yana samuwa' : 'Disponible')
                              : doctor.status === 'busy'
                              ? (currentLanguage === 'hausa' ? 'Yana aiki' : 'Occupé')
                              : doctor.status === 'on-leave'
                              ? (currentLanguage === 'hausa' ? 'Hutu' : 'En congé')
                              : (currentLanguage === 'hausa' ? 'Gaggawa' : 'Urgence')
                            }
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Doctor Actions */}
                    <div className="flex space-x-2">
                      <button
                        onClick={() => onDoctorProfileClick?.(doctor.id)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title={currentLanguage === 'hausa' ? 'Duba bayanan likita' : 'Voir profil médecin'}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="mt-3 flex items-center text-xs text-gray-500 space-x-4">
                    <div className="flex items-center">
                      <span className="mr-1">📞</span>
                      {doctor.phone}
                    </div>
                    <div className="flex items-center">
                      <span className="mr-1">✉️</span>
                      {doctor.email?.split('@')[0]}
                    </div>
                  </div>
                </div>

                {/* Time Slots */}
                <div className="p-4">
                  <div className="mb-3 flex justify-between items-center">
                    <h4 className="text-sm font-medium text-gray-900">
                      {currentLanguage === 'hausa' ? 'Lokutan yau' : 'Créneaux du jour'}
                    </h4>
                    <div className="text-xs text-gray-500">
                      {doctor.todayStats.bookedSlots}/{doctor.todayStats.totalSlots} {currentLanguage === 'hausa' ? 'an ajiye' : 'réservés'}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {doctor.timeSlots.map((slot, index) => (
                      <button
                        key={index}
                        onClick={() => handleTimeSlotClick(doctor.id, index)}
                        className={`p-2 rounded-lg text-xs font-medium transition-all hover:shadow-sm ${
                          slot.status === 'available' 
                            ? 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100'
                            : slot.status === 'booked'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                            : 'bg-gray-50 text-gray-500 border border-gray-200'
                        }`}
                        title={
                          slot.status === 'booked' && slot.patientName
                            ? `${slot.time} - ${slot.patientName}`
                            : `${slot.time} - ${
                                slot.status === 'available' 
                                  ? (currentLanguage === 'hausa' ? 'Yana samuwa' : 'Disponible')
                                  : slot.status === 'booked'
                                  ? (currentLanguage === 'hausa' ? 'An ajiye' : 'Réservé')
                                  : (currentLanguage === 'hausa' ? 'Lokacin hutu' : 'Pause')
                              }`
                        }
                      >
                        <div className="font-medium">{slot.time}</div>
                        {slot.status === 'booked' && slot.patientName && (
                          <div className="text-[10px] mt-1 truncate max-w-[60px]">
                            {slot.patientName.split(' ')[0]}
                          </div>
                        )}
                        <div className="mt-1">
                          {slot.status === 'available' ? '✓' : slot.status === 'booked' ? '●' : '⏸'}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Daily Stats */}
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="text-center">
                        <div className="font-semibold text-gray-900">
                          {((doctor.todayStats.bookedSlots / doctor.todayStats.totalSlots) * 100).toFixed(0)}%
                        </div>
                        <div className="text-gray-500">
                          {currentLanguage === 'hausa' ? 'Cikakke' : 'Taux occup.'}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-gray-900">
                          {(doctor.todayStats.revenue / 1000).toFixed(1)}k CFA
                        </div>
                        <div className="text-gray-500">
                          {currentLanguage === 'hausa' ? 'Kudi' : 'Revenus'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // List View
          <div className="space-y-4">
            {filteredDoctors.map((doctor) => (
              <div
                key={doctor.id}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-lg font-semibold">
                      {getDoctorDisplayName(doctor).charAt(3)}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        {getDoctorDisplayName(doctor)}
                      </h3>
                      <p className="text-gray-600">{getSpecialtyDisplayName(doctor)}</p>
                      <div className="flex items-center mt-1">
                        <span className={`w-3 h-3 rounded-full mr-2 ${
                          doctor.status === 'available' ? 'bg-green-500' :
                          doctor.status === 'busy' ? 'bg-orange-500' :
                          doctor.status === 'on-leave' ? 'bg-gray-400' : 'bg-red-500'
                        }`}></span>
                        <span className="text-sm text-gray-500">
                          {doctor.status === 'available' 
                            ? (currentLanguage === 'hausa' ? 'Yana samuwa' : 'Disponible')
                            : doctor.status === 'busy'
                            ? (currentLanguage === 'hausa' ? 'Yana aiki' : 'Occupé')
                            : doctor.status === 'on-leave'
                            ? (currentLanguage === 'hausa' ? 'Hutu' : 'En congé')
                            : (currentLanguage === 'hausa' ? 'Gaggawa' : 'Urgence')
                          }
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6">
                    {/* Time Slots */}
                    <div className="flex space-x-2">
                      {doctor.timeSlots.slice(0, 8).map((slot, index) => (
                        <button
                          key={index}
                          onClick={() => handleTimeSlotClick(doctor.id, index)}
                          className={`w-12 h-8 rounded text-xs font-medium transition-all ${
                            slot.status === 'available' 
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : slot.status === 'booked'
                              ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                          title={
                            slot.status === 'booked' && slot.patientName
                              ? `${slot.time} - ${slot.patientName}`
                              : `${slot.time}`
                          }
                        >
                          {slot.time.split(':')[0]}
                        </button>
                      ))}
                    </div>

                    {/* Stats */}
                    <div className="text-right text-sm">
                      <div className="font-semibold text-gray-900">
                        {doctor.todayStats.bookedSlots}/{doctor.todayStats.totalSlots}
                      </div>
                      <div className="text-gray-500">
                        {(doctor.todayStats.revenue / 1000).toFixed(1)}k CFA
                      </div>
                    </div>

                    {/* Actions */}
                    <button
                      onClick={() => onDoctorProfileClick?.(doctor.id)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {filteredDoctors.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">👨‍⚕️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {currentLanguage === 'hausa' ? 'Babu Likitoci' : 'Aucun médecin trouvé'}
            </h3>
            <p className="text-gray-500">
              {currentLanguage === 'hausa' 
                ? 'Babu likitocin da suke daidai da zaɓinku.'
                : 'Aucun médecin ne correspond aux critères sélectionnés.'
              }
            </p>
            <button
              onClick={() => setFilterStatus('all')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {currentLanguage === 'hausa' ? 'Duba Duka' : 'Voir tous'}
            </button>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="border-t border-gray-200 p-6 bg-gray-50 rounded-b-lg">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-sm text-gray-500">
            {currentLanguage === 'hausa' 
              ? `An sabunta: ${lastUpdated?.toLocaleTimeString() || 'Har yanzu ba a sabunta ba'}`
              : `Dernière mise à jour: ${lastUpdated?.toLocaleTimeString() || 'Pas encore mise à jour'}`
            }
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <span className="w-3 h-3 bg-green-100 border border-green-300 rounded"></span>
              <span>{currentLanguage === 'hausa' ? 'Yana samuwa' : 'Disponible'}</span>
              
              <span className="w-3 h-3 bg-blue-100 border border-blue-300 rounded ml-4"></span>
              <span>{currentLanguage === 'hausa' ? 'An ajiye' : 'Réservé'}</span>
              
              <span className="w-3 h-3 bg-gray-100 border border-gray-300 rounded ml-4"></span>
              <span>{currentLanguage === 'hausa' ? 'Lokacin hutu' : 'Pause'}</span>
            </div>

            <button
              onClick={handleScheduleUpdate}
              disabled={isUpdating}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
                isUpdating 
                  ? 'bg-gray-400 text-white cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg'
              }`}
            >
              {isUpdating ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {currentLanguage === 'hausa' ? 'Ana sabuntawa...' : 'Mise à jour...'}
                </span>
              ) : (
                <span>
                  💾 {currentLanguage === 'hausa' ? 'Sabunta Jadawali' : 'Mettre à jour'}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleDoctorSchedule;