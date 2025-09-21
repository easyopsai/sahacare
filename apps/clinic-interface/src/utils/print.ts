import { Patient } from '../api/patients';
import { Appointment } from '../api/appointments';
import { Prescription } from '../api/prescriptions';

export interface PrintOptions {
  title?: string;
  orientation?: 'portrait' | 'landscape';
  showHeader?: boolean;
  showFooter?: boolean;
  logo?: string;
  clinicInfo?: {
    name: string;
    address: string;
    phone: string;
    email: string;
  };
}

class PrintManager {
  private defaultOptions: PrintOptions = {
    title: 'Document SahaCare',
    orientation: 'portrait',
    showHeader: true,
    showFooter: true,
    clinicInfo: {
      name: 'Centre de Santé SahaCare',
      address: 'Niamey, Niger',
      phone: '+227 XX XX XX XX',
      email: 'contact@sahacare.ne'
    }
  };

  // Patient report printing
  printPatientReport(patient: Patient, options: Partial<PrintOptions> = {}): void {
    const opts = { ...this.defaultOptions, ...options };
    const content = this.generatePatientReportHTML(patient, opts);
    this.print(content, opts);
  }

  // Appointment confirmation printing
  printAppointmentConfirmation(appointment: Appointment, patient: Patient, options: Partial<PrintOptions> = {}): void {
    const opts = { ...this.defaultOptions, ...options };
    const content = this.generateAppointmentConfirmationHTML(appointment, patient, opts);
    this.print(content, opts);
  }

  // Prescription printing
  printPrescription(prescription: Prescription, patient: Patient, options: Partial<PrintOptions> = {}): void {
    const opts = { ...this.defaultOptions, ...options };
    const content = this.generatePrescriptionHTML(prescription, patient, opts);
    this.print(content, opts);
  }

  // Generic report printing
  printReport(title: string, data: any[], columns: { key: string; label: string; width?: string }[], options: Partial<PrintOptions> = {}): void {
    const opts = { ...this.defaultOptions, title, ...options };
    const content = this.generateReportHTML(title, data, columns, opts);
    this.print(content, opts);
  }

  // Daily appointments summary
  printDailyAppointments(appointments: Appointment[], date: string, options: Partial<PrintOptions> = {}): void {
    const opts = { 
      ...this.defaultOptions, 
      title: `Rendez-vous du ${new Date(date).toLocaleDateString('fr-FR')}`,
      ...options 
    };
    const content = this.generateDailyAppointmentsHTML(appointments, date, opts);
    this.print(content, opts);
  }

  private generatePatientReportHTML(patient: Patient, options: PrintOptions): string {
    return `
      <div class="patient-report">
        ${this.generateHeader(options)}
        
        <div class="content">
          <h2 style="color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px;">
            📄 Fiche Patient
          </h2>
          
          <div class="patient-info" style="margin: 20px 0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px; font-weight: bold; width: 30%;">Numéro Patient:</td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${patient.patientNumber}</td>
              </tr>
              <tr>
                <td style="padding: 8px; font-weight: bold;">Nom complet:</td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${patient.firstName} ${patient.lastName}</td>
              </tr>
              <tr>
                <td style="padding: 8px; font-weight: bold;">Date de naissance:</td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${new Date(patient.dateOfBirth).toLocaleDateString('fr-FR')}</td>
              </tr>
              <tr>
                <td style="padding: 8px; font-weight: bold;">Genre:</td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${patient.gender === 'M' ? 'Masculin' : 'Féminin'}</td>
              </tr>
              <tr>
                <td style="padding: 8px; font-weight: bold;">Téléphone:</td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${patient.phone}</td>
              </tr>
              <tr>
                <td style="padding: 8px; font-weight: bold;">Contact d'urgence:</td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${patient.emergencyContact || 'Non renseigné'}</td>
              </tr>
              <tr>
                <td style="padding: 8px; font-weight: bold;">Adresse:</td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${patient.address || 'Non renseignée'}</td>
              </tr>
              <tr>
                <td style="padding: 8px; font-weight: bold;">Profession:</td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${patient.profession || 'Non renseignée'}</td>
              </tr>
              <tr>
                <td style="padding: 8px; font-weight: bold;">Assurance:</td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${patient.insuranceProvider || 'Aucune'} ${patient.insuranceNumber ? `(${patient.insuranceNumber})` : ''}</td>
              </tr>
              <tr>
                <td style="padding: 8px; font-weight: bold;">Langue préférée:</td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${patient.preferredLanguage === 'french' ? 'Français' : 'Haoussa'}</td>
              </tr>
            </table>
          </div>

          ${patient.medicalHistory ? `
            <div class="medical-history" style="margin: 20px 0;">
              <h3 style="color: #dc2626;">🩺 Antécédents médicaux</h3>
              <p style="background: #fef2f2; padding: 10px; border-left: 4px solid #dc2626;">${patient.medicalHistory}</p>
            </div>
          ` : ''}

          ${patient.allergies ? `
            <div class="allergies" style="margin: 20px 0;">
              <h3 style="color: #ea580c;">⚠️ Allergies</h3>
              <p style="background: #fff7ed; padding: 10px; border-left: 4px solid #ea580c;">${patient.allergies}</p>
            </div>
          ` : ''}
        </div>

        ${this.generateFooter(options)}
      </div>
    `;
  }

  private generateAppointmentConfirmationHTML(appointment: Appointment, patient: Patient, options: PrintOptions): string {
    return `
      <div class="appointment-confirmation">
        ${this.generateHeader(options)}
        
        <div class="content">
          <h2 style="color: #059669; border-bottom: 2px solid #059669; padding-bottom: 10px; text-align: center;">
            📅 Confirmation de Rendez-vous
          </h2>
          
          <div class="appointment-details" style="margin: 30px 0; background: #f0f9ff; padding: 20px; border-radius: 8px;">
            <div style="text-align: center; margin-bottom: 20px;">
              <p style="font-size: 18px; font-weight: bold; color: #059669;">
                Numéro de RDV: ${appointment.appointmentNumber}
              </p>
            </div>
            
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px; font-weight: bold; width: 30%;">Patient:</td>
                <td style="padding: 10px;">${patient.firstName} ${patient.lastName}</td>
              </tr>
              <tr>
                <td style="padding: 10px; font-weight: bold;">Médecin:</td>
                <td style="padding: 10px;">${appointment.doctorName}</td>
              </tr>
              <tr>
                <td style="padding: 10px; font-weight: bold;">Service:</td>
                <td style="padding: 10px;">${appointment.serviceName}</td>
              </tr>
              <tr style="background: #eff6ff;">
                <td style="padding: 10px; font-weight: bold; font-size: 16px;">Date et heure:</td>
                <td style="padding: 10px; font-size: 16px; font-weight: bold;">
                  ${new Date(appointment.appointmentDate).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })} à ${new Date(appointment.appointmentDate).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </td>
              </tr>
              <tr>
                <td style="padding: 10px; font-weight: bold;">Durée:</td>
                <td style="padding: 10px;">${appointment.durationMinutes} minutes</td>
              </tr>
              <tr>
                <td style="padding: 10px; font-weight: bold;">Priorité:</td>
                <td style="padding: 10px;">${this.getPriorityLabel(appointment.priority)}</td>
              </tr>
              <tr>
                <td style="padding: 10px; font-weight: bold;">Coût:</td>
                <td style="padding: 10px; font-weight: bold;">${appointment.totalCost.toLocaleString()} CFA</td>
              </tr>
            </table>
          </div>

          ${appointment.notes ? `
            <div class="notes" style="margin: 20px 0;">
              <h3>📝 Notes</h3>
              <p style="background: #f9fafb; padding: 10px; border: 1px solid #e5e7eb;">${appointment.notes}</p>
            </div>
          ` : ''}

          <div class="instructions" style="margin: 30px 0; background: #fef3c7; padding: 15px; border-radius: 8px;">
            <h3 style="color: #92400e;">📋 Instructions importantes</h3>
            <ul style="margin: 10px 0; padding-left: 20px;">
              <li>Veuillez arriver 15 minutes avant l'heure du rendez-vous</li>
              <li>Apportez vos documents d'identité et d'assurance</li>
              <li>En cas d'empêchement, appelez au moins 24h à l'avance</li>
              <li>Apportez la liste de vos médicaments actuels</li>
            </ul>
          </div>
        </div>

        ${this.generateFooter(options)}
      </div>
    `;
  }

  private generatePrescriptionHTML(prescription: Prescription, patient: Patient, options: PrintOptions): string {
    return `
      <div class="prescription">
        ${this.generateHeader(options)}
        
        <div class="content">
          <h2 style="color: #7c3aed; border-bottom: 2px solid #7c3aed; padding-bottom: 10px; text-align: center;">
            💊 Ordonnance Médicale
          </h2>
          
          <div class="prescription-header" style="margin: 20px 0; display: flex; justify-content: space-between;">
            <div>
              <p><strong>N° Ordonnance:</strong> ${prescription.prescriptionNumber}</p>
              <p><strong>Patient:</strong> ${patient.firstName} ${patient.lastName}</p>
              <p><strong>Date de naissance:</strong> ${new Date(patient.dateOfBirth).toLocaleDateString('fr-FR')}</p>
            </div>
            <div>
              <p><strong>Médecin:</strong> ${prescription.doctorName}</p>
              <p><strong>Date:</strong> ${new Date(prescription.createdAt).toLocaleDateString('fr-FR')}</p>
              <p><strong>Valide jusqu'au:</strong> ${new Date(prescription.validUntil).toLocaleDateString('fr-FR')}</p>
            </div>
          </div>

          <div class="diagnosis" style="margin: 20px 0; background: #fef2f2; padding: 15px; border-left: 4px solid #dc2626;">
            <h3>🩺 Diagnostic</h3>
            <p>${prescription.diagnosis}</p>
          </div>

          <div class="medications" style="margin: 20px 0;">
            <h3>💊 Médicaments prescrits</h3>
            <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
              <thead>
                <tr style="background: #f3f4f6;">
                  <th style="border: 1px solid #d1d5db; padding: 10px; text-align: left;">Médicament</th>
                  <th style="border: 1px solid #d1d5db; padding: 10px; text-align: left;">Dosage</th>
                  <th style="border: 1px solid #d1d5db; padding: 10px; text-align: left;">Fréquence</th>
                  <th style="border: 1px solid #d1d5db; padding: 10px; text-align: left;">Durée</th>
                  <th style="border: 1px solid #d1d5db; padding: 10px; text-align: left;">Quantité</th>
                </tr>
              </thead>
              <tbody>
                ${prescription.medications.map(med => `
                  <tr>
                    <td style="border: 1px solid #d1d5db; padding: 10px;">
                      <strong>${med.medicationName}</strong>
                      ${med.genericName ? `<br><em>(${med.genericName})</em>` : ''}
                    </td>
                    <td style="border: 1px solid #d1d5db; padding: 10px;">${med.dosage}</td>
                    <td style="border: 1px solid #d1d5db; padding: 10px;">${med.frequency}</td>
                    <td style="border: 1px solid #d1d5db; padding: 10px;">${med.duration}</td>
                    <td style="border: 1px solid #d1d5db; padding: 10px; text-align: center;">${med.quantityPrescribed}</td>
                  </tr>
                  ${med.instructions ? `
                    <tr>
                      <td colspan="5" style="border: 1px solid #d1d5db; padding: 5px; background: #f9fafb; font-style: italic;">
                        Instructions: ${med.instructions}
                      </td>
                    </tr>
                  ` : ''}
                `).join('')}
              </tbody>
            </table>
          </div>

          ${prescription.notes ? `
            <div class="notes" style="margin: 20px 0;">
              <h3>📝 Notes du médecin</h3>
              <p style="background: #f0f9ff; padding: 10px; border: 1px solid #bfdbfe;">${prescription.notes}</p>
            </div>
          ` : ''}

          <div class="cost-summary" style="margin: 20px 0; background: #f0fdf4; padding: 15px; border-radius: 8px;">
            <h3>💰 Résumé des coûts</h3>
            <p><strong>Coût total:</strong> ${prescription.totalCost.toLocaleString()} CFA</p>
            <p><strong>Prise en charge assurance:</strong> ${prescription.insuranceCovered.toLocaleString()} CFA</p>
            <p><strong>Reste à payer:</strong> <strong>${prescription.patientOwes.toLocaleString()} CFA</strong></p>
          </div>
        </div>

        ${this.generateFooter(options)}
        
        <div style="margin-top: 30px; text-align: center; font-size: 12px; color: #6b7280;">
          <p>Cette ordonnance est valide jusqu'au ${new Date(prescription.validUntil).toLocaleDateString('fr-FR')}</p>
          <p>En cas de problème, contactez immédiatement votre médecin</p>
        </div>
      </div>
    `;
  }

