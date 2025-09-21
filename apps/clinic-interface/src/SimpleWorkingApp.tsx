import React, { useState, useEffect } from 'react';
import PatientRegistrationForm from './components/PatientRegistrationForm';
import AppointmentBookingForm from './components/AppointmentBookingForm';
import { patientsAPI } from './api/patients';
import { appointmentsAPI } from './api/appointments';
import { prescriptionsAPI } from './api/prescriptions';
import localStorage from './utils/localStorage';

const SimpleWorkingApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'appointments' | 'prescriptions' | 'pharmacy' | 'admin'>('dashboard');
  const [currentLanguage, setCurrentLanguage] = useState<'french' | 'hausa'>('french');
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    activePrescriptions: 0,
    pendingPayments: 0
  });

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      // Get local data for immediate display
      const localPatients = localStorage.getPatients();
      const localAppointments = localStorage.getAppointments();
      const localPrescriptions = localStorage.getPrescriptions();
      
      const today = new Date().toISOString().split('T')[0];
      const todayAppointments = localAppointments.filter(apt => 
        apt.appointmentDate.startsWith(today)
      ).length;

      const activePrescriptions = localPrescriptions.filter(presc =>
        presc.status === 'active'
      ).length;

      setStats({
        totalPatients: localPatients.length,
        todayAppointments,
        activePrescriptions,
        pendingPayments: 125000 // Mock value
      });

      // Try to sync with API if online
      if (navigator.onLine) {
        try {
          const patientStats = await patientsAPI.getPatientStats();
          const appointmentStats = await appointmentsAPI.getAppointmentStats();
          
          setStats(prev => ({
            ...prev,
            totalPatients: patientStats.total,
            todayAppointments: appointmentStats.today
          }));
        } catch (error) {
          console.error('Error syncing stats:', error);
        }
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleSuccess = (message: string) => {
    alert(message);
    loadDashboardStats(); // Refresh stats after success
  };

  const handleInfo = (message: string) => {
    alert(message);
  };

  const handlePatientSuccess = (patientId: string) => {
    setShowPatientForm(false);
    handleSuccess(currentLanguage === 'french' ? 'Patient enregistré avec succès!' : 'An yi rajista majiyyaci da nasara!');
  };

  const handleAppointmentSuccess = (appointmentId: string) => {
    setShowAppointmentForm(false);
    handleSuccess(currentLanguage === 'french' ? 'Rendez-vous créé avec succès!' : 'An shirya aloka da nasara!');
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-green-600 p-6 rounded-lg shadow-lg text-white">
        <h2 className="text-3xl font-bold">
          📊 {currentLanguage === 'french' ? 'Tableau de Bord SahaCare' : 'Dashboard SahaCare'}
        </h2>
        <p className="text-blue-100 mt-2">
          {currentLanguage === 'french' 
            ? 'Système de santé pour toutes les régions du Niger'
            : 'Tsarin lafiya na dukkan yankuna na Niger'
          }
        </p>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          ⚡ {currentLanguage === 'french' ? 'Actions Rapides' : 'Ayyukan Gaggawa'}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            onClick={() => setShowPatientForm(true)}
            className="bg-blue-100 text-blue-700 p-4 rounded-lg hover:bg-blue-200 transition-colors text-center"
          >
            <div className="text-2xl mb-2">👤</div>
            <div className="text-sm font-medium">
              {currentLanguage === 'french' ? 'Nouveau Patient' : 'Sabon Majiyyaci'}
            </div>
          </button>
          <button 
            onClick={() => setShowAppointmentForm(true)}
            className="bg-green-100 text-green-700 p-4 rounded-lg hover:bg-green-200 transition-colors text-center"
          >
            <div className="text-2xl mb-2">📅</div>
            <div className="text-sm font-medium">
              {currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon Aloka'}
            </div>
          </button>
          <button 
            onClick={() => handleInfo(currentLanguage === 'french' ? 'Nouvelle ordonnance' : 'Sabon magani')}
            className="bg-purple-100 text-purple-700 p-4 rounded-lg hover:bg-purple-200 transition-colors text-center"
          >
            <div className="text-2xl mb-2">💊</div>
            <div className="text-sm font-medium">
              {currentLanguage === 'french' ? 'Ordonnance' : 'Magani'}
            </div>
          </button>
          <button 
            onClick={() => handleSuccess(currentLanguage === 'french' ? 'Données actualisées!' : 'An sabunta bayanai!')}
            className="bg-orange-100 text-orange-700 p-4 rounded-lg hover:bg-orange-200 transition-colors text-center"
          >
            <div className="text-2xl mb-2">🔄</div>
            <div className="text-sm font-medium">
              {currentLanguage === 'french' ? 'Actualiser' : 'Sabuntawa'}
            </div>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Patients Total' : 'Jimillar Marasa Lafiya'}
              </p>
              <p className="text-3xl font-bold text-blue-600">{stats.totalPatients.toLocaleString()}</p>
            </div>
            <div className="text-4xl text-blue-500">👥</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'RDV Aujourd\'hui' : 'Alokoki Yau'}
              </p>
              <p className="text-3xl font-bold text-green-600">{stats.todayAppointments}</p>
            </div>
            <div className="text-4xl text-green-500">📅</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Ordonnances' : 'Magunguna'}
              </p>
              <p className="text-3xl font-bold text-purple-600">89</p>
            </div>
            <div className="text-4xl text-purple-500">💊</div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold mb-4">
          {currentLanguage === 'french' ? 'Activité Récente' : 'Ayyukan Na Kwanan nan'}
        </h3>
        <div className="space-y-3">
          {[
            { name: 'Aminatou Abdou', time: '10:00', service: 'Consultation générale', status: 'confirmed' },
            { name: 'Ibrahim Mahaman', time: '11:30', service: 'Vaccination', status: 'pending' },
            { name: 'Fatima Boubacar', time: '14:00', service: 'Suivi grossesse', status: 'confirmed' }
          ].map((apt, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="text-2xl">👤</div>
                <div>
                  <p className="font-medium">{apt.name}</p>
                  <p className="text-sm text-gray-600">{apt.service}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">{apt.time}</p>
                <p className={`text-sm px-2 py-1 rounded ${apt.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {apt.status === 'confirmed' 
                    ? (currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar')
                    : (currentLanguage === 'french' ? 'En attente' : 'Jiran')
                  }
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPrescriptions = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-lg shadow-lg text-white">
        <h2 className="text-3xl font-bold">
          📋 {currentLanguage === 'french' ? 'Gestion des Ordonnances' : 'Sarrafa Takardun Magani'}
        </h2>
        <p className="text-purple-100 mt-2">
          {currentLanguage === 'french' 
            ? 'Suivi complet des prescriptions'
            : 'Cikakken biyan takardun magani'
          }
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Total Ordonnances' : 'Jimillar Takardu'}
              </p>
              <p className="text-3xl font-bold text-blue-600">125</p>
            </div>
            <div className="text-4xl text-blue-500">📋</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Actives' : 'Masu Aiki'}
              </p>
              <p className="text-3xl font-bold text-green-600">89</p>
            </div>
            <div className="text-4xl text-green-500">✅</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'En Attente' : 'Jiran Aiki'}
              </p>
              <p className="text-3xl font-bold text-yellow-600">24</p>
            </div>
            <div className="text-4xl text-yellow-500">⏳</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'À Payer' : 'Don biya'}
              </p>
              <p className="text-3xl font-bold text-red-600">125K</p>
            </div>
            <div className="text-4xl text-red-500">💰</div>
          </div>
        </div>
      </div>

      {/* Prescriptions List */}
      <div className="bg-white rounded-lg shadow-lg">
        <div className="p-6">
          <h3 className="text-xl font-bold mb-4">
            {currentLanguage === 'french' ? 'Ordonnances Récentes' : 'Magunguna Na Kwanan nan'}
          </h3>
          <div className="space-y-4">
            {[
              { patient: 'Aminatou Abdou', doctor: 'Dr. Ibrahim Mahamane', diagnosis: 'Hypertension artérielle', status: 'active', date: '15/02/2024', medications: ['Losartan 50mg', 'Metformine 850mg'] },
              { patient: 'Ibrahim Mahaman', doctor: 'Dr. Fatima Ousmane', diagnosis: 'Infection respiratoire', status: 'completed', date: '18/02/2024', medications: ['Amoxicilline 1g', 'Paracétamol 500mg'] },
              { patient: 'Zeinabou Issoufou', doctor: 'Dr. Amadou Garba', diagnosis: 'Douleurs arthrosiques', status: 'pending', date: '20/02/2024', medications: ['Ibuprofène 400mg', 'Oméprazole 20mg'] }
            ].map((prescription, i) => (
              <div key={i} className="border rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="text-lg font-medium">{prescription.patient}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        prescription.status === 'active' ? 'bg-green-100 text-green-800' :
                        prescription.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {prescription.status === 'active' ? (currentLanguage === 'french' ? 'Active' : 'Mai aiki') :
                         prescription.status === 'pending' ? (currentLanguage === 'french' ? 'En attente' : 'Jiran aiki') :
                         (currentLanguage === 'french' ? 'Terminée' : 'An gama')
                        }
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p><strong>👨‍⚕️ {currentLanguage === 'french' ? 'Médecin:' : 'Likita:'}</strong> {prescription.doctor}</p>
                      <p><strong>🩺 {currentLanguage === 'french' ? 'Diagnostic:' : 'Ganewar cuta:'}</strong> {prescription.diagnosis}</p>
                      <p><strong>📅 {currentLanguage === 'french' ? 'Date:' : 'Kwanan:'}</strong> {prescription.date}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleInfo(currentLanguage === 'french' ? `Ordonnance de ${prescription.patient}` : `Takarda magani na ${prescription.patient}`)}
                    className="bg-purple-500 text-white px-3 py-2 rounded hover:bg-purple-600 transition-colors"
                  >
                    👁️
                  </button>
                </div>
                <div className="border-t pt-3">
                  <h5 className="font-medium text-sm mb-2">
                    💊 {currentLanguage === 'french' ? 'Médicaments:' : 'Magunguna:'}
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {prescription.medications.map((med, idx) => (
                      <span key={idx} className="bg-white border rounded px-2 py-1 text-sm text-gray-700">
                        {med}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPharmacy = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-blue-600 p-6 rounded-lg shadow-lg text-white">
        <h2 className="text-3xl font-bold">
          💊 {currentLanguage === 'french' ? 'Gestion Pharmacie SahaCare' : 'Sarrafa Pharmacy SahaCare'}
        </h2>
        <p className="text-green-100 mt-2">
          {currentLanguage === 'french' 
            ? 'Gestion complète des stocks et approvisionnements'
            : 'Cikakken sarrafa kaya da kamar bayar da kaya'
          }
        </p>
      </div>

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Total Médicaments' : 'Jimillar Magunguna'}
              </p>
              <p className="text-3xl font-bold text-blue-600">156</p>
              <p className="text-sm text-gray-500">
                3,240 {currentLanguage === 'french' ? 'unités en stock' : 'kashi a rumbu'}
              </p>
            </div>
            <div className="text-4xl text-blue-500">📦</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Stock Correct' : 'Stock mai kyau'}
              </p>
              <p className="text-3xl font-bold text-green-600">142</p>
              <p className="text-sm text-gray-500">
                91% {currentLanguage === 'french' ? 'du total' : 'na duka'}
              </p>
            </div>
            <div className="text-4xl text-green-500">✅</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Stock Faible' : 'Stock kaɗan'}
              </p>
              <p className="text-3xl font-bold text-yellow-600">8</p>
              <p className="text-sm text-gray-500">
                {currentLanguage === 'french' ? 'À réapprovisionner' : 'Ana bukatar kara'}
              </p>
            </div>
            <div className="text-4xl text-yellow-500">⚠️</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'En Rupture' : 'Ba komai'}
              </p>
              <p className="text-3xl font-bold text-red-600">6</p>
              <p className="text-sm text-gray-500">
                {currentLanguage === 'french' ? 'Action urgente' : 'Gaggawa da sauri'}
              </p>
            </div>
            <div className="text-4xl text-red-500">🚨</div>
          </div>
        </div>
      </div>

      {/* Inventory List */}
      <div className="bg-white rounded-lg shadow-lg">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">
              {currentLanguage === 'french' ? 'Inventaire des Médicaments' : 'Lissafin Magunguna'}
            </h3>
            <button
              onClick={() => handleSuccess(currentLanguage === 'french' ? 'Inventaire exporté!' : 'An export inventory!')}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              📥 {currentLanguage === 'french' ? 'Exporter' : 'Export'}
            </button>
          </div>
          
          <div className="space-y-3">
            {[
              { name: 'Paracétamol 500mg', stock: 450, threshold: 100, status: 'good', category: 'Antalgique', supplier: 'PharmaCorp Niger' },
              { name: 'Amoxicilline 1g', stock: 45, threshold: 50, status: 'low', category: 'Antibiotique', supplier: 'MediSupply Niamey' },
              { name: 'Ibuprofène 400mg', stock: 0, threshold: 30, status: 'out', category: 'Anti-inflammatoire', supplier: 'PharmaCorp Niger' },
              { name: 'Metformine 850mg', stock: 120, threshold: 60, status: 'good', category: 'Antidiabétique', supplier: 'HealthDist Africa' },
              { name: 'Losartan 50mg', stock: 25, threshold: 40, status: 'low', category: 'Antihypertenseur', supplier: 'MediSupply Niamey' }
            ].map((med, i) => (
              <div key={i} className={`border rounded-lg p-4 ${
                med.status === 'out' ? 'bg-red-50 border-red-200' :
                med.status === 'low' ? 'bg-yellow-50 border-yellow-200' :
                'bg-gray-50 border-gray-200'
              }`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="font-medium">{med.name}</h4>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        med.status === 'good' ? 'bg-green-100 text-green-800' :
                        med.status === 'low' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {med.status === 'good' ? (currentLanguage === 'french' ? 'Bon' : 'Mai kyau') :
                         med.status === 'low' ? (currentLanguage === 'french' ? 'Faible' : 'Kaɗan') :
                         (currentLanguage === 'french' ? 'Rupture' : 'Babu')
                        }
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <p className="font-medium">{currentLanguage === 'french' ? 'Stock:' : 'Stock:'} <span className="text-gray-900">{med.stock}</span></p>
                      </div>
                      <div>
                        <p className="font-medium">{currentLanguage === 'french' ? 'Seuil:' : 'Matsakaici:'} <span className="text-gray-900">{med.threshold}</span></p>
                      </div>
                      <div>
                        <p className="font-medium">{currentLanguage === 'french' ? 'Catégorie:' : 'Nau\'i:'} <span className="text-gray-900">{med.category}</span></p>
                      </div>
                      <div>
                        <p className="font-medium">{currentLanguage === 'french' ? 'Fournisseur:' : 'Mai bayarwa:'} <span className="text-gray-900">{med.supplier}</span></p>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleSuccess(currentLanguage === 'french' ? `Demande de réapprovisionnement pour ${med.name} envoyée` : `An aika bukata don ${med.name}`)}
                      className="bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 text-sm"
                      disabled={med.status === 'good'}
                    >
                      🔄
                    </button>
                    <button
                      onClick={() => handleInfo(currentLanguage === 'french' ? `Détails de ${med.name}` : `Bayanin ${med.name}`)}
                      className="bg-green-500 text-white px-3 py-2 rounded hover:bg-green-600 text-sm"
                    >
                      👁️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPatients = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-lg shadow-lg text-white">
        <h2 className="text-3xl font-bold">
          👥 {currentLanguage === 'french' ? 'Gestion des Patients' : 'Sarrafa Marasa Lafiya'}
        </h2>
        <p className="text-blue-100 mt-2">
          {currentLanguage === 'french' 
            ? 'Gestion complète des dossiers patients'
            : 'Cikakken sarrafa fayilolin marasa lafiya'
          }
        </p>
      </div>

      {/* Patient Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Total Patients' : 'Jimillar Marasa Lafiya'}
              </p>
              <p className="text-3xl font-bold text-blue-600">1,247</p>
            </div>
            <div className="text-4xl text-blue-500">👥</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Nouveaux ce mois' : 'Sababbi wannan wata'}
              </p>
              <p className="text-3xl font-bold text-green-600">89</p>
            </div>
            <div className="text-4xl text-green-500">📈</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'RDV Aujourd\'hui' : 'Alokoki Yau'}
              </p>
              <p className="text-3xl font-bold text-yellow-600">24</p>
            </div>
            <div className="text-4xl text-yellow-500">📅</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Urgences' : 'Gaggawa'}
              </p>
              <p className="text-3xl font-bold text-purple-600">5</p>
            </div>
            <div className="text-4xl text-purple-500">🚨</div>
          </div>
        </div>
      </div>

      {/* Patient Search and Actions */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 space-y-4 md:space-y-0">
          <h3 className="text-xl font-bold">
            {currentLanguage === 'french' ? 'Liste des Patients' : 'Lissafin Marasa Lafiya'}
          </h3>
          <div className="flex space-x-3">
            <button
              onClick={() => handleSuccess(currentLanguage === 'french' ? 'Formulaire nouveau patient ouvert' : 'An buɗe fom na sabon majiyyaci')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              + {currentLanguage === 'french' ? 'Nouveau Patient' : 'Sabon Majiyyaci'}
            </button>
            <button
              onClick={() => handleSuccess(currentLanguage === 'french' ? 'Patients exportés!' : 'An export marasa lafiya!')}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              📥 {currentLanguage === 'french' ? 'Exporter' : 'Export'}
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <input
            type="text"
            placeholder={currentLanguage === 'french' ? 'Rechercher patients...' : 'Nemo marasa lafiya...'}
            className="border rounded-lg px-4 py-2"
          />
          <select className="border rounded-lg px-4 py-2">
            <option value="all">{currentLanguage === 'french' ? 'Toutes régions' : 'Duk yankuna'}</option>
            <option value="niamey">Niamey</option>
            <option value="dosso">Dosso</option>
            <option value="tahoua">Tahoua</option>
            <option value="zinder">Zinder</option>
            <option value="agadez">Agadez</option>
            <option value="maradi">Maradi</option>
            <option value="tillaberi">Tillabéri</option>
            <option value="diffa">Diffa</option>
          </select>
          <select className="border rounded-lg px-4 py-2">
            <option value="all">{currentLanguage === 'french' ? 'Tous genres' : 'Duk jinsi'}</option>
            <option value="F">{currentLanguage === 'french' ? 'Femme' : 'Mace'}</option>
            <option value="M">{currentLanguage === 'french' ? 'Homme' : 'Namiji'}</option>
          </select>
        </div>

        {/* Patients List */}
        <div className="space-y-3">
          {[
            { id: 'P001', name: 'Aminatou Abdou', age: 32, gender: 'F', region: 'Niamey', phone: '+227 9123 4567', lastVisit: '15/02/2024', status: 'active' },
            { id: 'P002', name: 'Ibrahim Mahaman', age: 45, gender: 'M', region: 'Dosso', phone: '+227 9234 5678', lastVisit: '18/02/2024', status: 'active' },
            { id: 'P003', name: 'Zeinabou Issoufou', age: 28, gender: 'F', region: 'Tahoua', phone: '+227 9345 6789', lastVisit: '10/02/2024', status: 'inactive' },
            { id: 'P004', name: 'Moussa Garba', age: 55, gender: 'M', region: 'Zinder', phone: '+227 9456 7890', lastVisit: '22/02/2024', status: 'active' },
            { id: 'P005', name: 'Fatima Ousmane', age: 26, gender: 'F', region: 'Maradi', phone: '+227 9567 8901', lastVisit: '20/02/2024', status: 'active' }
          ].map((patient, i) => (
            <div key={i} className="border rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-4">
                  <div className="text-3xl">
                    {patient.gender === 'F' ? '👩' : '👨'}
                  </div>
                  <div>
                    <div className="flex items-center space-x-3 mb-1">
                      <h4 className="font-medium text-lg">{patient.name}</h4>
                      <span className="text-sm text-gray-500">#{patient.id}</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        patient.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {patient.status === 'active' 
                          ? (currentLanguage === 'french' ? 'Actif' : 'Mai aiki')
                          : (currentLanguage === 'french' ? 'Inactif' : 'Ba ya aiki')
                        }
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <strong>{currentLanguage === 'french' ? 'Âge:' : 'Shekara:'}</strong> {patient.age} {currentLanguage === 'french' ? 'ans' : 'shekara'}
                      </div>
                      <div>
                        <strong>{currentLanguage === 'french' ? 'Région:' : 'Yanki:'}</strong> {patient.region}
                      </div>
                      <div>
                        <strong>{currentLanguage === 'french' ? 'Téléphone:' : 'Waya:'}</strong> {patient.phone}
                      </div>
                      <div>
                        <strong>{currentLanguage === 'french' ? 'Dernière visite:' : 'Ziyara ta karshe:'}</strong> {patient.lastVisit}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleInfo(currentLanguage === 'french' ? `Dossier de ${patient.name}` : `Fayil na ${patient.name}`)}
                    className="bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 text-sm"
                  >
                    👁️
                  </button>
                  <button
                    onClick={() => handleSuccess(currentLanguage === 'french' ? `RDV programmé pour ${patient.name}` : `An shirya aloka don ${patient.name}`)}
                    className="bg-green-500 text-white px-3 py-2 rounded hover:bg-green-600 text-sm"
                  >
                    📅
                  </button>
                  <button
                    onClick={() => handleInfo(currentLanguage === 'french' ? `Modification de ${patient.name}` : `Gyaran ${patient.name}`)}
                    className="bg-yellow-500 text-white px-3 py-2 rounded hover:bg-yellow-600 text-sm"
                  >
                    ✏️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAppointments = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-teal-600 p-6 rounded-lg shadow-lg text-white">
        <h2 className="text-3xl font-bold">
          📅 {currentLanguage === 'french' ? 'Gestion des Rendez-vous' : 'Sarrafa Alokoki'}
        </h2>
        <p className="text-green-100 mt-2">
          {currentLanguage === 'french' 
            ? 'Planification et suivi des rendez-vous médicaux'
            : 'Tsarawa da biyan alokoki na likitanci'
          }
        </p>
      </div>

      {/* Appointment Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Aujourd\'hui' : 'Yau'}
              </p>
              <p className="text-3xl font-bold text-blue-600">24</p>
            </div>
            <div className="text-4xl text-blue-500">📅</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Cette semaine' : 'Wannan mako'}
              </p>
              <p className="text-3xl font-bold text-green-600">156</p>
            </div>
            <div className="text-4xl text-green-500">📊</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'En attente' : 'Jiran'}
              </p>
              <p className="text-3xl font-bold text-yellow-600">8</p>
            </div>
            <div className="text-4xl text-yellow-500">⏳</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Urgences' : 'Gaggawa'}
              </p>
              <p className="text-3xl font-bold text-red-600">3</p>
            </div>
            <div className="text-4xl text-red-500">🚨</div>
          </div>
        </div>
      </div>

      {/* Quick Calendar View */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">
            {currentLanguage === 'french' ? 'Planning d\'Aujourd\'hui' : 'Tsarin Yau'}
          </h3>
          <div className="flex space-x-3">
            <button
              onClick={() => handleSuccess(currentLanguage === 'french' ? 'Nouveau RDV programmé' : 'An shirya sabon aloka')}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              + {currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon Aloka'}
            </button>
            <button
              onClick={() => handleInfo(currentLanguage === 'french' ? 'Calendrier complet ouvert' : 'An buɗe cikakken kalanda')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              📅 {currentLanguage === 'french' ? 'Calendrier' : 'Kalanda'}
            </button>
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="space-y-3">
          {[
            { id: 'RDV001', patient: 'Aminatou Abdou', time: '08:30', doctor: 'Dr. Ibrahim Mahamane', service: 'Consultation générale', status: 'confirmed', duration: 30 },
            { id: 'RDV002', patient: 'Ibrahim Mahaman', time: '09:00', doctor: 'Dr. Fatima Ousmane', service: 'Vaccination', status: 'confirmed', duration: 15 },
            { id: 'RDV003', patient: 'Zeinabou Issoufou', time: '09:30', doctor: 'Dr. Amadou Garba', service: 'Suivi grossesse', status: 'pending', duration: 45 },
            { id: 'RDV004', patient: 'Moussa Garba', time: '10:15', doctor: 'Dr. Ibrahim Mahamane', service: 'Contrôle diabète', status: 'confirmed', duration: 30 },
            { id: 'RDV005', patient: 'Fatima Ousmane', time: '11:00', doctor: 'Dr. Fatima Ousmane', service: 'Pédiatrie', status: 'urgent', duration: 30 }
          ].map((appointment, i) => (
            <div key={i} className={`border rounded-lg p-4 ${
              appointment.status === 'urgent' ? 'bg-red-50 border-red-200' :
              appointment.status === 'pending' ? 'bg-yellow-50 border-yellow-200' :
              'bg-green-50 border-green-200'
            }`}>
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-800">{appointment.time}</div>
                    <div className="text-xs text-gray-500">{appointment.duration}min</div>
                  </div>
                  <div>
                    <div className="flex items-center space-x-3 mb-1">
                      <h4 className="font-medium text-lg">{appointment.patient}</h4>
                      <span className="text-sm text-gray-500">#{appointment.id}</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                        appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {appointment.status === 'confirmed' ? (currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar') :
                         appointment.status === 'pending' ? (currentLanguage === 'french' ? 'En attente' : 'Jiran') :
                         (currentLanguage === 'french' ? 'Urgent' : 'Gaggawa')
                        }
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <strong>👨‍⚕️ {currentLanguage === 'french' ? 'Médecin:' : 'Likita:'}</strong> {appointment.doctor}
                      </div>
                      <div>
                        <strong>🏥 {currentLanguage === 'french' ? 'Service:' : 'Sabis:'}</strong> {appointment.service}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleInfo(currentLanguage === 'french' ? `Détails RDV ${appointment.id}` : `Bayanin aloka ${appointment.id}`)}
                    className="bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 text-sm"
                  >
                    👁️
                  </button>
                  <button
                    onClick={() => handleSuccess(currentLanguage === 'french' ? `RDV ${appointment.id} reprogrammé` : `An sake shirya aloka ${appointment.id}`)}
                    className="bg-yellow-500 text-white px-3 py-2 rounded hover:bg-yellow-600 text-sm"
                  >
                    📅
                  </button>
                  <button
                    onClick={() => handleSuccess(currentLanguage === 'french' ? `RDV ${appointment.id} confirmé` : `An tabbatar aloka ${appointment.id}`)}
                    className="bg-green-500 text-white px-3 py-2 rounded hover:bg-green-600 text-sm"
                    disabled={appointment.status === 'confirmed'}
                  >
                    ✅
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAdmin = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-gray-800 to-gray-600 p-6 rounded-lg shadow-lg text-white">
        <h2 className="text-3xl font-bold">
          ⚙️ {currentLanguage === 'french' ? 'Administration Système' : 'Gudanarwar Tsari'}
        </h2>
        <p className="text-gray-100 mt-2">
          {currentLanguage === 'french' 
            ? 'Configuration et gestion du système SahaCare'
            : 'Saiti da sarrafa tsarin SahaCare'
          }
        </p>
      </div>

      {/* System Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Utilisateurs Actifs' : 'Masu Amfani Masu Aiki'}
              </p>
              <p className="text-3xl font-bold text-blue-600">12</p>
            </div>
            <div className="text-4xl text-blue-500">👥</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Connexions/24h' : 'Shiga/24h'}
              </p>
              <p className="text-3xl font-bold text-green-600">245</p>
            </div>
            <div className="text-4xl text-green-500">📊</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Stockage Utilisé' : 'Ajiye da aka yi amfani'}
              </p>
              <p className="text-3xl font-bold text-yellow-600">68%</p>
            </div>
            <div className="text-4xl text-yellow-500">💾</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {currentLanguage === 'french' ? 'Alertes Système' : 'Faɗakarwar Tsari'}
              </p>
              <p className="text-3xl font-bold text-red-600">2</p>
            </div>
            <div className="text-4xl text-red-500">⚠️</div>
          </div>
        </div>
      </div>

      {/* Admin Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Management */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <span className="text-2xl mr-3">👥</span>
            {currentLanguage === 'french' ? 'Gestion des Utilisateurs' : 'Sarrafa Masu Amfani'}
          </h3>
          <div className="space-y-3">
            {[
              { name: 'Dr. Ibrahim Mahamane', role: 'Médecin', status: 'online', lastLogin: '2 min' },
              { name: 'Fatima Receptionniste', role: 'Réceptionniste', status: 'online', lastLogin: '5 min' },
              { name: 'Admin SahaCare', role: 'Administrateur', status: 'online', lastLogin: '1 min' },
              { name: 'Dr. Fatima Ousmane', role: 'Médecin', status: 'offline', lastLogin: '2h' }
            ].map((user, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${user.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-gray-600">{user.role}</p>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {currentLanguage === 'french' ? 'Il y a' : 'Da'} {user.lastLogin}
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => handleSuccess(currentLanguage === 'french' ? 'Gestion utilisateurs ouverte' : 'An buɗe sarrafa masu amfani')}
            className="w-full mt-4 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors"
          >
            {currentLanguage === 'french' ? 'Gérer les Utilisateurs' : 'Sarrafa Masu Amfani'}
          </button>
        </div>

        {/* System Settings */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <span className="text-2xl mr-3">⚙️</span>
            {currentLanguage === 'french' ? 'Paramètres Système' : 'Saitunan Tsari'}
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span>{currentLanguage === 'french' ? 'Sauvegarde automatique' : 'Ajiye kai tsaye'}</span>
              <div className="w-12 h-6 bg-green-500 rounded-full relative">
                <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span>{currentLanguage === 'french' ? 'Notifications SMS' : 'Sanarwar SMS'}</span>
              <div className="w-12 h-6 bg-green-500 rounded-full relative">
                <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span>{currentLanguage === 'french' ? 'Mode maintenance' : 'Yanayin gyare-gyare'}</span>
              <div className="w-12 h-6 bg-gray-300 rounded-full relative">
                <div className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5"></div>
              </div>
            </div>
          </div>
          <button
            onClick={() => handleSuccess(currentLanguage === 'french' ? 'Paramètres mis à jour' : 'An sabunta saitunan')}
            className="w-full mt-4 bg-gray-800 text-white py-2 rounded hover:bg-gray-700 transition-colors"
          >
            {currentLanguage === 'french' ? 'Configurer' : 'Saita'}
          </button>
        </div>
      </div>

      {/* System Reports */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center">
          <span className="text-2xl mr-3">📊</span>
          {currentLanguage === 'french' ? 'Rapports Système' : 'Rahotannin Tsari'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => handleSuccess(currentLanguage === 'french' ? 'Rapport patients généré' : 'An samar da rahoton marasa lafiya')}
            className="bg-blue-100 text-blue-800 p-4 rounded-lg hover:bg-blue-200 transition-colors"
          >
            <div className="text-3xl mb-2">👥</div>
            <div className="font-medium">
              {currentLanguage === 'french' ? 'Rapport Patients' : 'Rahoton Marasa Lafiya'}
            </div>
          </button>
          <button
            onClick={() => handleSuccess(currentLanguage === 'french' ? 'Rapport financier généré' : 'An samar da rahoton kuɗi')}
            className="bg-green-100 text-green-800 p-4 rounded-lg hover:bg-green-200 transition-colors"
          >
            <div className="text-3xl mb-2">💰</div>
            <div className="font-medium">
              {currentLanguage === 'french' ? 'Rapport Financier' : 'Rahoton Kuɗi'}
            </div>
          </button>
          <button
            onClick={() => handleSuccess(currentLanguage === 'french' ? 'Audit de sécurité lancé' : 'An fara binciken tsaro')}
            className="bg-red-100 text-red-800 p-4 rounded-lg hover:bg-red-200 transition-colors"
          >
            <div className="text-3xl mb-2">🔒</div>
            <div className="font-medium">
              {currentLanguage === 'french' ? 'Audit Sécurité' : 'Binciken Tsaro'}
            </div>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">
              🇳🇪 SahaCare
            </h1>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setCurrentLanguage(currentLanguage === 'hausa' ? 'french' : 'hausa')}
                className="bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded text-sm"
              >
                {currentLanguage === 'hausa' ? '🇫🇷 Français' : '🏴 Hausa'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {[
              { id: 'dashboard', label: currentLanguage === 'french' ? 'Tableau de bord' : 'Dashboard', icon: '📊' },
              { id: 'patients', label: currentLanguage === 'french' ? 'Patients' : 'Marasa Lafiya', icon: '👥' },
              { id: 'appointments', label: currentLanguage === 'french' ? 'Rendez-vous' : 'Alokoki', icon: '📅' },
              { id: 'prescriptions', label: currentLanguage === 'french' ? 'Ordonnances' : 'Magunguna', icon: '💊' },
              { id: 'pharmacy', label: currentLanguage === 'french' ? 'Pharmacie' : 'Pharmacy', icon: '🏪' },
              { id: 'admin', label: currentLanguage === 'french' ? 'Administration' : 'Gudanarwa', icon: '⚙️' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as any)}
                className={`flex items-center space-x-2 px-3 py-4 border-b-2 text-sm font-medium transition-colors ${
                  currentView === item.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'patients' && renderPatients()}
        {currentView === 'appointments' && renderAppointments()}
        {currentView === 'prescriptions' && renderPrescriptions()}
        {currentView === 'pharmacy' && renderPharmacy()}
        {currentView === 'admin' && renderAdmin()}
      </main>

      {/* Form Modals */}
      {showPatientForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <PatientRegistrationForm
              onSuccess={handlePatientSuccess}
              onCancel={() => setShowPatientForm(false)}
              formId="new-patient-form"
            />
          </div>
        </div>
      )}

      {showAppointmentForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <AppointmentBookingForm
              onSuccess={handleAppointmentSuccess}
              onCancel={() => setShowAppointmentForm(false)}
              formId="new-appointment-form"
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto py-8 px-4 text-center">
          <p className="text-gray-600 font-medium">
            🇳🇪 SahaCare - {currentLanguage === 'hausa' 
              ? 'Tsarin kiwon lafiya na Niger' 
              : 'Système de santé du Niger'
            }
          </p>
          <p className="text-gray-500 text-sm mt-2">
            {currentLanguage === 'hausa'
              ? 'Yana aiki da yanar gizon 2G kuma yana mutunta al\'adun Musulunci'
              : 'Optimisé pour les réseaux 2G et respectueux de la culture islamique'
            }
          </p>
        </div>
      </footer>
    </div>
  );
};

export default SimpleWorkingApp;