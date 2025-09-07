/**
 * Provider Network Service
 * Managing Niger's healthcare provider ecosystem with multi-clinic integration
 */

import { EventEmitter } from 'events';
import {
  HealthcareProvider,
  HealthcareFacility,
  ProviderNetworkMembership,
  PatientReferral,
  CrossClinicAppointment,
  ProviderType,
  FacilityType,
  MedicalSpecialization,
  ProviderVerificationStatus as VerificationStatus,
  ReferralStatus,
  UrgencyLevel,
  NigerRegion,
  SupportedLanguage,
  ProviderNetworkStats,
  AppointmentPreference,
  TransportArrangement,
  CulturalAccommodation
} from '@sahacare/shared-types';

export interface ProviderSearchCriteria {
  specialization?: MedicalSpecialization;
  region?: NigerRegion;
  facility_type?: FacilityType;
  availability_date?: Date;
  language?: SupportedLanguage;
  gender_preference?: 'male' | 'female';
  max_distance_km?: number;
  emergency_services?: boolean;
  rating_minimum?: number;
}

export interface FacilitySearchCriteria {
  region?: NigerRegion;
  facility_type?: FacilityType;
  services_required?: string[];
  emergency_capable?: boolean;
  bed_availability?: boolean;
  equipment_required?: string[];
}

export interface ReferralRequest {
  patient_id: string;
  referring_provider_id: string;
  referring_facility_id: string;
  target_specialization: MedicalSpecialization;
  urgency_level: UrgencyLevel;
  referral_reason: string;
  patient_condition: string;
  medical_history_summary: string;
  preferred_region?: NigerRegion;
  appointment_preference: AppointmentPreference;
  transport_assistance_needed: boolean;
  insurance_info?: any;
}

export interface CrossClinicBookingRequest {
  patient_id: string;
  target_facility_id: string;
  provider_id?: string;
  specialization?: MedicalSpecialization;
  preferred_dates: Date[];
  appointment_reason: string;
  urgency_level: UrgencyLevel;
  transport_needed: boolean;
  cultural_accommodations: CulturalAccommodation[];
  language_preference: SupportedLanguage;
  insurance_coverage?: any;
}

export class ProviderNetworkService extends EventEmitter {
  private providers: Map<string, HealthcareProvider> = new Map();
  private facilities: Map<string, HealthcareFacility> = new Map();
  private memberships: Map<string, ProviderNetworkMembership[]> = new Map();
  private referrals: Map<string, PatientReferral> = new Map();
  private crossClinicAppointments: Map<string, CrossClinicAppointment> = new Map();

  constructor() {
    super();
    this.initializeNetworkData();
  }

  // Provider Management
  async registerProvider(provider: Omit<HealthcareProvider, 'id' | 'created_at' | 'updated_at'>): Promise<HealthcareProvider> {
    const newProvider: HealthcareProvider = {
      ...provider,
      id: `provider_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date(),
      updated_at: new Date()
    };

    this.providers.set(newProvider.id, newProvider);
    
    this.emit('providerRegistered', newProvider);
    
    return newProvider;
  }

  async verifyProviderCredentials(providerId: string): Promise<VerificationStatus> {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new Error(`Provider ${providerId} not found`);
    }

    // Simulate credential verification process
    const verificationSteps = [
      'Checking medical license validity',
      'Verifying education credentials',
      'Validating certifications',
      'Cross-referencing with Niger Medical Council',
      'Confirming employment history'
    ];

    for (const step of verificationSteps) {
      await this.delay(500);
      this.emit('verificationStep', { providerId, step });
    }

    // Update provider verification status
    const updatedProvider = {
      ...provider,
      verification_status: VerificationStatus.VERIFIED,
      updated_at: new Date()
    };

    this.providers.set(providerId, updatedProvider);
    this.emit('providerVerified', updatedProvider);

    return VerificationStatus.VERIFIED;
  }

  async searchProviders(criteria: ProviderSearchCriteria): Promise<HealthcareProvider[]> {
    const providers = Array.from(this.providers.values());
    
    let filtered = providers.filter(provider => {
      if (criteria.specialization && !provider.specializations.includes(criteria.specialization)) {
        return false;
      }
      
      if (criteria.region && provider.location.region !== criteria.region) {
        return false;
      }
      
      if (criteria.language && !provider.languages.includes(criteria.language)) {
        return false;
      }
      
      if (criteria.rating_minimum && provider.rating < criteria.rating_minimum) {
        return false;
      }
      
      return provider.verification_status === VerificationStatus.VERIFIED;
    });

    // Sort by rating and availability
    filtered.sort((a, b) => {
      if (a.rating !== b.rating) {
        return b.rating - a.rating;
      }
      return a.name.localeCompare(b.name);
    });

    this.emit('providerSearch', { criteria, resultCount: filtered.length });
    return filtered;
  }

  // Facility Management
  async registerFacility(facility: Omit<HealthcareFacility, 'id' | 'created_at' | 'updated_at'>): Promise<HealthcareFacility> {
    const newFacility: HealthcareFacility = {
      ...facility,
      id: `facility_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date(),
      updated_at: new Date()
    };

    this.facilities.set(newFacility.id, newFacility);
    
    this.emit('facilityRegistered', newFacility);
    
    return newFacility;
  }

