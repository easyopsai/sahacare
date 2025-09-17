import React from 'react';

const SimpleTestApp: React.FC = () => {
  return (
    <div className="min-h-screen bg-blue-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-blue-900 mb-8">
          🏥 SahaCare Test - Ultra Modern Design
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-blue-200">
            <h3 className="text-2xl font-bold text-blue-700">24</h3>
            <p className="text-blue-600">Appointments Today</p>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-green-200">
            <h3 className="text-2xl font-bold text-green-700">18</h3>
            <p className="text-green-600">Confirmed Patients</p>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-yellow-200">
            <h3 className="text-2xl font-bold text-yellow-700">3</h3>
            <p className="text-yellow-600">Waiting</p>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-700">156</h3>
            <p className="text-gray-600">Total Patients</p>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Today's Schedule</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">09:00</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Amina Moussa</p>
                  <p className="text-gray-600">General Consultation</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                Confirmed
              </span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-xl">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">09:30</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Ibrahim Sani</p>
                  <p className="text-gray-600">Pediatrics</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                Pending
              </span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">10:00</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Fatima Ali</p>
                  <p className="text-gray-600">Antenatal Care</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                Confirmed
              </span>
            </div>
          </div>
        </div>
        
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Patients</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold text-sm">AM</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Amina Moussa</p>
                  <p className="text-sm text-gray-500">+227 90 12 34 56</p>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Language:</span>
                <span className="px-2 py-1 bg-orange-100 text-orange-600 rounded-full font-medium">Hausa</span>
              </div>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold text-sm">IS</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Ibrahim Sani</p>
                  <p className="text-sm text-gray-500">+227 91 23 45 67</p>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Language:</span>
                <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded-full font-medium">Français</span>
              </div>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold text-sm">FA</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Fatima Ali</p>
                  <p className="text-sm text-gray-500">+227 92 34 56 78</p>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Language:</span>
                <span className="px-2 py-1 bg-orange-100 text-orange-600 rounded-full font-medium">Hausa</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleTestApp;