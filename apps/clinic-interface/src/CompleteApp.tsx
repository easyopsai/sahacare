import React, { useState } from 'react';

const CompleteApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'appointments' | 'ussd' | 'payments' | 'admin' | 'prescriptions' | 'pharmacy' | 'reports' | 'settings'>('dashboard');
  const [currentLanguage, setCurrentLanguage] = useState<'french' | 'hausa'>('french');
  const [ussdActive, setUssdActive] = useState(false);
  const [ussdScreen, setUssdScreen] = useState('');

  const texts = {
    french: {
      dashboard: 'Tableau de bord',
      patients: 'Patients',
      appointments: 'Rendez-vous',
      ussd: 'USSD',
      payments: 'Paiements',
      admin: 'Administration',
      prescriptions: 'Ordonnances',
      pharmacy: 'Pharmacie',
      reports: 'Rapports',
      settings: 'Paramètres',
      
      welcome: '🏥 Bienvenue sur SahaCare',
      ussdWelcome: '🏥 Bienvenue sur SahaCare!\n\nChoisissez votre service:\n1. Prendre RDV\n2. Voir mes RDV\n3. Informations\n0. Quitter',
      ussdAppointment: '📅 Prendre RDV\n\n1. Consultation générale\n2. Consultation pédiatrique\n3. Gynécologie\n4. Cardiologie\n5. Vaccination\n6. Urgence\n9. Retour\n0. Quitter',
      ussdSuccess: '✅ SUCCÈS!\n\nRDV créé!\nToken: RDV1234\n\nMerci d\'utiliser SahaCare!'
    },
    hausa: {
      dashboard: 'Dashboard',
      patients: 'Marauta',
      appointments: 'Aloka',
      ussd: 'USSD',
      payments: 'Biyan Kuɗi',
      admin: 'Gudanarwa',
      prescriptions: 'Magani',
      pharmacy: 'Magunguna',
      reports: 'Rahotanni',
      settings: 'Saituna',
      
      welcome: '🏥 Barka da zuwa SahaCare',
      ussdWelcome: '🏥 Barka da zuwa SahaCare!\n\nZaɓi abin da kuke bukata:\n1. Ajiye Aloka\n2. Duba Aloka\n3. Bayani\n0. Fita',
      ussdAppointment: '📅 Ajiye Aloka\n\n1. Dubawa ta yau da kullum\n2. Dubawa ta yara\n3. Gynecology\n4. Zuciya\n5. Rigakafi\n6. Gaggawa\n9. Komawa\n0. Fita',
      ussdSuccess: '✅ NASARA!\n\nAloka an kirkira!\nLamba: RDV1234\n\nGodiya da amfani da SahaCare!'
    }
  };

  const startUSSD = () => {
    setUssdActive(true);
    setUssdScreen(texts[currentLanguage].ussdWelcome);
  };

  const processUSSD = (input: string) => {
    if (input === '0') {
      setUssdActive(false);
      return;
    }
    
    if (input === '1') {
      setUssdScreen(texts[currentLanguage].ussdAppointment);
    } else if (input === '2') {
      setUssdScreen("Fonctionnalité en développement\n\n9. Retour\n0. Quitter");
    } else if (input === '9') {
      setUssdScreen(texts[currentLanguage].ussdWelcome);
    } else if (input === '3') {
      setUssdScreen(texts[currentLanguage].ussdSuccess);
      setTimeout(() => setUssdActive(false), 3000);
    } else {
      setUssdScreen(texts[currentLanguage].ussdWelcome);
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="text-3xl mb-2">📅</div>
          <h3 className="font-bold text-blue-900 text-sm">{texts[currentLanguage].appointments}</h3>
          <p className="text-2xl font-bold text-blue-700">24</p>
          <p className="text-xs text-blue-600">Aujourd'hui</p>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="text-3xl mb-2">👥</div>
          <h3 className="font-bold text-green-900 text-sm">{texts[currentLanguage].patients}</h3>
          <p className="text-2xl font-bold text-green-700">1,247</p>
          <p className="text-xs text-green-600">Total</p>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <div className="text-3xl mb-2">💳</div>
          <h3 className="font-bold text-purple-900 text-sm">{texts[currentLanguage].payments}</h3>
          <p className="text-2xl font-bold text-purple-700">850K</p>
          <p className="text-xs text-purple-600">CFA ce mois</p>
        </div>
        
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <div className="text-3xl mb-2">📊</div>
          <h3 className="font-bold text-yellow-900 text-sm">{texts[currentLanguage].reports}</h3>
          <p className="text-2xl font-bold text-yellow-700">98%</p>
          <p className="text-xs text-yellow-600">Satisfaction</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold mb-4">Prochains rendez-vous</h3>
        <div className="space-y-3">
          {[
            { name: 'Aminatou Abdou', time: '10:00', service: 'Consultation générale', status: 'Confirmé' },
            { name: 'Ibrahim Mahaman', time: '11:30', service: 'Vaccination', status: 'Confirmé' },
            { name: 'Fatima Boubacar', time: '14:00', service: 'Suivi grossesse', status: 'En attente' },
            { name: 'Moussa Touré', time: '15:30', service: 'Consultation pédiatrique', status: 'Confirmé' },
            { name: 'Aicha Ibrahim', time: '16:00', service: 'Contrôle post-op', status: 'Confirmé' }
          ].map((apt, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 text-sm">👤</span>
                </div>
                <div>
                  <p className="font-medium text-sm">{apt.name}</p>
                  <p className="text-xs text-gray-600">{apt.service}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-sm">{apt.time}</p>
                <p className={`text-xs ${apt.status === 'Confirmé' ? 'text-green-600' : 'text-yellow-600'}`}>
                  {apt.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPatients = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold">Gestion des patients</h3>
          <button className="bg-blue-600 text-white px-4 py-2 rounded text-sm">
            + Nouveau patient
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <input 
              type="text" 
              placeholder="Rechercher un patient..."
              className="w-full p-2 border border-gray-300 rounded text-sm"
            />
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <select className="w-full p-2 border border-gray-300 rounded text-sm">
              <option>Tous les départements</option>
              <option>Médecine générale</option>
              <option>Pédiatrie</option>
              <option>Gynécologie</option>
              <option>Urgences</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {[
            { id: 'P001', name: 'Aminatou Abdou', age: 28, phone: '+227 1234 5678', lastVisit: '2025-08-30', status: 'Actif' },
            { id: 'P002', name: 'Ibrahim Mahaman', age: 35, phone: '+227 2345 6789', lastVisit: '2025-08-29', status: 'Actif' },
            { id: 'P003', name: 'Fatima Boubacar', age: 24, phone: '+227 3456 7890', lastVisit: '2025-08-28', status: 'Enceinte' },
            { id: 'P004', name: 'Moussa Touré', age: 42, phone: '+227 4567 8901', lastVisit: '2025-08-27', status: 'Actif' },
            { id: 'P005', name: 'Aicha Ibrahim', age: 31, phone: '+227 5678 9012', lastVisit: '2025-08-26', status: 'Post-op' },
            { id: 'P006', name: 'Oumar Seydou', age: 19, phone: '+227 6789 0123', lastVisit: '2025-08-25', status: 'Actif' }
          ].map((patient) => (
            <div key={patient.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600">👤</span>
                </div>
                <div>
                  <p className="font-medium">{patient.name}</p>
                  <p className="text-sm text-gray-600">{patient.age} ans • {patient.phone}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{patient.id}</p>
                <p className="text-xs text-gray-500">Dernière visite: {patient.lastVisit}</p>
                <p className={`text-xs font-medium ${
                  patient.status === 'Actif' ? 'text-green-600' :
                  patient.status === 'Enceinte' ? 'text-purple-600' :
                  patient.status === 'Post-op' ? 'text-blue-600' : 'text-gray-600'
                }`}>
                  {patient.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAppointments = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold">Gestion des rendez-vous</h3>
          <div className="flex space-x-2">
            <button className="bg-blue-600 text-white px-4 py-2 rounded text-sm">
              + Nouveau RDV
            </button>
            <button className="bg-green-600 text-white px-4 py-2 rounded text-sm">
              📊 Planning
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <p className="text-2xl font-bold text-green-700">18</p>
            <p className="text-sm text-green-600">Confirmés</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg text-center">
            <p className="text-2xl font-bold text-yellow-700">4</p>
            <p className="text-sm text-yellow-600">En attente</p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg text-center">
            <p className="text-2xl font-bold text-red-700">2</p>
            <p className="text-sm text-red-600">Annulés</p>
          </div>
        </div>

        <div className="space-y-3">
          {[
            { id: 'R001', patient: 'Aminatou Abdou', date: '2025-08-31', time: '10:00', service: 'Consultation générale', status: 'Confirmé', payment: 'Payé' },
            { id: 'R002', patient: 'Ibrahim Mahaman', date: '2025-08-31', time: '11:30', service: 'Vaccination', status: 'Confirmé', payment: 'Payé' },
            { id: 'R003', patient: 'Fatima Boubacar', date: '2025-08-31', time: '14:00', service: 'Suivi grossesse', status: 'En attente', payment: 'Non payé' },
            { id: 'R004', patient: 'Moussa Touré', date: '2025-08-31', time: '15:30', service: 'Consultation pédiatrique', status: 'Confirmé', payment: 'Payé' },
            { id: 'R005', patient: 'Aicha Ibrahim', date: '2025-08-31', time: '16:00', service: 'Contrôle post-op', status: 'Confirmé', payment: 'Payé' }
          ].map((rdv) => (
            <div key={rdv.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600">📅</span>
                </div>
                <div>
                  <p className="font-medium">{rdv.patient}</p>
                  <p className="text-sm text-gray-600">{rdv.service}</p>
                  <p className="text-xs text-gray-500">{rdv.date} • {rdv.time}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-medium ${
                  rdv.status === 'Confirmé' ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {rdv.status}
                </p>
                <p className={`text-xs ${
                  rdv.payment === 'Payé' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {rdv.payment}
                </p>
                <div className="flex space-x-1 mt-1">
                  <button className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Modifier</button>
                  <button className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">Annuler</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderUSSD = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold mb-4">USSD Gateway Testing</h3>
        <p className="text-gray-600 mb-6">
          Testez le système de rendez-vous *99# pour les téléphones mobiles
        </p>
        
        {!ussdActive ? (
          <div className="text-center">
            <button 
              onClick={startUSSD}
              className="bg-green-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-green-700"
            >
              📱 Démarrer Session USSD
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-gray-900 text-green-400 font-mono p-4 rounded-lg">
              <div className="text-center text-yellow-400 mb-2">
                📱 *99# USSD Session Active
              </div>
              <div className="whitespace-pre-line text-center text-sm">
                {ussdScreen}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[1,2,3,4,5,6,7,8,9,'*',0,'#'].map(key => (
                <button
                  key={key}
                  onClick={() => processUSSD(key.toString())}
                  className="aspect-square bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-lg text-lg font-bold"
                >
                  {key}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setUssdScreen('')}
                className="py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded"
              >
                Effacer
              </button>
              <button
                onClick={() => processUSSD(ussdScreen.slice(-1))}
                className="py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded"
              >
                Envoyer
              </button>
              <button
                onClick={() => setUssdActive(false)}
                className="py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded"
              >
                Terminer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderPayments = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold mb-4">Gestion des Paiements</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-red-50 p-6 rounded-lg">
            <h4 className="font-bold text-red-900 mb-2">📱 Airtel Money</h4>
            <p className="text-sm text-red-700 mb-4">Payer avec Airtel Money</p>
            <div className="space-y-2">
              <input type="number" placeholder="Montant (CFA)" className="w-full p-2 border rounded" />
              <input type="tel" placeholder="Numéro Airtel Money" className="w-full p-2 border rounded" />
              <button className="w-full bg-red-600 text-white py-2 rounded">Payer</button>
            </div>
          </div>
          
          <div className="bg-blue-50 p-6 rounded-lg">
            <h4 className="font-bold text-blue-900 mb-2">📱 Moov Money</h4>
            <p className="text-sm text-blue-700 mb-4">Payer avec Moov Money</p>
            <div className="space-y-2">
              <input type="number" placeholder="Montant (CFA)" className="w-full p-2 border rounded" />
              <input type="tel" placeholder="Numéro Moov Money" className="w-full p-2 border rounded" />
              <button className="w-full bg-blue-600 text-white py-2 rounded">Payer</button>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold">Transactions récentes</h4>
          {[
            { id: 'T001', patient: 'Aminatou Abdou', amount: '2500 CFA', method: 'Airtel Money', date: '2025-08-31 09:15', status: 'Succès' },
            { id: 'T002', patient: 'Ibrahim Mahaman', amount: '3000 CFA', method: 'Moov Money', date: '2025-08-31 08:45', status: 'Succès' },
            { id: 'T003', patient: 'Fatima Boubacar', amount: '3500 CFA', method: 'Airtel Money', date: '2025-08-30 16:20', status: 'Succès' },
            { id: 'T004', patient: 'Moussa Touré', amount: '2500 CFA', method: 'Moov Money', date: '2025-08-30 14:10', status: 'Échoué' }
          ].map((trans) => (
            <div key={trans.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600">💳</span>
                </div>
                <div>
                  <p className="font-medium">{trans.patient}</p>
                  <p className="text-sm text-gray-600">{trans.method}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">{trans.amount}</p>
                <p className="text-xs text-gray-500">{trans.date}</p>
                <p className={`text-xs font-medium ${trans.status === 'Succès' ? 'text-green-600' : 'text-red-600'}`}>
                  {trans.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAdmin = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold mb-4">Administration</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <div className="text-3xl mb-2">💰</div>
            <h4 className="font-bold text-blue-900">Tarifs</h4>
            <p className="text-sm text-blue-600">Gérer les prix</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <div className="text-3xl mb-2">🏥</div>
            <h4 className="font-bold text-green-900">Pharmacies</h4>
            <p className="text-sm text-green-600">Gestion stocks</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg text-center">
            <div className="text-3xl mb-2">👨‍💼</div>
            <h4 className="font-bold text-purple-900">Personnel</h4>
            <p className="text-sm text-purple-600">Gérer le staff</p>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-bold">Tarifs des services</h4>
          <div className="space-y-2">
            {[
              { service: 'Consultation générale', price: '2500 CFA' },
              { service: 'Consultation pédiatrique', price: '3000 CFA' },
              { service: 'Suivi grossesse', price: '3500 CFA' },
              { service: 'Vaccination', price: '1500 CFA' },
              { service: 'Urgence', price: '5000 CFA' },
              { service: 'Consultation spécialisée', price: '4000 CFA' }
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="font-medium">{item.service}</span>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-green-600">{item.price}</span>
                  <button className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Modifier</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPrescriptions = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold">Gestion des Ordonnances</h3>
          <button className="bg-blue-600 text-white px-4 py-2 rounded text-sm">
            + Nouvelle ordonnance
          </button>
        </div>

        <div className="space-y-4">
          {[
            { id: 'ORD001', patient: 'Aminatou Abdou', doctor: 'Dr. Konaté', date: '2025-08-30', status: 'Active', items: ['Paracétamol 500mg', 'Amoxicilline 1g'] },
            { id: 'ORD002', patient: 'Ibrahim Mahaman', doctor: 'Dr. Touré', date: '2025-08-29', status: 'Complétée', items: ['Vitamine C', 'Multivitamines'] },
            { id: 'ORD003', patient: 'Fatima Boubacar', doctor: 'Dr. Seydou', date: '2025-08-28', status: 'Active', items: ['Acide folique', 'Fer'] }
          ].map((prescription) => (
            <div key={prescription.id} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-bold">{prescription.patient}</h4>
                  <p className="text-sm text-gray-600">Dr. {prescription.doctor} • {prescription.date}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  prescription.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {prescription.status}
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">Médicaments:</p>
                <ul className="text-sm text-gray-600">
                  {prescription.items.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="flex space-x-2 mt-3">
                <button className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Voir détails</button>
                <button className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Pharmacie</button>
                <button className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">Imprimer</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPharmacy = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold">Gestion de Pharmacie</h3>
          <button className="bg-blue-600 text-white px-4 py-2 rounded text-sm">
            + Ajouter médicament
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-bold text-green-900 mb-2">📊 Stock Total</h4>
            <p className="text-3xl font-bold text-green-700">1,247</p>
            <p className="text-sm text-green-600">Produits en stock</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h4 className="font-bold text-yellow-900 mb-2">⚠️ Stock Bas</h4>
            <p className="text-3xl font-bold text-yellow-700">23</p>
            <p className="text-sm text-yellow-600">Produits à réapprovisionner</p>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold">Inventaire des médicaments</h4>
          {[
            { name: 'Paracétamol 500mg', stock: 450, threshold: 100, status: 'Bon' },
            { name: 'Amoxicilline 1g', stock: 23, threshold: 50, status: 'Bas' },
            { name: 'Vitamine C', stock: 120, threshold: 80, status: 'Bon' },
            { name: 'Ibuprofène 400mg', stock: 89, threshold: 100, status: 'Bas' },
            { name: 'Acide folique 5mg', stock: 200, threshold: 50, status: 'Bon' }
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600">💊</span>
                </div>
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-600">Seuil: {item.threshold}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">{item.stock} unités</p>
                <p className={`text-xs font-medium ${
                  item.status === 'Bon' ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {item.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderReports = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold mb-6">Rapports et Analytics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <p className="text-2xl font-bold text-blue-700">156</p>
            <p className="text-sm text-blue-600">RDV ce mois</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <p className="text-2xl font-bold text-green-700">98%</p>
            <p className="text-sm text-green-600">Taux de satisfaction</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg text-center">
            <p className="text-2xl font-bold text-purple-700">2.1M</p>
            <p className="text-sm text-purple-600">Revenus (CFA)</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg text-center">
            <p className="text-2xl font-bold text-yellow-700">4.2</p>
            <p className="text-sm text-yellow-600">Note moyenne</p>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-bold">Rapports disponibles</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h5 className="font-bold mb-2">📊 Rapport mensuel</h5>
              <p className="text-sm text-gray-600 mb-3">Activités et statistiques du mois</p>
              <button className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded">Télécharger PDF</button>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h5 className="font-bold mb-2">💰 Rapport financier</h5>
              <p className="text-sm text-gray-600 mb-3">Revenus et paiements</p>
              <button className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded">Télécharger Excel</button>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h5 className="font-bold mb-2">👥 Rapport patients</h5>
              <p className="text-sm text-gray-600 mb-3">Démographie et fréquentation</p>
              <button className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded">Télécharger PDF</button>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h5 className="font-bold mb-2">📱 Rapport USSD</h5>
              <p className="text-sm text-gray-600 mb-3">Utilisation du service *99#</p>
              <button className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1 rounded">Télécharger CSV</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold mb-6">Paramètres Système</h3>
        
        <div className="space-y-6">
          <div>
            <h4 className="font-bold mb-3">🌐 Configuration générale</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span>Langue par défaut</span>
                <select className="p-2 border rounded">
                  <option>Français</option>
                  <option>Hausa</option>
                </select>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span>Fuseau horaire</span>
                <span className="font-medium">Africa/Niamey</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span>Devise</span>
                <span className="font-medium">CFA (XOF)</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-3">📱 Paramètres USSD</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span>Shortcode USSD</span>
                <span className="font-medium">*99#</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span>Timeout session (secondes)</span>
                <input type="number" defaultValue="120" className="p-2 border rounded w-20" />
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span>Crédits SMS restants</span>
                <span className="font-medium text-green-600">15,420</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-3">💳 Paramètres de paiement</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span>Airtel Money activé</span>
                <input type="checkbox" defaultChecked className="w-4 h-4" />
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span>Moov Money activé</span>
                <input type="checkbox" defaultChecked className="w-4 h-4" />
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span>Montant maximum par transaction</span>
                <input type="number" defaultValue="100000" className="p-2 border rounded w-24" />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button className="bg-blue-600 text-white px-6 py-2 rounded">
              Sauvegarder les paramètres
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard': return renderDashboard();
      case 'patients': return renderPatients();
      case 'appointments': return renderAppointments();
      case 'ussd': return renderUSSD();
      case 'payments': return renderPayments();
      case 'admin': return renderAdmin();
      case 'prescriptions': return renderPrescriptions();
      case 'pharmacy': return renderPharmacy();
      case 'reports': return renderReports();
      case 'settings': return renderSettings();
      default: return renderDashboard();
    }
  };

  const navItems = [
    { id: 'dashboard', label: texts[currentLanguage].dashboard, icon: '📊' },
    { id: 'patients', label: texts[currentLanguage].patients, icon: '👥' },
    { id: 'appointments', label: texts[currentLanguage].appointments, icon: '📅' },
    { id: 'ussd', label: texts[currentLanguage].ussd, icon: '📱' },
    { id: 'payments', label: texts[currentLanguage].payments, icon: '💳' },
    { id: 'prescriptions', label: texts[currentLanguage].prescriptions, icon: '💊' },
    { id: 'pharmacy', label: texts[currentLanguage].pharmacy, icon: '🏥' },
    { id: 'admin', label: texts[currentLanguage].admin, icon: '⚙️' },
    { id: 'reports', label: texts[currentLanguage].reports, icon: '📈' },
    { id: 'settings', label: texts[currentLanguage].settings, icon: '🔧' }
  ];

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <header style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '64px' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937' }}>
                🇳🇪 SahaCare
              </h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ 
                  display: 'inlineFlex', 
                  alignItems: 'center', 
                  padding: '0.25rem 0.5rem', 
                  borderRadius: '9999px', 
                  fontSize: '0.75rem', 
                  fontWeight: 'medium',
                  backgroundColor: '#dcfce7',
                  color: '#166534'
                }}>
                  🟢 En ligne
                </span>
              </div>
              <button
                onClick={() => setCurrentLanguage(currentLanguage === 'french' ? 'hausa' : 'french')}
                style={{ 
                  padding: '0.25rem 0.75rem', 
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  backgroundColor: '#dbeafe',
                  color: '#1e40af',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {currentLanguage === 'french' ? '🏴 Hausa' : '🇫🇷 Français'}
              </button>
              <div style={{ position: 'relative' }}>
                <button style={{ 
                  padding: '0.5rem', 
                  color: '#6b7280',
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: '0.375rem'
                }}>
                  🔔
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1rem' }}>
          <div style={{ display: 'flex', overflowX: 'auto', gap: '0.25rem' }}>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as any)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0.75rem 1rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  borderRadius: '0.375rem',
                  border: 'none',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  backgroundColor: currentView === item.id ? '#dbeafe' : 'transparent',
                  color: currentView === item.id ? '#1e40af' : '#6b7280',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (currentView !== item.id) {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentView !== item.id) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <span style={{ marginRight: '0.5rem' }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' }}>
        {renderContent()}
      </main>

      {/* Footer */}
      <footer style={{ backgroundColor: 'white', borderTop: '1px solid #e5e7eb', marginTop: '3rem' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#4b5563', fontWeight: '500', marginBottom: '0.5rem' }}>
              🇳🇪 SahaCare - {currentLanguage === 'hausa' 
                ? 'Tsarin kiwon lafiya na Niger' 
                : 'Système de santé du Niger'
              }
            </p>
            <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
              {currentLanguage === 'hausa'
                ? 'Yana aiki da yanar gizon 2G kuma yana mutunta al\'adun Musulunci'
                : 'Optimisé pour les réseaux 2G et respectueux de la culture islamique'
              }
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CompleteApp;