  async searchFacilities(criteria: FacilitySearchCriteria): Promise<HealthcareFacility[]> {
    const facilities = Array.from(this.facilities.values());
    
    const filtered = facilities.filter(facility => {
      if (criteria.region && facility.location.region !== criteria.region) {
        return false;
      }
      
      if (criteria.facility_type && facility.type !== criteria.facility_type) {
        return false;
      }
      
      if (criteria.emergency_capable && !facility.emergency_services) {
        return false;
      }
      
      if (criteria.services_required) {
        const facilityServices = facility.services.map(s => s.service_id);
        if (!criteria.services_required.every(service => facilityServices.includes(service))) {
          return false;
        }
      }
      
      return true;
    });

    this.emit('facilitySearch', { criteria, resultCount: filtered.length });
    return filtered;
  }

  // Patient Referral System
  async createReferral(request: ReferralRequest): Promise<PatientReferral> {
    const referral: PatientReferral = {
      id: `referral_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      patient_id: request.patient_id,
      referring_provider_id: request.referring_provider_id,
      referring_facility_id: request.referring_facility_id,
      target_facility_id: '', // Will be determined by matching
      referral_reason: request.referral_reason,
      urgency_level: request.urgency_level,
      required_specialization: request.target_specialization,
      patient_condition: request.patient_condition,
      medical_history_summary: request.medical_history_summary,
      requested_services: [],
      referral_date: new Date(),
      appointment_preference: request.appointment_preference,
      status: ReferralStatus.PENDING,
      response: {},
      created_at: new Date(),
      updated_at: new Date()
    };

    // Find suitable facilities and providers
    const suitableFacilities = await this.findSuitableFacilities(request);
    if (suitableFacilities.length > 0) {
      referral.target_facility_id = suitableFacilities[0].id;
    }

    this.referrals.set(referral.id, referral);
    
    this.emit('referralCreated', referral);
    
    // Auto-process urgent and emergency referrals
    if (request.urgency_level === UrgencyLevel.EMERGENCY) {
      await this.processEmergencyReferral(referral);
    } else if (request.urgency_level === UrgencyLevel.URGENT) {
      await this.processUrgentReferral(referral);
    }

    return referral;
  }

  private async findSuitableFacilities(request: ReferralRequest): Promise<HealthcareFacility[]> {
    const criteria: FacilitySearchCriteria = {
      region: request.preferred_region,
      emergency_capable: request.urgency_level === UrgencyLevel.EMERGENCY
    };

    const facilities = await this.searchFacilities(criteria);
    
    // Filter by specialization availability
    return facilities.filter(facility => {
      const memberships = this.memberships.get(facility.id) || [];
      return memberships.some(membership => {
        const provider = this.providers.get(membership.provider_id);
        return provider && provider.specializations.includes(request.target_specialization);
      });
    });
  }

  private async processEmergencyReferral(referral: PatientReferral): Promise<void> {
    // Emergency referrals get immediate processing
    const targetFacility = this.facilities.get(referral.target_facility_id);
    if (!targetFacility) {
      this.emit('referralError', { referralId: referral.id, error: 'No suitable facility found' });
      return;
    }

    // Auto-accept emergency referrals
    referral.status = ReferralStatus.ACCEPTED;
    referral.response = {
      response_date: new Date(),
      response_message: 'Emergency referral auto-accepted',
      proposed_appointment: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
      estimated_wait_time: 0
    };

    this.referrals.set(referral.id, referral);
    this.emit('emergencyReferralProcessed', referral);
  }

  private async processUrgentReferral(referral: PatientReferral): Promise<void> {
    // Urgent referrals get priority processing within 2 hours
    await this.delay(1000); // Simulate processing time

    const targetFacility = this.facilities.get(referral.target_facility_id);
    if (!targetFacility) {
      return;
    }

    referral.status = ReferralStatus.ACCEPTED;
    referral.response = {
      response_date: new Date(),
      response_message: 'Urgent referral accepted - priority scheduling',
      proposed_appointment: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
      estimated_wait_time: 1
    };

    this.referrals.set(referral.id, referral);
    this.emit('urgentReferralProcessed', referral);
  }

  // Cross-Clinic Appointment Booking
  async bookCrossClinicAppointment(request: CrossClinicBookingRequest): Promise<CrossClinicAppointment> {
    const targetFacility = this.facilities.get(request.target_facility_id);
    if (!targetFacility) {
      throw new Error(`Target facility ${request.target_facility_id} not found`);
    }

    // Find suitable provider if not specified
    let providerId = request.provider_id;
    if (!providerId && request.specialization) {
      const suitableProvider = await this.findProviderBySpecialization(
        request.target_facility_id,
        request.specialization
      );
      providerId = suitableProvider?.id;
    }

    if (!providerId) {
      throw new Error('No suitable provider found for the requested appointment');
    }

    // Calculate costs and arrangements
    const costBreakdown = this.calculateAppointmentCosts(request);
    const transportArrangement = await this.arrangeTransport(request);

    const appointment: CrossClinicAppointment = {
      id: `cross_appointment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      patient_id: request.patient_id,
      home_facility_id: '', // Would be determined from patient profile
      target_facility_id: request.target_facility_id,
      provider_id: providerId,
      appointment_type: 'consultation' as any,
      appointment_date: request.preferred_dates[0], // Simplified - would use availability checking
      duration_minutes: 30,
      transport_arrangement: transportArrangement,
      cost_breakdown: costBreakdown,
      insurance_coverage: request.insurance_coverage || { has_insurance: false },
      cultural_accommodations: request.cultural_accommodations,
      status: 'confirmed' as any,
      confirmation_method: 'sms' as any,
      reminder_preferences: {
        methods: ['sms' as any],
        timing: [{ days_before: 1, time_of_day: '09:00' }],
        language: request.language_preference
      },
      created_at: new Date(),
      updated_at: new Date()
    };

    this.crossClinicAppointments.set(appointment.id, appointment);
    
    this.emit('crossClinicAppointmentBooked', appointment);
    
    return appointment;
  }

