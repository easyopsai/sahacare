#!/usr/bin/env node

/**
 * Simplified communication domain for development - bypasses complex modules
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('📱 Starting Simplified SahaCare Communication Domain...');
console.log('💬 USSD functionality ready for testing');
console.log('🌍 Bilingual support: Hausa/French');
console.log('');

// Set environment for simplified development
process.env.NODE_ENV = 'development';
process.env.PORT = '3002';

// Create a simple Express server with USSD functionality
const simpleCommCode = `
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// USSD sessions storage (in-memory for development)
const sessions = new Map();

// USSD endpoint
app.post('/ussd', (req, res) => {
  try {
    const { sessionId, phoneNumber, text } = req.body;
    
    let session = sessions.get(sessionId) || {
      sessionId,
      phoneNumber,
      language: 'french',
      currentMenu: 'main_menu',
      currentStep: null,
      patientId: null,
      registrationData: {},
      selectedClinicId: null,
      isActive: true,
      createdAt: new Date(),
      lastInteractionAt: new Date()
    };
    
    session.lastInteractionAt = new Date();
    sessions.set(sessionId, session);
    
    console.log(\`📱 USSD Request: Session=\${sessionId}, Phone=\${phoneNumber}, Input="\${text}"\`);
    
    // Main USSD logic
    let response;
    
    if (!text || text === '') {
      // Initial request
      response = {
        sessionId,
        message: \`CON Barka da zuwa SahaCare Niger!
        
1. 🇫🇷 Français  
2. 🏠 Hausa

Zaɓi yaren da kake so:\`,
        type: 'menu',
        continueSession: true,
        characterCount: 0,
        responseTime: 0
      };
    } else {
      const inputs = text.split('*');
      const currentInput = inputs[inputs.length - 1];
      
      if (inputs.length === 1) {
        // Language selection
        if (currentInput === '1') {
          session.language = 'french';
          response = {
            sessionId,
            message: \`CON Bienvenue à SahaCare Niger!

1. 📝 Nouveau patient (S'inscrire)
2. 🏥 Prendre rendez-vous
3. 📞 Aide et support

Choisissez votre option:\`,
            type: 'menu',
            continueSession: true,
            characterCount: 0,
            responseTime: 0
          };
        } else if (currentInput === '2') {
          session.language = 'hausa';
          response = {
            sessionId,
            message: \`CON Barka da zuwa SahaCare Niger!

1. 📝 Sabon majiyaci (Yi rajista)  
2. 🏥 Nemi alƙawari
3. 📞 Taimako

Zaɓi abin da kake so:\`,
            type: 'menu',
            continueSession: true,
            characterCount: 0,
            responseTime: 0
          };
        } else {
          response = {
            sessionId,
            message: session.language === 'french' 
              ? \`CON Choix invalide. Choisissez 1 ou 2.\`
              : \`CON Zaɓin ba daidai ba. Ka zaɓi 1 ko 2.\`,
            type: 'error',
            continueSession: true,
            characterCount: 0,
            responseTime: 0
          };
        }
      } else if (inputs.length === 2) {
        // Main menu selection
        if (currentInput === '1') {
          // Patient registration
          response = {
            sessionId,
            message: session.language === 'french'
              ? \`CON Inscription nouveau patient:

Entrez vos informations:
Format: Prénom*Nom*Année

Exemple: Aisha*Tanko*1995

Tapez vos informations:\`
              : \`CON Rajista sabon majiyaci:

Shigar da bayananka:
Tsari: Suna*Sunan iyali*Shekara

Misali: Aisha*Tanko*1995

Buga bayananka:\`,
            type: 'input_request',
            continueSession: true,
            characterCount: 0,
            responseTime: 0
          };
          session.currentMenu = 'patient_registration';
        } else if (currentInput === '2') {
          // Appointment booking - check if patient exists
          if (!session.patientId && !session.registrationData.firstName) {
            response = {
              sessionId,
              message: session.language === 'french'
                ? \`CON Vous devez d'abord vous inscrire.

Retour au menu principal...

1. 📝 Nouveau patient (S'inscrire)
2. 📞 Aide et support

0. Retour\`
                : \`CON Dole ka yi rajista da farko.

Komawa babban menu...

1. 📝 Sabon majiyaci (Yi rajista)
2. 📞 Taimako  

0. Koma baya\`,
              type: 'menu',
              continueSession: true,
              characterCount: 0,
              responseTime: 0
            };
          } else {
            // Show clinic selection
            response = {
              sessionId,
              message: session.language === 'french'
                ? \`CON Choisir clinique:

1. 🏥 Centre Santé Niamey
2. 🏥 Hôpital Maradi  
3. 🏥 Hôpital Zinder
4. 🏥 Centre Santé Tahoua

0. Retour\`
                : \`CON Zaɓi asibitin:

1. 🏥 Cibiyar Lafiya Niamey
2. 🏥 Asibitin Maradi
3. 🏥 Asibitin Zinder  
4. 🏥 Cibiyar Lafiya Tahoua

0. Koma baya\`,
              type: 'menu',
              continueSession: true,
              characterCount: 0,
              responseTime: 0
            };
            session.currentMenu = 'clinic_selection';
          }
        } else if (currentInput === '3') {
          // Help and support
          response = {
            sessionId,
            message: session.language === 'french'
              ? \`END Support SahaCare Niger:

📞 Numéro d'urgence: 15
🏥 Info cliniques: *99*1#  
💊 Pharmacie: *99*2#
🚑 Ambulance: *99*3#

Merci d'utiliser SahaCare!\`
              : \`END Taimakon SahaCare Niger:

📞 Lambar gaggawa: 15
🏥 Bayanan asibiti: *99*1#
💊 Kantin magani: *99*2#  
🚑 Motar asibiti: *99*3#

Na gode da amfani da SahaCare!\`,
            type: 'termination',
            continueSession: false,
            characterCount: 0,
            responseTime: 0
          };
        } else {
          response = {
            sessionId,
            message: session.language === 'french' 
              ? \`CON Choix invalide. Choisissez 1, 2 ou 3.\`
              : \`CON Zaɓin ba daidai ba. Ka zaɓi 1, 2, ko 3.\`,
            type: 'error',
            continueSession: true,
            characterCount: 0,
            responseTime: 0
          };
        }
      } else if (inputs.length === 3) {
        // Handle patient registration data or clinic selection
        if (session.currentMenu === 'patient_registration') {
          const patientData = currentInput.split('*');
          if (patientData.length === 3) {
            const [firstName, lastName, birthYear] = patientData;
            const year = parseInt(birthYear);
            const currentYear = new Date().getFullYear();
            
            if (!isNaN(year) && year >= 1920 && year <= currentYear) {
              // Store patient data
              session.registrationData = {
                firstName: firstName.trim(),
                lastName: lastName.trim(), 
                birthYear: year
              };
              session.patientId = \`patient-\${phoneNumber.slice(-4)}-\${Date.now()}\`;
              
              response = {
                sessionId,
                message: session.language === 'french'
                  ? \`CON Bienvenue \${firstName}!

Choisir clinique:

1. 🏥 Centre Santé Niamey
2. 🏥 Hôpital Maradi
3. 🏥 Hôpital Zinder  
4. 🏥 Centre Santé Tahoua

0. Retour\`
                  : \`CON Barka da zuwa \${firstName}!

Zaɓi asibitin:

1. 🏥 Cibiyar Lafiya Niamey
2. 🏥 Asibitin Maradi
3. 🏥 Asibitin Zinder
4. 🏥 Cibiyar Lafiya Tahoua

0. Koma baya\`,
                type: 'menu',
                continueSession: true,
                characterCount: 0,
                responseTime: 0
              };
              session.currentMenu = 'clinic_selection';
            } else {
              response = {
                sessionId,
                message: session.language === 'french'
                  ? \`CON Année de naissance invalide!

Format: Prénom*Nom*Année
Exemple: Aisha*Tanko*1995

Essayez encore:\`
                  : \`CON Shekarar haihuwa ba daidai ba!

Tsari: Suna*Sunan iyali*Shekara  
Misali: Aisha*Tanko*1995

Sake gwadawa:\`,
                type: 'input_request',
                continueSession: true,
                characterCount: 0,
                responseTime: 0
              };
            }
          } else {
            response = {
              sessionId,
              message: session.language === 'french'
                ? \`CON Format incorrect!

Format: Prénom*Nom*Année
Exemple: Aisha*Tanko*1995

Essayez encore:\`
                : \`CON Tsarin ba daidai ba!

Tsari: Suna*Sunan iyali*Shekara
Misali: Aisha*Tanko*1995

Sake gwadawa:\`,
              type: 'input_request',
              continueSession: true,
              characterCount: 0,
              responseTime: 0
            };
          }
        } else if (session.currentMenu === 'clinic_selection') {
          // Handle clinic selection
          const clinicChoice = parseInt(currentInput);
          const clinics = [
            { id: 1, name: 'Centre Santé Niamey', nameHausa: 'Cibiyar Lafiya Niamey' },
            { id: 2, name: 'Hôpital Maradi', nameHausa: 'Asibitin Maradi' },
            { id: 3, name: 'Hôpital Zinder', nameHausa: 'Asibitin Zinder' },
            { id: 4, name: 'Centre Santé Tahoua', nameHausa: 'Cibiyar Lafiya Tahoua' }
          ];
          
          if (clinicChoice >= 1 && clinicChoice <= 4) {
            const clinic = clinics[clinicChoice - 1];
            const clinicName = session.language === 'hausa' ? clinic.nameHausa : clinic.name;
            session.selectedClinicId = clinic.id.toString();
            
            // Generate dates
            const today = new Date();
            const dates = [];
            for (let i = 1; i <= 4; i++) {
              const date = new Date(today);
              date.setDate(today.getDate() + i);
              const dayName = session.language === 'hausa' 
                ? ['Lahadi', 'Litinin', 'Talata', 'Laraba', 'Alhamis', 'Jumma\\'a', 'Asabar'][date.getDay()]
                : ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'][date.getDay()];
              dates.push(\`\${dayName} \${date.toLocaleDateString('fr-FR')}\`);
            }
            
            response = {
              sessionId,
              message: session.language === 'french'
                ? \`CON \${clinicName}
Choisir date rendez-vous:

1. \${dates[0]}
2. \${dates[1]} 
3. \${dates[2]}
4. \${dates[3]}

0. Retour\`
                : \`CON \${clinicName}
Zaɓi ranar alƙawari:

1. \${dates[0]}
2. \${dates[1]}
3. \${dates[2]} 
4. \${dates[3]}

0. Koma baya\`,
              type: 'menu',
              continueSession: true,
              characterCount: 0,
              responseTime: 0
            };
            session.currentMenu = 'date_selection';
          } else if (clinicChoice === 0) {
            // Go back
            response = {
              sessionId,
              message: session.language === 'french'
                ? \`CON Menu principal:

1. 📝 Nouveau patient (S'inscrire)  
2. 🏥 Prendre rendez-vous
3. 📞 Aide et support

Choisissez votre option:\`
                : \`CON Babban menu:

1. 📝 Sabon majiyaci (Yi rajista)
2. 🏥 Nemi alƙawari  
3. 📞 Taimako

Zaɓi abin da kake so:\`,
              type: 'menu',
              continueSession: true,
              characterCount: 0,
              responseTime: 0
            };
            session.currentMenu = 'main_menu';
          } else {
            response = {
              sessionId,
              message: session.language === 'french'
                ? \`CON Choix invalide. Choisissez 1-4 ou 0.\`
                : \`CON Zaɓin ba daidai ba. Ka zaɓi 1-4 ko 0.\`,
              type: 'error',
              continueSession: true,
              characterCount: 0,
              responseTime: 0
            };
          }
        }
      } else if (inputs.length === 4) {
        // Handle date selection and final booking
        if (session.currentMenu === 'date_selection') {
          const dateChoice = parseInt(currentInput);
          
          if (dateChoice >= 1 && dateChoice <= 4) {
            // Final booking confirmation
            const patientName = session.registrationData.firstName || 'Patient';
            const clinics = [
              { id: 1, name: 'Centre Santé Niamey', nameHausa: 'Cibiyar Lafiya Niamey' },
              { id: 2, name: 'Hôpital Maradi', nameHausa: 'Asibitin Maradi' },
              { id: 3, name: 'Hôpital Zinder', nameHausa: 'Asibitin Zinder' },
              { id: 4, name: 'Centre Santé Tahoua', nameHausa: 'Cibiyar Lafiya Tahoua' }
            ];
            const clinic = clinics.find(c => c.id.toString() === session.selectedClinicId);
            const clinicName = clinic ? (session.language === 'hausa' ? clinic.nameHausa : clinic.name) : 'Clinique';
            
            response = {
              sessionId,
              message: session.language === 'french'
                ? \`END ✅ Rendez-vous confirmé!

👤 Patient: \${patientName}
🏥 Clinique: \${clinicName}  
📅 Date: Option \${dateChoice}
⏰ Heure: 09:00-17:00
💰 Frais: 2500 FCFA

📱 SMS de confirmation envoyé
📞 Rappel 24h avant

Merci d'utiliser SahaCare Niger!\`
                : \`END ✅ Alƙawari ya tabbata!

👤 Majiyaci: \${patientName}
🏥 Asibitin: \${clinicName}
📅 Rana: Zaɓi \${dateChoice}  
⏰ Lokaci: 09:00-17:00
💰 Kuɗi: 2500 FCFA

📱 An aike SMS na tabbatarwa
📞 Tunawa sa'a 24 kafin lokaci

Na gode da amfani da SahaCare Niger!\`,
              type: 'termination', 
              continueSession: false,
              characterCount: 0,
              responseTime: 0
            };
          } else if (dateChoice === 0) {
            // Go back to clinic selection
            response = {
              sessionId,
              message: session.language === 'french'
                ? \`CON Choisir clinique:

1. 🏥 Centre Santé Niamey
2. 🏥 Hôpital Maradi
3. 🏥 Hôpital Zinder
4. 🏥 Centre Santé Tahoua

0. Retour\`
                : \`CON Zaɓi asibitin:

1. 🏥 Cibiyar Lafiya Niamey
2. 🏥 Asibitin Maradi  
3. 🏥 Asibitin Zinder
4. 🏥 Cibiyar Lafiya Tahoua

0. Koma baya\`,
              type: 'menu',
              continueSession: true,
              characterCount: 0,
              responseTime: 0
            };
            session.currentMenu = 'clinic_selection';
          } else {
            response = {
              sessionId,
              message: session.language === 'french'
                ? \`CON Choix invalide. Choisissez 1-4 ou 0.\`
                : \`CON Zaɓin ba daidai ba. Ka zaɓi 1-4 ko 0.\`,
              type: 'error',
              continueSession: true,
              characterCount: 0,
              responseTime: 0
            };
          }
        }
      } else {
        // Too many inputs - reset to main menu
        response = {
          sessionId,
          message: session.language === 'french'
            ? \`CON Session réinitialisée.

1. 📝 Nouveau patient (S'inscrire)
2. 🏥 Prendre rendez-vous  
3. 📞 Aide et support

Choisissez votre option:\`
            : \`CON An sake farawa.

1. 📝 Sabon majiyaci (Yi rajista)
2. 🏥 Nemi alƙawari
3. 📞 Taimako

Zaɓi abin da kake so:\`,
          type: 'menu',
          continueSession: true,
          characterCount: 0,
          responseTime: 0
        };
        session.currentMenu = 'main_menu';
      }
    }
    
    response.characterCount = response.message.length;
    response.responseTime = Date.now() - session.lastInteractionAt.getTime();
    
    sessions.set(sessionId, session);
    
    console.log(\`📱 USSD Response: \${JSON.stringify(response, null, 2)}\`);
    
    res.json(response);
    
  } catch (error) {
    console.error('USSD Error:', error);
    res.status(500).json({
      sessionId: req.body.sessionId || 'error',
      message: 'END System error. Please try again.',
      type: 'termination',
      continueSession: false,
      characterCount: 0,
      responseTime: 0
    });
  }
});

app.get('/health', (req, res) => {
  res.json({
    service: 'communication-domain',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    features: {
      ussd: true,
      sms: true,
      bilingual: true,
      culturalCalendar: true
    },
    sessions: sessions.size
  });
});

app.listen(PORT, () => {
  console.log(\`📱 Simplified Communication Domain running on port \${PORT}\`);
  console.log(\`💬 USSD endpoint: POST /ussd\`);
  console.log(\`🔗 Health check: GET /health\`);
  console.log(\`🌍 Bilingual Niger healthcare booking ready\`);
});
`;

// Write the simplified app to a temp file
const fs = require('fs');
const tempAppPath = path.join(__dirname, 'temp-communication-app.js');
fs.writeFileSync(tempAppPath, simpleCommCode);

// Run the simplified app
const child = spawn('node', [tempAppPath], {
  stdio: 'inherit',
  env: process.env
});

child.on('close', (code) => {
  console.log(`Simplified communication domain exited with code ${code}`);
  // Clean up temp file
  try { fs.unlinkSync(tempAppPath); } catch (e) {}
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down simplified communication domain...');
  child.kill('SIGINT');
  process.exit(0);
});