  private generateReportHTML(title: string, data: any[], columns: { key: string; label: string; width?: string }[], options: PrintOptions): string {
    return `
      <div class="report">
        ${this.generateHeader(options)}
        
        <div class="content">
          <h2 style="color: #1f2937; border-bottom: 2px solid #1f2937; padding-bottom: 10px;">
            📊 ${title}
          </h2>
          
          <div class="report-meta" style="margin: 20px 0; background: #f9fafb; padding: 10px;">
            <p><strong>Généré le:</strong> ${new Date().toLocaleString('fr-FR')}</p>
            <p><strong>Nombre d'enregistrements:</strong> ${data.length}</p>
          </div>
          
          <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
            <thead>
              <tr style="background: #f3f4f6;">
                ${columns.map(col => `
                  <th style="border: 1px solid #d1d5db; padding: 10px; text-align: left; ${col.width ? `width: ${col.width};` : ''}">${col.label}</th>
                `).join('')}
              </tr>
            </thead>
            <tbody>
              ${data.map((row, index) => `
                <tr style="${index % 2 === 0 ? 'background: #ffffff;' : 'background: #f9fafb;'}">
                  ${columns.map(col => `
                    <td style="border: 1px solid #d1d5db; padding: 8px;">${row[col.key] || '-'}</td>
                  `).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${this.generateFooter(options)}
      </div>
    `;
  }

  private generateDailyAppointmentsHTML(appointments: Appointment[], date: string, options: PrintOptions): string {
    return `
      <div class="daily-appointments">
        ${this.generateHeader(options)}
        
        <div class="content">
          <h2 style="color: #059669; border-bottom: 2px solid #059669; padding-bottom: 10px; text-align: center;">
            📅 Planning du ${new Date(date).toLocaleDateString('fr-FR', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </h2>
          
          <div class="summary" style="margin: 20px 0; display: flex; justify-content: space-around; background: #f0f9ff; padding: 15px; border-radius: 8px;">
            <div style="text-align: center;">
              <div style="font-size: 24px; font-weight: bold; color: #2563eb;">${appointments.length}</div>
              <div style="color: #6b7280;">Total RDV</div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 24px; font-weight: bold; color: #059669;">${appointments.filter(a => a.status === 'confirmed').length}</div>
              <div style="color: #6b7280;">Confirmés</div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 24px; font-weight: bold; color: #dc2626;">${appointments.filter(a => a.priority === 'urgent').length}</div>
              <div style="color: #6b7280;">Urgents</div>
            </div>
          </div>

          <div class="appointments-list">
            ${appointments.sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())
              .map(appointment => `
                <div style="border: 1px solid #e5e7eb; margin: 10px 0; padding: 15px; border-radius: 8px; ${appointment.priority === 'urgent' ? 'border-left: 4px solid #dc2626; background: #fef2f2;' : ''}">
                  <div style="display: flex; justify-content: between; align-items: center; margin-bottom: 10px;">
                    <div style="flex: 1;">
                      <div style="font-weight: bold; font-size: 16px;">${new Date(appointment.appointmentDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                      <div style="color: #6b7280;">${appointment.durationMinutes} min</div>
                    </div>
                    <div style="flex: 2;">
                      <div style="font-weight: bold;">${appointment.patientName}</div>
                      <div style="color: #6b7280; font-size: 14px;">${appointment.doctorName}</div>
                    </div>
                    <div style="flex: 1;">
                      <div style="color: #6b7280; font-size: 14px;">${appointment.serviceName}</div>
                      <div style="font-size: 12px; background: ${this.getStatusColor(appointment.status)}; color: white; padding: 2px 8px; border-radius: 12px; display: inline-block;">
                        ${this.getStatusLabel(appointment.status)}
                      </div>
                    </div>
                  </div>
                  ${appointment.notes ? `<div style="background: #f9fafb; padding: 8px; border-radius: 4px; font-size: 14px; font-style: italic;">${appointment.notes}</div>` : ''}
                </div>
              `).join('')}
          </div>
        </div>

        ${this.generateFooter(options)}
      </div>
    `;
  }

  private generateHeader(options: PrintOptions): string {
    if (!options.showHeader) return '';
    
    return `
      <div class="header" style="margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #2563eb;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <h1 style="color: #2563eb; margin: 0; font-size: 24px;">🇳🇪 ${options.clinicInfo?.name}</h1>
            <p style="margin: 5px 0; color: #6b7280;">${options.clinicInfo?.address}</p>
            <p style="margin: 5px 0; color: #6b7280;">📞 ${options.clinicInfo?.phone} | ✉️ ${options.clinicInfo?.email}</p>
          </div>
          <div style="text-align: right;">
            <p style="margin: 0; color: #6b7280; font-size: 14px;">Document généré le</p>
            <p style="margin: 0; font-weight: bold;">${new Date().toLocaleString('fr-FR')}</p>
          </div>
        </div>
      </div>
    `;
  }

  private generateFooter(options: PrintOptions): string {
    if (!options.showFooter) return '';
    
    return `
      <div class="footer" style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 12px;">
        <p>Système SahaCare - Optimisé pour les réseaux 2G et respectueux de la culture islamique du Niger</p>
        <p>Ce document a été généré automatiquement le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}</p>
      </div>
    `;
  }

  private print(content: string, options: PrintOptions): void {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Veuillez autoriser les pop-ups pour imprimer le document');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${options.title}</title>
        <style>
          * {
            box-sizing: border-box;
          }
          
          @page {
            size: ${options.orientation === 'landscape' ? 'landscape' : 'portrait'};
            margin: 1.5cm;
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.5;
            color: #1f2937;
            margin: 0;
            padding: 20px;
            background: white;
          }
          
          h1, h2, h3 {
            margin-top: 0;
          }
          
          table {
            font-size: 14px;
          }
          
          @media print {
            body {
              padding: 0;
            }
            
            .no-print {
              display: none;
            }
            
            * {
              -webkit-print-color-adjust: exact !important;
              color-adjust: exact !important;
            }
          }
          
          .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            background: #2563eb;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            z-index: 1000;
          }
          
          .print-button:hover {
            background: #1d4ed8;
          }
        </style>
      </head>
      <body>
        <button onclick="window.print()" class="print-button no-print">🖨️ Imprimer</button>
        ${content}
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Auto-focus for printing
    printWindow.focus();
    
    // Optional auto-print after a short delay
    setTimeout(() => {
      if (confirm('Voulez-vous imprimer ce document maintenant ?')) {
        printWindow.print();
      }
    }, 500);
  }

  private getPriorityLabel(priority: string): string {
    switch (priority) {
      case 'low': return 'Faible';
      case 'normal': return 'Normale';
      case 'high': return 'Élevée';
      case 'urgent': return 'Urgente';
      default: return priority;
    }
  }

  private getStatusLabel(status: string): string {
    switch (status) {
      case 'scheduled': return 'Programmé';
      case 'confirmed': return 'Confirmé';
      case 'in_progress': return 'En cours';
      case 'completed': return 'Terminé';
      case 'cancelled': return 'Annulé';
      case 'no_show': return 'Absent';
      default: return status;
    }
  }

  private getStatusColor(status: string): string {
    switch (status) {
      case 'scheduled': return '#6b7280';
      case 'confirmed': return '#059669';
      case 'in_progress': return '#2563eb';
      case 'completed': return '#16a34a';
      case 'cancelled': return '#dc2626';
      case 'no_show': return '#ea580c';
      default: return '#6b7280';
    }
  }
}

// Export singleton instance
export const printManager = new PrintManager();
export default printManager;