  private async findProviderBySpecialization(
    facilityId: string,
    specialization: MedicalSpecialization
  ): Promise<HealthcareProvider | null> {
    const memberships = this.memberships.get(facilityId) || [];
    
    for (const membership of memberships) {
      const provider = this.providers.get(membership.provider_id);
      if (provider && provider.specializations.includes(specialization)) {
        return provider;
      }
    }
    
    return null;
  }

  private calculateAppointmentCosts(request: CrossClinicBookingRequest): any {
    const baseCost = 5000; // CFA
    const facilityFee = 2000;
    const transportCost = request.transport_needed ? 3000 : 0;
    
    const total = baseCost + facilityFee + transportCost;
    
    return {
      consultation_fee: baseCost,
      facility_fee: facilityFee,
      transport_cost: transportCost,
      total_cost: total,
      patient_portion: total * 0.7, // 70% patient responsibility
      insurance_portion: total * 0.2, // 20% insurance
      subsidy_portion: total * 0.1 // 10% government subsidy
    };
  }

  private async arrangeTransport(request: CrossClinicBookingRequest): Promise<TransportArrangement> {
    if (!request.transport_needed) {
      return { needed: false };
    }

    // Simulate transport arrangement
    return {
      needed: true,
      type: 'taxi' as any,
      pickup_location: 'Patient home address',
      pickup_time: new Date(request.preferred_dates[0].getTime() - 60 * 60 * 1000), // 1 hour before
      estimated_cost: 3000,
      arranged_by: 'SahaCare Transport Service'
    };
  }

