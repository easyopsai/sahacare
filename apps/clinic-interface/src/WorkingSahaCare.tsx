import React, { useState } from 'react';

const WorkingSahaCare: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'patients' | 'appointments'>('dashboard');
  const [language, setLanguage] = useState<'french' | 'hausa'>('french');

  const todaysAppointments = [
    { id: '1', patientName: 'Amina Moussa', time: '09:00', service: 'Consultation générale', status: 'confirmed' },
    { id: '2', patientName: 'Ibrahim Sani', time: '09:30', service: 'Pédiatrie', status: 'pending' },
    { id: '3', patientName: 'Fatima Ali', time: '10:00', service: 'Anténatal', status: 'confirmed' },
    { id: '4', patientName: 'Moussa Garba', time: '10:30', service: 'Consultation générale', status: 'completed' },
  ];

  const recentPatients = [
    { id: '1', name: 'Amina Moussa', phone: '+227 90 12 34 56', language: 'hausa', lastVisit: '2025-09-03' },
    { id: '2', name: 'Ibrahim Sani', phone: '+227 91 23 45 67', language: 'french', lastVisit: '2025-09-01' },
    { id: '3', name: 'Fatima Ali', phone: '+227 92 34 56 78', language: 'hausa', lastVisit: '2025-08-28' },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Simple Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-blue-600">SahaCare Health Management</h1>
            
            <nav className="flex space-x-4">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 rounded font-medium ${
                  activeTab === 'dashboard'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('patients')}
                className={`px-4 py-2 rounded font-medium ${
                  activeTab === 'patients'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                Patients
              </button>
              <button
                onClick={() => setActiveTab('appointments')}
                className={`px-4 py-2 rounded font-medium ${
                  activeTab === 'appointments'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                Appointments
              </button>
            </nav>
            
            <button 
              onClick={() => setLanguage(language === 'french' ? 'hausa' : 'french')}
              className="px-3 py-1 bg-gray-200 rounded text-sm font-medium"
            >
              {language === 'french' ? 'FR' : 'HA'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Stats Cards - Simple Version */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-lg shadow border">
                <h3 className="text-3xl font-bold text-blue-600">24</h3>
                <p className="text-gray-600 mt-2">Appointments Today</p>
                <p className="text-sm text-green-600 mt-1">+12% from yesterday</p>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow border">
                <h3 className="text-3xl font-bold text-green-600">18</h3>
                <p className="text-gray-600 mt-2">Confirmed Patients</p>
                <p className="text-sm text-green-600 mt-1">+5% from yesterday</p>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow border">
                <h3 className="text-3xl font-bold text-yellow-600">3</h3>
                <p className="text-gray-600 mt-2">Waiting Patients</p>
                <p className="text-sm text-gray-500 mt-1">No change</p>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow border">
                <h3 className="text-3xl font-bold text-gray-600">156</h3>
                <p className="text-gray-600 mt-2">Total Patients</p>
                <p className="text-sm text-green-600 mt-1">+8% this month</p>
              </div>
            </div>

            {/* Today's Appointments */}
            <div className="bg-white rounded-lg shadow border">
              <div className="px-6 py-4 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">Today's Schedule</h2>
                  <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                    New Appointment
                  </button>
                </div>
              </div>
              
              <div className="divide-y">
                {todaysAppointments.map((appointment) => (
                  <div key={appointment.id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded flex items-center justify-center">
                          <span className="text-blue-700 font-semibold text-sm">{appointment.time}</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{appointment.patientName}</p>
                          <p className="text-sm text-gray-500">{appointment.service}</p>
                        </div>
                      </div>
                      <div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {appointment.status === 'confirmed' ? 'Confirmed' :
                           appointment.status === 'pending' ? 'Pending' : 'Completed'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Patients */}
            <div className="bg-white rounded-lg shadow border">
              <div className="px-6 py-4 border-b">
                <h2 className="text-xl font-semibold text-gray-900">Recent Patients</h2>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recentPatients.map((patient) => (
                    <div key={patient.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-semibold text-sm">
                            {patient.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{patient.name}</p>
                          <p className="text-sm text-gray-500">{patient.phone}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Language:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          patient.language === 'hausa' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                          {patient.language === 'hausa' ? 'Hausa' : 'French'}
                        </span>
                      </div>
                      {patient.lastVisit && (
                        <p className="text-sm text-gray-500 mt-2">
                          Last visit: {patient.lastVisit}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'patients' && (
          <div className="bg-white rounded-lg shadow border p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Patient Management</h2>
            <div className="mb-4">
              <input 
                type="text"
                placeholder="Search patients (name, phone...)"
                className="w-full max-w-md px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-4">
              {recentPatients.map((patient) => (
                <div key={patient.id} className="flex items-center justify-between p-4 border rounded hover:bg-gray-50">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-semibold">
                        {patient.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{patient.name}</div>
                      <div className="text-sm text-gray-600">{patient.phone}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      patient.language === 'hausa' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {patient.language === 'hausa' ? 'Hausa' : 'French'}
                    </span>
                    <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="bg-white rounded-lg shadow border p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Appointment Management</h2>
              <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                Schedule Appointment
              </button>
            </div>
            
            <div className="mb-6">
              <div className="flex space-x-4">
                <button className="px-4 py-2 bg-blue-100 text-blue-700 rounded font-medium">Today</button>
                <button className="px-4 py-2 text-gray-600 rounded font-medium hover:bg-gray-100">This Week</button>
                <button className="px-4 py-2 text-gray-600 rounded font-medium hover:bg-gray-100">This Month</button>
              </div>
            </div>
            
            <div className="space-y-4">
              {todaysAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-4 border rounded hover:bg-gray-50">
                  <div className="flex items-center space-x-4">
                    <div className="text-sm font-mono text-gray-600 min-w-[4rem]">
                      {appointment.time}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{appointment.patientName}</div>
                      <div className="text-sm text-gray-600">{appointment.service}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {appointment.status === 'confirmed' ? 'Confirmed' :
                       appointment.status === 'pending' ? 'Pending' : 'Completed'}
                    </span>
                    <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default WorkingSahaCare;