import React, { useState, useEffect } from 'react';

interface Patient {
  id: string;
  patientNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'M' | 'F';
  phone: string;
  emergencyContact: string;
  address: string;
  preferredLanguage: 'french' | 'hausa';
  department: string;
}

interface Appointment {
  id: string;
  patientName: string;
  doctorName: string;
  serviceName: string;
  appointmentDate: string;
  time: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  type: 'Routine Check-Up' | 'Follow-Up Visit' | 'Emergency' | 'Consultation';
}

interface HealthReport {
  id: string;
  filename: string;
  size: string;
  type: 'blood_test' | 'cardiac_report' | 'xray' | 'other';
  uploadDate: string;
}

const Design1App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(20);
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: '1',
      patientName: 'Rupert Twinny',
      doctorName: 'Dr. Amara',
      serviceName: 'Routine Check-Up',
      appointmentDate: '2024-12-20',
      time: '09:00 AM',
      status: 'confirmed',
      type: 'Routine Check-Up'
    },
    {
      id: '2',
      patientName: 'Ruth Herdinger',
      doctorName: 'Dr. Moussa',
      serviceName: 'Follow-Up Visit',
      appointmentDate: '2024-12-20',
      time: '10:00 AM',
      status: 'confirmed',
      type: 'Follow-Up Visit'
    },
    {
      id: '3',
      patientName: 'Caren G. Simpson',
      doctorName: 'Dr. Fatima',
      serviceName: 'Routine Check-Up',
      appointmentDate: '2024-12-20',
      time: '11:00 AM',
      status: 'confirmed',
      type: 'Routine Check-Up'
    }
  ]);

  const [healthReports, setHealthReports] = useState<HealthReport[]>([
    {
      id: '1',
      filename: 'blood_test_2024_06_15.pdf',
      size: '1.45 MB',
      type: 'blood_test',
      uploadDate: '2024-06-15'
    },
    {
      id: '2',
      filename: 'cardiac_rprt_28_05_10.pdf',
      size: '5.60 MB',
      type: 'cardiac_report',
      uploadDate: '2024-05-28'
    }
  ]);

  const departmentStats = [
    { name: 'Emergency Medicine', percentage: 35, color: '#1e40af', count: 105 },
    { name: 'General Medicine', percentage: 28, color: '#06b6d4', count: 132 },
    { name: 'Internal Medicine', percentage: 20, color: '#a3a3a3', count: 38 },
    { name: 'Other Departments', percentage: 17, color: '#e5e7eb', count: 45 }
  ];

  const appointmentStatsData = [
    { day: 'Monday', appointments: 50, patients: 45 },
    { day: 'Tuesday', appointments: 42, patients: 38 },
    { day: 'Wednesday', appointments: 35, patients: 32 },
    { day: 'Thursday', appointments: 48, patients: 42 },
    { day: 'Friday', appointments: 32, patients: 28 },
    { day: 'Saturday', appointments: 28, patients: 22 }
  ];

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekDates = [17, 18, 19, 20, 21, 22];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">SahaCare Clinic Dashboard</h1>
          <p className="text-gray-600">Healthcare Management System for Niger</p>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* Patient Overview Chart */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Patient Overview</h3>
                  <p className="text-sm text-gray-500">by Age Range</p>
                </div>
                <select className="text-sm border rounded-lg px-3 py-1.5 bg-gray-50">
                  <option>Last 6 Days</option>
                  <option>Last Week</option>
                  <option>Last Month</option>
                </select>
              </div>

              {/* Age Group Chart */}
              <div className="mb-6">
                <div className="flex justify-between text-xs text-gray-500 mb-2">
                  <span>Child</span>
                  <span>Adult</span>
                  <span>Elderly</span>
                </div>
                <div className="flex items-end justify-between h-32 space-x-2">
                  {[80, 95, 85, 110, 105, 90].map((height, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div
                        className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-sm"
                        style={{ height: `${height}px` }}
                      ></div>
                      <span className="text-xs text-gray-500 mt-1">{index + 1} Jul</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-sm font-medium mt-4">
                  <span>105</span>
                  <span>132</span>
                  <span>38</span>
                </div>
              </div>
            </div>

            {/* Department Overview Donut Chart */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Patient Overview</h3>
                  <p className="text-sm text-gray-500">by Departments</p>
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"/>
                  </svg>
                </button>
              </div>

              {/* Donut Chart Center */}
              <div className="relative flex justify-center mb-6">
                <div className="relative w-40 h-40">
                  <svg className="w-40 h-40 transform -rotate-90">
                    <circle cx="80" cy="80" r="60" fill="none" stroke="#e5e7eb" strokeWidth="20"/>
                    {/* Emergency Medicine - 35% */}
                    <circle cx="80" cy="80" r="60" fill="none" stroke="#1e40af" strokeWidth="20"
                            strokeDasharray={`${35 * 3.77} ${100 * 3.77}`} strokeDashoffset="0"/>
                    {/* General Medicine - 28% */}
                    <circle cx="80" cy="80" r="60" fill="none" stroke="#06b6d4" strokeWidth="20"
                            strokeDasharray={`${28 * 3.77} ${100 * 3.77}`}
                            strokeDashoffset={`-${35 * 3.77}`}/>
                    {/* Internal Medicine - 20% */}
                    <circle cx="80" cy="80" r="60" fill="none" stroke="#a3a3a3" strokeWidth="20"
                            strokeDasharray={`${20 * 3.77} ${100 * 3.77}`}
                            strokeDashoffset={`-${(35 + 28) * 3.77}`}/>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-sm text-gray-500">Overall</span>
                    <span className="text-3xl font-bold text-gray-900">1,890</span>
                    <span className="text-sm text-gray-500">This Week</span>
                  </div>
                </div>
              </div>

              {/* Department Legend */}
              <div className="space-y-3">
                {departmentStats.map((dept, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: dept.color }}></div>
                      <span className="text-sm text-gray-700">{dept.name}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{dept.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Center Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* Hospital Member Card */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h12a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1V8zm8 2a1 1 0 100 2h2a1 1 0 100-2H11z" clipRule="evenodd"/>
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold">SahaCare Hospital</h3>
                </div>
              </div>
              <div className="mb-6">
                <p className="text-sm opacity-80 tracking-wider mb-1">BLUE MEMBER</p>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-lg font-semibold">Caren G. Simpson</p>
                  <p className="text-sm opacity-80">ID: 301</p>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-80">Valid till</p>
                  <p className="text-sm font-medium">12/31</p>
                </div>
              </div>
            </div>

            {/* Health Reports */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Health Reports</h3>
                <button className="text-gray-400 hover:text-gray-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"/>
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                {healthReports.map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-teal-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd"/>
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{report.filename}</p>
                        <p className="text-xs text-gray-500">{report.size}</p>
                      </div>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Appointment Stats Chart */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Appointment Stats</h3>
                <span className="text-xs bg-gray-900 text-white px-2 py-1 rounded">This Week</span>
              </div>

              <div className="flex items-end justify-between h-32 space-x-3 mb-4">
                {appointmentStatsData.map((day, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center space-y-1">
                    <div className="w-full flex flex-col space-y-1">
                      <div
                        className="w-full bg-teal-400 rounded-sm"
                        style={{ height: `${day.appointments}px` }}
                      ></div>
                      <div
                        className="w-full bg-slate-800 rounded-sm"
                        style={{ height: `${day.patients}px` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500">{day.day.slice(0, 3)}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-gray-900">50</p>
                  <p className="text-xs text-gray-500">Total Appointments</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">22</p>
                  <p className="text-xs text-gray-500">New Patients</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">28</p>
                  <p className="text-xs text-gray-500">Follow-up Patients</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Schedule */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Schedule</h3>
                <button className="text-gray-400 hover:text-gray-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"/>
                  </svg>
                </button>
              </div>

              {/* Calendar Header */}
              <div className="flex items-center justify-between mb-6">
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd"/>
                  </svg>
                </button>

                <div className="flex space-x-1">
                  {weekDays.map((day, index) => (
                    <div key={index} className="text-center">
                      <p className="text-xs text-gray-500 mb-1">{day}</p>
                      <button
                        className={`w-8 h-8 rounded-lg text-sm font-medium ${
                          weekDates[index] === selectedDate
                            ? 'bg-gray-900 text-white'
                            : 'text-gray-900 hover:bg-gray-100'
                        }`}
                        onClick={() => setSelectedDate(weekDates[index])}
                      >
                        {weekDates[index]}
                      </button>
                    </div>
                  ))}
                </div>

                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
                  </svg>
                </button>
              </div>

              {/* Today's Schedule */}
              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-4">5 schedules today</p>
              </div>

              {/* Appointments List */}
              <div className="space-y-4">
                {appointments.map((appointment) => (
                  <div key={appointment.id} className="flex items-start space-x-3">
                    <div className="w-1 h-12 bg-teal-400 rounded-full flex-shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{appointment.patientName}</p>
                      <p className="text-xs text-gray-500">{appointment.type}</p>
                    </div>
                    <span className="text-xs text-gray-500 flex-shrink-0">{appointment.time}</span>
                  </div>
                ))}

                {/* Staff Meeting */}
                <div className="flex items-start space-x-3">
                  <div className="w-1 h-12 bg-purple-400 rounded-full flex-shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">Staff Meeting</p>
                    <p className="text-xs text-gray-500">Meeting</p>
                  </div>
                  <span className="text-xs text-gray-500 flex-shrink-0">01:00 PM</span>
                </div>

                {/* Administrative Work */}
                <div className="flex items-start space-x-3">
                  <div className="w-1 h-12 bg-orange-400 rounded-full flex-shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">Administrative Work</p>
                    <p className="text-xs text-gray-500">Task</p>
                  </div>
                  <span className="text-xs text-gray-500 flex-shrink-0">03:00 PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Design1App;