  // Network Statistics and Monitoring
  async getNetworkStats(): Promise<ProviderNetworkStats> {
    const providers = Array.from(this.providers.values());
    const facilities = Array.from(this.facilities.values());
    
    const providersByType = {} as { [key in ProviderType]: number };
    const facilitiesByType = {} as { [key in FacilityType]: number };
    const providersByRegion = {} as { [key in NigerRegion]: number };

    // Count providers by type
    providers.forEach(provider => {
      providersByType[provider.type] = (providersByType[provider.type] || 0) + 1;
      providersByRegion[provider.location.region] = (providersByRegion[provider.location.region] || 0) + 1;
    });

    // Count facilities by type
    facilities.forEach(facility => {
      facilitiesByType[facility.type] = (facilitiesByType[facility.type] || 0) + 1;
    });

    const stats: ProviderNetworkStats = {
      total_providers: providers.length,
      total_facilities: facilities.length,
      providers_by_type: providersByType,
      facilities_by_type: facilitiesByType,
      providers_by_region: providersByRegion,
      average_response_time: 2.3, // seconds
      network_uptime: 99.5, // percentage
      patient_satisfaction_rating: 4.6,
      referral_success_rate: 94.2 // percentage
    };

    this.emit('networkStatsGenerated', stats);
    return stats;
  }

  // Utility methods
  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private initializeNetworkData(): void {
    // Initialize with sample Niger healthcare network data
    this.initializeSampleProviders();
    this.initializeSampleFacilities();
    this.initializeProviderMemberships();
  }

  private initializeSampleProviders(): void {
    const sampleProviders: HealthcareProvider[] = [
      {
        id: 'provider_dr_aminata_niamey',
        name: 'Dr. Aminata Moussa',
        type: ProviderType.DOCTOR,
        license_number: 'MD_NIGER_2018_001234',
        specializations: [MedicalSpecialization.OBSTETRICS_GYNECOLOGY, MedicalSpecialization.MATERNAL_HEALTH],
        credentials: {
          medical_license: 'MD_NIGER_2018_001234',
          license_expiry: new Date('2025-12-31'),
          education: [{
            institution: 'Université Abdou Moumouni',
            degree: 'Doctor of Medicine',
            field_of_study: 'Obstetrics and Gynecology',
            graduation_year: 2015,
            country: 'Niger'
          }],
          certifications: [{
            name: 'Advanced Maternal Care Certificate',
            issuing_authority: 'Niger Medical Association',
            issue_date: new Date('2020-06-15'),
            certificate_number: 'AMC_2020_456'
          }],
          experience_years: 8,
          previous_employment: []
        },
        contact_info: {
          phone: '+227 96 12 34 56',
          email: 'dr.aminata@sahacare.ne',
          whatsapp: '+227 96 12 34 56',
          emergency_contact: '+227 90 98 76 54'
        },
        location: {
          region: NigerRegion.NIAMEY,
          city: 'Niamey',
          address: 'Hôpital National de Niamey, Quartier Plateau',
          coordinates: {
            latitude: 13.5116,
            longitude: 2.1254
          }
        },
        availability: {
          regular_schedule: {
            monday: { available: true, slots: [{ start_time: '08:00', end_time: '17:00' }], break_times: [{ start_time: '12:00', end_time: '14:00' }], prayer_breaks: true },
            tuesday: { available: true, slots: [{ start_time: '08:00', end_time: '17:00' }], break_times: [{ start_time: '12:00', end_time: '14:00' }], prayer_breaks: true },
            wednesday: { available: true, slots: [{ start_time: '08:00', end_time: '17:00' }], break_times: [{ start_time: '12:00', end_time: '14:00' }], prayer_breaks: true },
            thursday: { available: true, slots: [{ start_time: '08:00', end_time: '17:00' }], break_times: [{ start_time: '12:00', end_time: '14:00' }], prayer_breaks: true },
            friday: { available: true, slots: [{ start_time: '08:00', end_time: '11:30' }, { start_time: '15:00', end_time: '17:00' }], break_times: [], prayer_breaks: true }
          },
          exceptions: [],
          consultation_duration: 30,
          advance_booking_days: 14,
          same_day_appointments: false
        },
        languages: [SupportedLanguage.FRENCH, SupportedLanguage.HAUSA],
        status: 'active' as any,
        rating: 4.8,
        verification_status: VerificationStatus.VERIFIED,
        cultural_preferences: {
          gender_preference_accommodation: true,
          islamic_calendar_observance: true,
          traditional_medicine_integration: true,
          local_language_support: ['hausa', 'zarma'],
          cultural_sensitivity_training: true
        },
        created_at: new Date('2023-01-15'),
        updated_at: new Date()
      }
    ];

    sampleProviders.forEach(provider => {
      this.providers.set(provider.id, provider);
    });
  }

