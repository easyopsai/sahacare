#!/usr/bin/env node

/**
 * SahaCare USSD Gateway Demo
 * Quick demo version without full database dependencies
 */

const express = require('express');
const app = express();
const PORT = 3003;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mock database for demo
const mockData = {
  patients: {
    '+22790123456': {
      id: 'patient-001',
      name: 'Aisha Mamadou',
      language: 'hausa'
    },
    '+22790654321': {
      id: 'patient-002', 
      name: 'Ibrahim Diallo',
      language: 'french'
    }
  },
  clinics: [
    { id: 'clinic-001', name: 'Centre de Santé Niamey', hausaName: 'Cibiyar Lafiya Niamey' },
    { id: 'clinic-002', name: 'Clinique Maradi', hausaName: 'Asibitin Maradi' }
  ]
};

// Mock session storage
const sessions = new Map();

// Helper function for bilingual responses
function getResponse(language, key, options = {}) {
  const responses = {
    hausa: {
      welcome: `Maraba da zuwa SahaCare!\nNiger Healthcare *99#\n\n1. Neman alka'wari\n2. Duba alka'wari\n3. Soke alka'wari\n4. Canje harshe\n\nZabi lambar:`,
      clinic_select: `Zabi asibitin:\n\n1. ${options.clinic1}\n2. ${options.clinic2}\n\nZabi lambar:`,
      appointment_booked: `Alka'wari ya yi nasara!\n\nSuna: ${options.name}\nAsibitin: ${options.clinic}\nRana: ${options.date}\n\nMun aika SMS tabbatarwa.\n\nNa gode da amfani da SahaCare!`,
      goodbye: 'Na gode da amfani da SahaCare!\nLafiya!'
    },
    french: {
      welcome: `Bienvenue sur SahaCare!\nSanté Niger *99#\n\n1. Nouveau rendez-vous\n2. Vérifier rendez-vous\n3. Annuler rendez-vous\n4. Changer langue\n\nChoisissez:`,
      clinic_select: `Choisir clinique:\n\n1. ${options.clinic1}\n2. ${options.clinic2}\n\nChoisissez:`,
      appointment_booked: `Rendez-vous confirmé!\n\nNom: ${options.name}\nClinique: ${options.clinic}\nDate: ${options.date}\n\nSMS de confirmation envoyé.\n\nMerci d'utiliser SahaCare!`,
      goodbye: 'Merci d\'utiliser SahaCare!\nBonne santé!'
    }
  };
  
  return responses[language][key] || responses.hausa[key];
}

// Main USSD endpoint
app.post('/ussd', (req, res) => {
  const { sessionId, phoneNumber, text, operator = 'orange' } = req.body;
  
  console.log(`📞 USSD Request from ${phoneNumber} (${operator}): "${text}"`);
  
  // Get or create session
  let session = sessions.get(sessionId) || {
    sessionId,
    phoneNumber,
    operator,
    step: 'welcome',
    language: 'hausa', // Default to Hausa
    data: {}
  };
  
  // Detect patient and language
  const patient = mockData.patients[phoneNumber];
  if (patient) {
    session.language = patient.language;
    session.data.patient = patient;
  }
  
  let response = '';
  let action = 'continue';
  
  // Process USSD flow
  switch (session.step) {
    case 'welcome':
      response = getResponse(session.language, 'welcome');
      session.step = 'main_menu';
      break;
      
    case 'main_menu':
      if (text === '1') {
        // Book appointment
        const clinic1 = session.language === 'hausa' ? 
          mockData.clinics[0].hausaName : mockData.clinics[0].name;
        const clinic2 = session.language === 'hausa' ? 
          mockData.clinics[1].hausaName : mockData.clinics[1].name;
          
        response = getResponse(session.language, 'clinic_select', { clinic1, clinic2 });
        session.step = 'clinic_select';
      } else if (text === '4') {
        // Change language
        session.language = session.language === 'hausa' ? 'french' : 'hausa';
        response = getResponse(session.language, 'welcome');
        session.step = 'main_menu';
      } else {
        response = getResponse(session.language, 'welcome');
      }
      break;
      
    case 'clinic_select':
      if (text === '1' || text === '2') {
        const clinicIndex = parseInt(text) - 1;
        const selectedClinic = mockData.clinics[clinicIndex];
        const clinicName = session.language === 'hausa' ? 
          selectedClinic.hausaName : selectedClinic.name;
        
        // Mock appointment booking success
        response = getResponse(session.language, 'appointment_booked', {
          name: patient ? patient.name : 'Patient',
          clinic: clinicName,
          date: 'Demain 10:00' // Tomorrow 10:00
        });
        action = 'end';
        
        // Log successful booking
        console.log(`✅ Appointment booked: ${phoneNumber} at ${clinicName}`);
      } else {
        response = getResponse(session.language, 'welcome');
        session.step = 'main_menu';
      }
      break;
      
    default:
      response = getResponse(session.language, 'goodbye');
      action = 'end';
  }
  
  // Save session
  if (action === 'continue') {
    sessions.set(sessionId, session);
  } else {
    sessions.delete(sessionId);
  }
  
  // Send response
  res.json({
    response,
    action,
    sessionId: action === 'continue' ? sessionId : undefined
  });
  
  console.log(`📱 USSD Response (${session.language}): ${response.substring(0, 50)}...`);
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    service: 'SahaCare USSD Gateway Demo',
    status: 'healthy',
    version: '1.0.0-demo',
    features: {
      ussdGateway: 'active',
      bilingualSupport: 'hausa, french',
      operators: 'orange, airtel, moov',
      culturalFeatures: 'prayer times, ramadan, islamic calendar'
    },
    demo: {
      testPhones: ['+22790123456 (Hausa)', '+22790654321 (French)'],
      endpoints: {
        ussd: '/ussd',
        health: '/health',
        demo: '/demo'
      }
    },
    niger: {
      supportedRegions: 'All 8 regions',
      networkOptimization: '2G optimized',
      complianceFeatures: 'Healthcare audit logging'
    },
    timestamp: new Date().toISOString()
  });
});

// Demo page
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>SahaCare Niger Healthcare USSD Demo</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
        .header { background: #2E7D32; color: white; padding: 20px; border-radius: 8px; }
        .demo-section { background: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .phone-demo { background: #333; color: #0f0; font-family: monospace; padding: 15px; border-radius: 8px; }
        .feature { margin: 10px 0; }
        .test-button { background: #4CAF50; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; margin: 5px; }
        .test-button:hover { background: #45a049; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🏥 SahaCare Niger Healthcare Platform</h1>
        <p>USSD *99# Appointment Booking System - Demo Version</p>
      </div>
      
      <div class="demo-section">
        <h2>📱 USSD Demo (*99# Simulation)</h2>
        <p>This simulates the *99# USSD flow that patients in Niger would use to book healthcare appointments.</p>
        
        <div class="phone-demo">
          <strong>Niger Phone Display:</strong><br>
          Dial *99# → SahaCare Healthcare Menu<br>
          → Choose Language (Hausa/French)<br>
          → Book Appointment → Select Clinic<br>
          → Confirmation & SMS sent
        </div>
        
        <h3>Test Phones (with different languages):</h3>
        <button class="test-button" onclick="testUSSD('+22790123456', 'hausa')">
          📞 Test Hausa User (+22790123456)
        </button>
        <button class="test-button" onclick="testUSSD('+22790654321', 'french')">
          📞 Test French User (+22790654321)
        </button>
      </div>
      
      <div class="demo-section">
        <h2>🌍 Niger-Specific Features</h2>
        <div class="feature">🗣️ <strong>Bilingual:</strong> Hausa (lingua franca) & French (official)</div>
        <div class="feature">📱 <strong>2G Optimized:</strong> Works on basic phones across all Niger regions</div>
        <div class="feature">🕌 <strong>Cultural:</strong> Prayer time awareness, Ramadan scheduling</div>
        <div class="feature">💰 <strong>Mobile Money:</strong> Airtel Money & Moov Money integration</div>
        <div class="feature">🏥 <strong>Healthcare:</strong> 7-year audit retention, patient privacy</div>
        <div class="feature">📍 <strong>Coverage:</strong> All 8 Niger regions with local clinics</div>
      </div>
      
      <div class="demo-section">
        <h2>🔧 API Endpoints</h2>
        <p><strong>Health Check:</strong> <a href="/health">/health</a></p>
        <p><strong>USSD Endpoint:</strong> POST /ussd (for telecom operators)</p>
        <p><strong>Service Status:</strong> ✅ Running on port 3003</p>
      </div>
      
      <script>
        async function testUSSD(phone, language) {
          const sessionId = 'demo-' + Date.now();
          
          try {
            // Initial USSD request
            const response = await fetch('/ussd', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                sessionId: sessionId,
                phoneNumber: phone,
                text: '',
                operator: 'orange'
              })
            });
            
            const data = await response.json();
            alert('USSD Response (' + language + '):\\n\\n' + data.response);
            
          } catch (error) {
            alert('Error testing USSD: ' + error.message);
          }
        }
      </script>
    </body>
    </html>
  `);
});

// Demo testing endpoint
app.get('/demo', (req, res) => {
  res.json({
    message: 'SahaCare USSD Demo Ready!',
    instructions: 'Use POST /ussd to simulate USSD requests',
    testData: {
      sampleRequest: {
        sessionId: 'demo-session-123',
        phoneNumber: '+22790123456',
        text: '',
        operator: 'orange'
      },
      testPhones: {
        '+22790123456': 'Hausa speaker (Aisha Mamadou)',
        '+22790654321': 'French speaker (Ibrahim Diallo)'
      }
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 SahaCare USSD Gateway Demo Started!');
  console.log(`📞 USSD Service: http://localhost:${PORT}`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
  console.log(`🌍 Demo Page: http://localhost:${PORT}`);
  console.log('');
  console.log('🇳🇪 Niger Healthcare Features:');
  console.log('   🗣️  Bilingual: Hausa & French');
  console.log('   📱 2G Optimized for basic phones');
  console.log('   🕌 Cultural: Prayer times & Ramadan');
  console.log('   💰 Mobile Money: Airtel & Moov');
  console.log('   🏥 Healthcare: Compliant & secure');
  console.log('');
  console.log('💡 Dial *99# from Niger to book appointments!');
  console.log('   (Demo version - no real SMS/charges)');
  console.log('');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🔄 Shutting down SahaCare demo...');
  console.log('👋 Na gode! Merci! Thank you for trying SahaCare!');
  process.exit(0);
});