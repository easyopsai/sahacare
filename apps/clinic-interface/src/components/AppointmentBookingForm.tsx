import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Stethoscope, AlertCircle, CheckCircle, Search } from 'lucide-react';
import FormValidator, { appointmentFormFields, ValidationErrors } from '../utils/validation';
import localStorage from '../utils/localStorage';
import { appointmentsAPI, CreateAppointmentRequest, TimeSlot } from '../api/appointments';
import { patientsAPI, Patient } from '../api/patients';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  consultationFee: number;
  isAvailable: boolean;
}

interface Service {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  duration: number;
}

interface AppointmentBookingFormProps {
  onSuccess?: (appointmentId: string) => void;
  onCancel?: () => void;
  initialData?: Partial<CreateAppointmentRequest>;
  patientId?: string;
  formId?: string;
}

const AppointmentBookingForm: React.FC<AppointmentBookingFormProps> = ({
  onSuccess,
  onCancel,
  initialData = {},
  patientId,
  formId = 'appointment-booking'
}) => {
  // Form state
  const [formData, setFormData] = useState<Partial<CreateAppointmentRequest>>({
    patientId: patientId || '',
    doctorId: '',
    serviceId: '',
    clinicId: localStorage.getUserPreferences().defaultClinicId || '',
    appointmentDate: '',
    durationMinutes: 30,
    priority: 'normal',
    notes: '',
    ...initialData
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  // Data states
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [estimatedCost, setEstimatedCost] = useState(0);

  // Form validator
  const validator = new FormValidator(appointmentFormFields);

  useEffect(() => {
    // Load saved form data
    const savedData = localStorage.getFormData(formId);
    if (savedData && Object.keys(initialData).length === 0) {
      setFormData(prev => ({ ...prev, ...savedData }));
    }

    // Load initial data
    loadPatients();
    loadDoctorsAndServices();
  }, [formId, initialData]);

  useEffect(() => {
    // Filter patients based on search
    if (patientSearch) {
      const filtered = patients.filter(patient =>
        patient.firstName.toLowerCase().includes(patientSearch.toLowerCase()) ||
        patient.lastName.toLowerCase().includes(patientSearch.toLowerCase()) ||
        patient.patientNumber.toLowerCase().includes(patientSearch.toLowerCase()) ||
        patient.phone.includes(patientSearch)
      );
      setFilteredPatients(filtered);
    } else {
      setFilteredPatients(patients.slice(0, 10)); // Show first 10
    }
  }, [patientSearch, patients]);

  useEffect(() => {
    // Load available slots when doctor and date change
    if (formData.doctorId && selectedDate) {
      loadAvailableSlots();
    }
  }, [formData.doctorId, selectedDate, formData.clinicId]);

  useEffect(() => {
    // Calculate estimated cost
    const doctor = doctors.find(d => d.id === formData.doctorId);
    const service = services.find(s => s.id === formData.serviceId);
    const total = (doctor?.consultationFee || 0) + (service?.basePrice || 0);
    setEstimatedCost(total);
  }, [formData.doctorId, formData.serviceId, doctors, services]);

  useEffect(() => {
    // Auto-save form data every 30 seconds
    const autoSaveInterval = setInterval(() => {
      if (Object.keys(formData).length > 0) {
        localStorage.saveFormData(formId, formData);
      }
    }, 30000);

    return () => clearInterval(autoSaveInterval);
  }, [formData, formId]);

  const loadPatients = async () => {
    try {
      const localPatients = localStorage.getPatients();
      setPatients(localPatients);
      setFilteredPatients(localPatients.slice(0, 10));
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const loadDoctorsAndServices = () => {
    // Mock data - in real app, load from API
    const mockDoctors: Doctor[] = [
      {
        id: '1',
        name: 'Dr. Aminata Oumarou',
        specialization: 'Médecine générale',
        consultationFee: 5000,
        isAvailable: true
      },
      {
        id: '2',
        name: 'Dr. Ibrahim Sani',
        specialization: 'Pédiatrie',
        consultationFee: 7500,
        isAvailable: true
      },
      {
        id: '3',
        name: 'Dr. Fatima Abdou',
        specialization: 'Gynécologie',
        consultationFee: 8000,
        isAvailable: true
      },
      {
        id: '4',
        name: 'Dr. Moussa Garba',
        specialization: 'Cardiologie',
        consultationFee: 10000,
        isAvailable: false
      }
    ];

    const mockServices: Service[] = [
      {
        id: '1',
        name: 'Consultation générale',
        description: 'Consultation médicale standard',
        basePrice: 2000,
        duration: 30
      },
      {
        id: '2',
        name: 'Consultation spécialisée',
        description: 'Consultation avec spécialiste',
        basePrice: 3000,
        duration: 45
      },
      {
        id: '3',
        name: 'Urgence mineure',
        description: 'Prise en charge urgente',
        basePrice: 5000,
        duration: 60
      },
      {
        id: '4',
        name: 'Vaccination',
        description: 'Administration de vaccins',
        basePrice: 1500,
        duration: 15
      }
    ];

    setDoctors(mockDoctors);
    setServices(mockServices);
  };

  const loadAvailableSlots = async () => {
    if (!formData.doctorId || !selectedDate || !formData.clinicId) return;

    setLoadingSlots(true);
    try {
      const slots = await appointmentsAPI.getAvailableSlots(
        formData.doctorId,
        selectedDate,
        formData.clinicId
      );
      setAvailableSlots(slots);
    } catch (error) {
      console.error('Error loading slots:', error);
      // Generate mock slots for demo
      const mockSlots = generateMockSlots(selectedDate);
      setAvailableSlots(mockSlots);
    } finally {
      setLoadingSlots(false);
    }
  };

  const generateMockSlots = (date: string): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const startHour = 8; // 8 AM
    const endHour = 17; // 5 PM
    
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const slotDate = new Date(date);
        slotDate.setHours(hour, minute, 0, 0);
        
        // Random availability for demo
        const isAvailable = Math.random() > 0.3; // 70% available
        
        slots.push({
          datetime: slotDate.toISOString(),
          available: isAvailable,
          doctorId: formData.doctorId,
          doctorName: doctors.find(d => d.id === formData.doctorId)?.name
        });
      }
    }
    
    return slots;
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }

    // Update duration based on service
    if (field === 'serviceId') {
      const service = services.find(s => s.id === value);
      if (service) {
        setFormData(prev => ({ ...prev, durationMinutes: service.duration }));
      }
    }
  };

  const validateCurrentStep = (): boolean => {
    const stepFields = getStepFields(currentStep);
    const stepData = Object.fromEntries(
      stepFields.map(field => [field, formData[field as keyof CreateAppointmentRequest]])
    );
    
    const stepValidator = new FormValidator(
      appointmentFormFields.filter(f => stepFields.includes(f.name))
    );
    
    const stepErrors = stepValidator.validate(stepData);
    setErrors(stepErrors);
    
    return Object.keys(stepErrors).length === 0;
  };

  const getStepFields = (step: number): string[] => {
    switch (step) {
      case 1:
        return ['patientId'];
      case 2:
        return ['doctorId', 'serviceId'];
      case 3:
        return ['appointmentDate'];
      case 4:
        return ['priority', 'notes'];
      default:
        return [];
    }
  };

  const nextStep = () => {
    if (validateCurrentStep() && currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    const allErrors = validator.validate(formData);
    setErrors(allErrors);
    
    if (Object.keys(allErrors).length > 0) {
      // Go to the first step with errors
      for (let step = 1; step <= 4; step++) {
        const stepFields = getStepFields(step);
        if (stepFields.some(field => allErrors[field])) {
          setCurrentStep(step);
          break;
        }
      }
      return;
    }

    if (!formData.appointmentDate) {
      alert('Veuillez sélectionner une date et heure pour le rendez-vous');
      setCurrentStep(3);
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Add to offline queue if offline
      if (!navigator.onLine) {
        localStorage.addToOfflineQueue({
          type: 'CREATE',
          entity: 'appointment',
          data: formData
        });
        setShowSuccess(true);
        setTimeout(() => {
          localStorage.clearFormData(formId);
          onSuccess?.('offline-' + Date.now());
        }, 2000);
        return;
      }

      // Submit to API
      const appointment = await appointmentsAPI.createAppointment(formData as CreateAppointmentRequest);
      
      // Save to local storage
      localStorage.saveAppointment(appointment);
      localStorage.clearFormData(formId);
      
      setShowSuccess(true);
      
      setTimeout(() => {
        onSuccess?.(appointment.id);
      }, 2000);
      
    } catch (error) {
      console.error('Error creating appointment:', error);
      
      // Add to offline queue as fallback
      localStorage.addToOfflineQueue({
        type: 'CREATE',
        entity: 'appointment',
        data: formData
      });
      
      alert('Erreur lors de la création du rendez-vous. Les données ont été sauvegardées localement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3, 4].map((step) => (
        <div key={step} className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
            step <= currentStep ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-400'
          }`}>
            {step}
          </div>
          {step < 4 && (
            <div className={`w-16 h-1 ${
              step < currentStep ? 'bg-blue-500' : 'bg-gray-200'
            }`} />
          )}
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <User className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold">Sélection du patient</h3>
      </div>
      
      {!patientId && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rechercher un patient
            </label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Nom, prénom, numéro patient ou téléphone"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sélectionner le patient *
            </label>
            <div className="max-h-60 overflow-y-auto border border-gray-300 rounded-lg">
              {filteredPatients.map(patient => (
                <div
                  key={patient.id}
                  className={`p-3 border-b last:border-b-0 cursor-pointer hover:bg-gray-50 ${
                    formData.patientId === patient.id ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => handleInputChange('patientId', patient.id)}
                >
                  <div className="font-medium text-gray-900">
                    {patient.firstName} {patient.lastName}
                  </div>
                  <div className="text-sm text-gray-500">
                    {patient.patientNumber} • {patient.phone}
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} ans
                  </div>
                </div>
              ))}
              {filteredPatients.length === 0 && (
                <div className="p-3 text-gray-500 text-center">
                  Aucun patient trouvé
                </div>
              )}
            </div>
            {errors.patientId && (
              <p className="text-red-500 text-sm mt-1">{errors.patientId}</p>
            )}
          </div>
        </div>
      )}

      {(patientId || formData.patientId) && (
        <div className="bg-gray-50 rounded-lg p-4">
          {(() => {
            const selectedPatient = patients.find(p => p.id === (patientId || formData.patientId));
            if (!selectedPatient) return null;
            return (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Patient sélectionné:</h4>
                <div className="text-sm text-gray-600">
                  <div>{selectedPatient.firstName} {selectedPatient.lastName}</div>
                  <div>{selectedPatient.patientNumber} • {selectedPatient.phone}</div>
                  <div>{new Date().getFullYear() - new Date(selectedPatient.dateOfBirth).getFullYear()} ans</div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <Stethoscope className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold">Médecin et service</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Médecin *
          </label>
          <select
            value={formData.doctorId || ''}
            onChange={(e) => handleInputChange('doctorId', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.doctorId ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Sélectionnez un médecin</option>
            {doctors.filter(d => d.isAvailable).map(doctor => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name} - {doctor.specialization} ({doctor.consultationFee.toLocaleString()} CFA)
              </option>
            ))}
          </select>
          {errors.doctorId && (
            <p className="text-red-500 text-sm mt-1">{errors.doctorId}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Service *
          </label>
          <select
            value={formData.serviceId || ''}
            onChange={(e) => handleInputChange('serviceId', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.serviceId ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Sélectionnez un service</option>
            {services.map(service => (
              <option key={service.id} value={service.id}>
                {service.name} - {service.basePrice.toLocaleString()} CFA ({service.duration}min)
              </option>
            ))}
          </select>
          {errors.serviceId && (
            <p className="text-red-500 text-sm mt-1">{errors.serviceId}</p>
          )}
        </div>
      </div>

      {estimatedCost > 0 && (
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">Coût estimé:</h4>
          <div className="text-2xl font-bold text-blue-900">
            {estimatedCost.toLocaleString()} CFA
          </div>
          <div className="text-sm text-blue-700 mt-1">
            Consultation + Service (durée: {formData.durationMinutes} minutes)
          </div>
        </div>
      )}
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <Calendar className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold">Date et heure du rendez-vous</h3>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Sélectionnez une date
        </label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          min={new Date().toISOString().split('T')[0]}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {formData.doctorId && selectedDate && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Créneaux disponibles
          </label>
          {loadingSlots ? (
            <div className="text-center py-4">
              <Clock className="w-6 h-6 animate-spin mx-auto mb-2" />
              <p className="text-gray-500">Chargement des créneaux...</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-60 overflow-y-auto">
              {availableSlots.map((slot, index) => {
                const time = new Date(slot.datetime).toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit'
                });
                
                return (
                  <button
                    key={index}
                    type="button"
                    disabled={!slot.available}
                    onClick={() => handleInputChange('appointmentDate', slot.datetime)}
                    className={`p-2 text-sm rounded border ${
                      formData.appointmentDate === slot.datetime
                        ? 'bg-blue-500 text-white border-blue-500'
                        : slot.available
                        ? 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                    }`}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          )}
          
          {!loadingSlots && availableSlots.filter(s => s.available).length === 0 && (
            <div className="text-center py-4 text-gray-500">
              Aucun créneau disponible pour cette date
            </div>
          )}
        </div>
      )}

      {formData.appointmentDate && (
        <div className="bg-green-50 rounded-lg p-4">
          <h4 className="font-medium text-green-900 mb-2">Rendez-vous sélectionné:</h4>
          <div className="text-green-700">
            {new Date(formData.appointmentDate).toLocaleDateString('fr-FR', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })} à {new Date(formData.appointmentDate).toLocaleTimeString('fr-FR', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>
      )}
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <AlertCircle className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold">Détails du rendez-vous</h3>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Priorité
        </label>
        <select
          value={formData.priority || 'normal'}
          onChange={(e) => handleInputChange('priority', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="low">Faible</option>
          <option value="normal">Normale</option>
          <option value="high">Élevée</option>
          <option value="urgent">Urgente</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes additionnelles
        </label>
        <textarea
          value={formData.notes || ''}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Informations importantes pour le médecin..."
        />
      </div>

      {/* Summary */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-3">Résumé du rendez-vous:</h4>
        <div className="space-y-2 text-sm text-gray-600">
          <div>
            <strong>Patient:</strong> {(() => {
              const patient = patients.find(p => p.id === formData.patientId);
              return patient ? `${patient.firstName} ${patient.lastName}` : 'Non sélectionné';
            })()}
          </div>
          <div>
            <strong>Médecin:</strong> {doctors.find(d => d.id === formData.doctorId)?.name || 'Non sélectionné'}
          </div>
          <div>
            <strong>Service:</strong> {services.find(s => s.id === formData.serviceId)?.name || 'Non sélectionné'}
          </div>
          <div>
            <strong>Date:</strong> {formData.appointmentDate ? new Date(formData.appointmentDate).toLocaleString('fr-FR') : 'Non sélectionnée'}
          </div>
          <div>
            <strong>Priorité:</strong> {formData.priority === 'low' ? 'Faible' : formData.priority === 'normal' ? 'Normale' : formData.priority === 'high' ? 'Élevée' : 'Urgente'}
          </div>
          <div>
            <strong>Coût estimé:</strong> {estimatedCost.toLocaleString()} CFA
          </div>
        </div>
      </div>
    </div>
  );

  if (showSuccess) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Rendez-vous créé avec succès!
          </h2>
          <p className="text-gray-600">
            Le rendez-vous a été enregistré et le patient sera notifié.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Nouveau rendez-vous
      </h2>

      {renderStepIndicator()}

      <form onSubmit={handleSubmit}>
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && renderStep4()}

        {/* Navigation buttons */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1}
            className={`px-4 py-2 rounded-lg font-medium ${
              currentStep === 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gray-500 text-white hover:bg-gray-600'
            }`}
          >
            Précédent
          </button>

          <div className="flex gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
            )}

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                disabled={!validateCurrentStep()}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center gap-2"
              >
                Suivant
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                {isSubmitting ? 'Création...' : 'Créer rendez-vous'}
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Form auto-save indicator */}
      <div className="text-center mt-4 text-sm text-gray-500">
        <AlertCircle className="w-4 h-4 inline mr-1" />
        Vos données sont automatiquement sauvegardées
      </div>
    </div>
  );
};

export default AppointmentBookingForm;