  private initializeSampleFacilities(): void {
    const sampleFacilities: HealthcareFacility[] = [
      {
        id: 'facility_hospital_national_niamey',
        name: 'Hôpital National de Niamey',
        type: FacilityType.NATIONAL_HOSPITAL,
        registration_number: 'HNN_2000_001',
        location: {
          region: NigerRegion.NIAMEY,
          city: 'Niamey',
          address: 'Boulevard de la République, Quartier Plateau',
          coordinates: {
            latitude: 13.5116,
            longitude: 2.1254
          },
          accessibility: {
            wheelchair_accessible: true,
            parking_available: true,
            public_transport_nearby: true,
            emergency_access: true
          }
        },
        services: [
          {
            service_id: 'emergency_care',
            name: 'Emergency Care',
            category: 'emergency' as any,
            availability: true,
            cost: { base_cost: 10000, currency: 'CFA', insurance_covered: true, payment_methods: ['cash' as any, 'mobile_money' as any] },
            requirements: []
          }
        ],
        equipment: [
          {
            equipment_id: 'xray_machine_01',
            name: 'Digital X-Ray Machine',
            type: 'imaging' as any,
            status: 'operational' as any,
            last_maintenance: new Date('2024-01-15'),
            next_maintenance: new Date('2024-07-15')
          }
        ],
        capacity: {
          total_beds: 400,
          icu_beds: 20,
          maternity_beds: 50,
          pediatric_beds: 80,
          emergency_beds: 30,
          outpatient_capacity: 200
        },
        operating_hours: {
          regular_hours: {
            monday: { available: true, slots: [{ start_time: '06:00', end_time: '22:00' }], break_times: [], prayer_breaks: false },
            tuesday: { available: true, slots: [{ start_time: '06:00', end_time: '22:00' }], break_times: [], prayer_breaks: false }
          },
          emergency_hours: {
            available_24_7: true,
            emergency_contact: '+227 20 72 35 31',
            response_time_minutes: 5
          },
          holiday_schedule: []
        },
        emergency_services: true,
        accreditation: {
          accreditation_body: 'Niger Ministry of Health',
          accreditation_level: 'Level 3 - National Hospital',
          valid_until: new Date('2025-12-31'),
          certificates: ['ISO_9001_2015', 'HEALTH_MINISTRY_ACCREDITATION']
        },
        contact_info: {
          main_phone: '+227 20 72 35 31',
          emergency_phone: '+227 20 72 35 32',
          email: 'contact@hnn.gov.ne',
          website: 'http://hnn.gov.ne'
        },
        network_status: 'connected' as any,
        created_at: new Date('2020-01-01'),
        updated_at: new Date()
      }
    ];

    sampleFacilities.forEach(facility => {
      this.facilities.set(facility.id, facility);
    });
  }

  private initializeProviderMemberships(): void {
    // Link providers to facilities
    const membership: ProviderNetworkMembership = {
      provider_id: 'provider_dr_aminata_niamey',
      facility_id: 'facility_hospital_national_niamey',
      role: 'senior_doctor' as any,
      employment_type: 'full_time' as any,
      start_date: new Date('2020-03-01'),
      permissions: {
        can_create_appointments: true,
        can_modify_appointments: true,
        can_cancel_appointments: true,
        can_access_patient_records: true,
        can_prescribe_medication: true,
        can_refer_patients: true,
        can_access_billing: true,
        emergency_access: true
      },
      status: 'active' as any
    };

    const facilityMemberships = this.memberships.get('facility_hospital_national_niamey') || [];
    facilityMemberships.push(membership);
    this.memberships.set('facility_hospital_national_niamey', facilityMemberships);
  }
}