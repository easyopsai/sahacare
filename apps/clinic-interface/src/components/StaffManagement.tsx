import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit2, Trash2, Search, Filter, Calendar, Clock, Shield, Mail, Phone, MapPin, Award, AlertTriangle, CheckCircle, UserCheck, UserX } from 'lucide-react';

interface StaffMember {
  id: string;
  firstName: string;
  lastName: string;
  firstNameHausa?: string;
  lastNameHausa?: string;
  role: 'doctor' | 'nurse' | 'receptionist' | 'pharmacist' | 'cleaner' | 'security' | 'admin';
  roleHausa?: string;
  department: string;
  departmentHausa?: string;
  specialization?: string;
  specializationHausa?: string;
  email: string;
  phoneNumber: string;
  alternatePhone?: string;
  address: string;
  addressHausa?: string;
  employeeId: string;
  hireDate: Date;
  contractType: 'permanent' | 'temporary' | 'contract' | 'volunteer';
  contractTypeHausa?: string;
  salary?: number;
  currency: 'XOF' | 'USD';
  status: 'active' | 'inactive' | 'on-leave' | 'suspended' | 'terminated';
  workingHours: {
    monday: { start: string; end: string; isWorking: boolean };
    tuesday: { start: string; end: string; isWorking: boolean };
    wednesday: { start: string; end: string; isWorking: boolean };
    thursday: { start: string; end: string; isWorking: boolean };
    friday: { start: string; end: string; isWorking: boolean };
    saturday: { start: string; end: string; isWorking: boolean };
    sunday: { start: string; end: string; isWorking: boolean };
  };
  permissions: string[];
  lastLogin?: Date;
  profilePicture?: string;
  emergencyContact: {
    name: string;
    nameHausa?: string;
    relationship: string;
    relationshipHausa?: string;
    phoneNumber: string;
  };
  qualifications: Array<{
    title: string;
    titleHausa?: string;
    institution: string;
    institutionHausa?: string;
    dateObtained: Date;
    expiryDate?: Date;
    isVerified: boolean;
  }>;
  prayerTimePreferences: {
    respectPrayerTimes: boolean;
    automaticBreaks: boolean;
    prayerRoomAccess: boolean;
  };
  culturalPreferences: {
    preferredLanguage: 'hausa' | 'french';
    ramadanSchedule?: boolean;
    culturalLeaves: string[];
  };
  performanceMetrics: {
    patientsServed: number;
    averageRating: number;
    completedTasks: number;
    attendanceRate: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface Attendance {
  id: string;
  staffId: string;
  date: Date;
  clockIn?: Date;
  clockOut?: Date;
  breakStart?: Date;
  breakEnd?: Date;
  totalHours?: number;
  status: 'present' | 'absent' | 'late' | 'half-day' | 'on-leave';
  notes?: string;
  notesHausa?: string;
  approvedBy?: string;
  prayerBreaks: Array<{
    prayer: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
    start: Date;
    end: Date;
    duration: number;
  }>;
}

interface Leave {
  id: string;
  staffId: string;
  type: 'annual' | 'sick' | 'maternity' | 'pilgrimage' | 'cultural' | 'emergency';
  typeHausa?: string;
  startDate: Date;
  endDate: Date;
  reason: string;
  reasonHausa?: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedAt: Date;
  approvedBy?: string;
  approvedAt?: Date;
  culturalImportance?: boolean;
  islamicHoliday?: string;
}

interface StaffManagementProps {
  language: 'hausa' | 'french';
  userRole: 'admin' | 'hr' | 'manager';
}

const StaffManagement: React.FC<StaffManagementProps> = ({ language, userRole }) => {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [activeTab, setActiveTab] = useState<'staff' | 'attendance' | 'leaves' | 'reports'>('staff');
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [isAddingStaff, setIsAddingStaff] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'role' | 'hireDate' | 'department'>('name');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const translations = {
    hausa: {
      title: "Gudanar da Ma'aikata",
      staff: "Ma'aikata",
      attendance: "Zuwan Aiki",
      leaves: "Hutun Aiki",
      reports: "Rahotanni",
      addStaff: "Ƙara Ma'aikaci",
      editStaff: "Gyara Ma'aikaci",
      deleteStaff: "Share Ma'aikaci",
      searchPlaceholder: "Nemo ma'aikaci...",
      allRoles: "Dukan Ayyuka",
      doctor: "Likita",
      nurse: "Jinya",
      receptionist: "Mai Karɓa",
      pharmacist: "Pharmacy",
      cleaner: "Mai Tsaftarwa",
      security: "Mai Gadi",
      admin: "Gudanarwa",
      allStatuses: "Dukan Halaye",
      active: "Mai Aiki",
      inactive: "Ba Mai Aiki ba",
      onLeave: "A Hutu",
      suspended: "An Dakatar",
      terminated: "An Kore",
      allDepartments: "Dukan Sassan",
      firstName: "Suna na Farko",
      lastName: "Suna na Karshe",
      role: "Aikin",
      department: "Sashe",
      email: "Imel",
      phone: "Wayar Tarho",
      address: "Adireshi",
      employeeId: "Lambar Ma'aikaci",
      hireDate: "Ranar Dauko",
      contractType: "Nau'in Kwangila",
      salary: "Lada",
      status: "Hali",
      workingHours: "Lokutan Aiki",
      permissions: "Iko",
      emergencyContact: "Lambar Gaggawa",
      qualifications: "Cancantar",
      performance: "Aikin",
      save: "Ajiye",
      cancel: "Soke",
      edit: "Gyara",
      delete: "Share",
      view: "Duba",
      activate: "Kunna",
      deactivate: "Kashe",
      present: "Yana",
      absent: "Ba Ya",
      late: "Ya Makara",
      halfDay: "Rabin Rana",
      clockIn: "Shigowa",
      clockOut: "Fita",
      totalHours: "Jimillar Sa'o'i",
      overtime: "Karin Aiki",
      annual: "Na Shekara",
      sick: "Rashin Lafiya",
      maternity: "Haihuwa",
      pilgrimage: "Aikin Hajji",
      cultural: "Na Al'ada",
      emergency: "Gaggawa",
      pending: "Ana Jira",
      approved: "An Yarda",
      rejected: "An Ƙi",
      permanent: "Na Dindindin",
      temporary: "Na Wucin Gadi",
      contract: "Kwangila",
      volunteer: "Mai Taimako",
      totalStaff: "Jimillar Ma'aikata",
      activeStaff: "Ma'aikata Masu Aiki",
      onLeaveToday: "A Hutu Yau",
      pendingLeaves: "Hutun da Ake Jira"
    },
    french: {
      title: "Gestion du Personnel",
      staff: "Personnel",
      attendance: "Présences",
      leaves: "Congés",
      reports: "Rapports",
      addStaff: "Ajouter Personnel",
      editStaff: "Modifier Personnel",
      deleteStaff: "Supprimer Personnel",
      searchPlaceholder: "Rechercher personnel...",
      allRoles: "Tous les Rôles",
      doctor: "Médecin",
      nurse: "Infirmier(ère)",
      receptionist: "Réceptionniste",
      pharmacist: "Pharmacien(ne)",
      cleaner: "Agent d'Entretien",
      security: "Sécurité",
      admin: "Administrateur",
      allStatuses: "Tous États",
      active: "Actif",
      inactive: "Inactif",
      onLeave: "En Congé",
      suspended: "Suspendu",
      terminated: "Licencié",
      allDepartments: "Tous Départements",
      firstName: "Prénom",
      lastName: "Nom",
      role: "Rôle",
      department: "Département",
      email: "Email",
      phone: "Téléphone",
      address: "Adresse",
      employeeId: "ID Employé",
      hireDate: "Date d'Embauche",
      contractType: "Type de Contrat",
      salary: "Salaire",
      status: "Statut",
      workingHours: "Horaires de Travail",
      permissions: "Permissions",
      emergencyContact: "Contact d'Urgence",
      qualifications: "Qualifications",
      performance: "Performance",
      save: "Enregistrer",
      cancel: "Annuler",
      edit: "Modifier",
      delete: "Supprimer",
      view: "Voir",
      activate: "Activer",
      deactivate: "Désactiver",
      present: "Présent",
      absent: "Absent",
      late: "En Retard",
      halfDay: "Demi-journée",
      clockIn: "Arrivée",
      clockOut: "Départ",
      totalHours: "Total Heures",
      overtime: "Heures Sup.",
      annual: "Congé Annuel",
      sick: "Congé Maladie",
      maternity: "Congé Maternité",
      pilgrimage: "Pèlerinage",
      cultural: "Congé Culturel",
      emergency: "Urgence",
      pending: "En Attente",
      approved: "Approuvé",
      rejected: "Rejeté",
      permanent: "Permanent",
      temporary: "Temporaire",
      contract: "Contractuel",
      volunteer: "Bénévole",
      totalStaff: "Total Personnel",
      activeStaff: "Personnel Actif",
      onLeaveToday: "En Congé Aujourd'hui",
      pendingLeaves: "Congés En Attente"
    }
  };

  const t = translations[language];

  useEffect(() => {
    loadMockData();
  }, []);

  const loadMockData = () => {
    const mockStaff: StaffMember[] = [
      {
        id: 'staff1',
        firstName: 'Dr. Aminata',
        lastName: 'Sow',
        firstNameHausa: 'Dokitiya Aminata',
        lastNameHausa: 'Sow',
        role: 'doctor',
        roleHausa: 'Likitiya',
        department: 'Médecine Générale',
        departmentHausa: 'Likitancin Gabaɗaya',
        specialization: 'Médecine Interne',
        specializationHausa: 'Likitanci na Ciki',
        email: 'aminata.sow@sahaclinic.ng',
        phoneNumber: '+227 96 12 34 56',
        alternatePhone: '+227 92 65 43 21',
        address: 'Quartier Plateau, Niamey',
        addressHausa: 'Unguwar Plateau, Niamey',
        employeeId: 'DOC001',
        hireDate: new Date('2022-03-15'),
        contractType: 'permanent',
        contractTypeHausa: 'na dindindin',
        salary: 850000,
        currency: 'XOF',
        status: 'active',
        workingHours: {
          monday: { start: '08:00', end: '17:00', isWorking: true },
          tuesday: { start: '08:00', end: '17:00', isWorking: true },
          wednesday: { start: '08:00', end: '17:00', isWorking: true },
          thursday: { start: '08:00', end: '17:00', isWorking: true },
          friday: { start: '08:00', end: '17:00', isWorking: true },
          saturday: { start: '09:00', end: '14:00', isWorking: true },
          sunday: { start: '', end: '', isWorking: false }
        },
        permissions: ['view_patients', 'create_appointments', 'prescribe_medication', 'access_reports'],
        lastLogin: new Date('2024-01-23T08:30:00'),
        emergencyContact: {
          name: 'Ibrahim Sow',
          nameHausa: 'Ibrahim Sow',
          relationship: 'Époux',
          relationshipHausa: 'Miji',
          phoneNumber: '+227 94 55 66 77'
        },
        qualifications: [
          {
            title: 'Doctorat en Médecine',
            titleHausa: 'Digiri na Likitanci',
            institution: 'Université Abdou Moumouni',
            institutionHausa: 'Jami\'ar Abdou Moumouni',
            dateObtained: new Date('2018-07-15'),
            isVerified: true
          },
          {
            title: 'Spécialisation Médecine Interne',
            titleHausa: 'Ƙwarewa a Likitancin Ciki',
            institution: 'Hôpital National de Niamey',
            institutionHausa: 'Asibitin Ƙasa na Niamey',
            dateObtained: new Date('2021-12-20'),
            isVerified: true
          }
        ],
        prayerTimePreferences: {
          respectPrayerTimes: true,
          automaticBreaks: true,
          prayerRoomAccess: true
        },
        culturalPreferences: {
          preferredLanguage: 'french',
          ramadanSchedule: true,
          culturalLeaves: ['Eid al-Fitr', 'Eid al-Adha', 'Mawlid']
        },
        performanceMetrics: {
          patientsServed: 1247,
          averageRating: 4.8,
          completedTasks: 856,
          attendanceRate: 96.5
        },
        createdAt: new Date('2022-03-15T09:00:00'),
        updatedAt: new Date('2024-01-20T14:30:00')
      },
      {
        id: 'staff2',
        firstName: 'Zeinab',
        lastName: 'Mamane',
        firstNameHausa: 'Zeinab',
        lastNameHausa: 'Mamane',
        role: 'nurse',
        roleHausa: 'Jinya',
        department: 'Soins Généraux',
        departmentHausa: 'Jinyar Gabaɗaya',
        email: 'zeinab.mamane@sahaclinic.ng',
        phoneNumber: '+227 94 78 90 12',
        address: 'Quartier Gamkalé, Niamey',
        addressHausa: 'Unguwar Gamkalé, Niamey',
        employeeId: 'NUR001',
        hireDate: new Date('2023-01-10'),
        contractType: 'permanent',
        contractTypeHausa: 'na dindindin',
        salary: 450000,
        currency: 'XOF',
        status: 'active',
        workingHours: {
          monday: { start: '07:00', end: '15:00', isWorking: true },
          tuesday: { start: '15:00', end: '23:00', isWorking: true },
          wednesday: { start: '07:00', end: '15:00', isWorking: true },
          thursday: { start: '15:00', end: '23:00', isWorking: true },
          friday: { start: '07:00', end: '15:00', isWorking: true },
          saturday: { start: '', end: '', isWorking: false },
          sunday: { start: '', end: '', isWorking: false }
        },
        permissions: ['view_patients', 'record_vitals', 'medication_administration', 'patient_care'],
        lastLogin: new Date('2024-01-23T07:15:00'),
        emergencyContact: {
          name: 'Fatima Mamane',
          nameHausa: 'Fatima Mamane',
          relationship: 'Mère',
          relationshipHausa: 'Uwa',
          phoneNumber: '+227 96 88 99 00'
        },
        qualifications: [
          {
            title: 'Diplôme d\'État Infirmier',
            titleHausa: 'Takardacin Jinya',
            institution: 'École Nationale de Santé Publique',
            institutionHausa: 'Makarantar Lafiyar Jama\'a ta Ƙasa',
            dateObtained: new Date('2022-06-30'),
            isVerified: true
          }
        ],
        prayerTimePreferences: {
          respectPrayerTimes: true,
          automaticBreaks: true,
          prayerRoomAccess: true
        },
        culturalPreferences: {
          preferredLanguage: 'hausa',
          ramadanSchedule: true,
          culturalLeaves: ['Eid al-Fitr', 'Eid al-Adha']
        },
        performanceMetrics: {
          patientsServed: 892,
          averageRating: 4.6,
          completedTasks: 654,
          attendanceRate: 98.2
        },
        createdAt: new Date('2023-01-10T08:00:00'),
        updatedAt: new Date('2024-01-22T16:45:00')
      },
      {
        id: 'staff3',
        firstName: 'Hassana',
        lastName: 'Garba',
        firstNameHausa: 'Hassana',
        lastNameHausa: 'Garba',
        role: 'receptionist',
        roleHausa: 'Mai Karɓa',
        department: 'Administration',
        departmentHausa: 'Gudanarwa',
        email: 'hassana.garba@sahaclinic.ng',
        phoneNumber: '+227 92 33 44 55',
        address: 'Quartier Koira Kano, Niamey',
        addressHausa: 'Unguwar Koira Kano, Niamey',
        employeeId: 'REC001',
        hireDate: new Date('2023-06-01'),
        contractType: 'permanent',
        contractTypeHausa: 'na dindindin',
        salary: 320000,
        currency: 'XOF',
        status: 'active',
        workingHours: {
          monday: { start: '08:00', end: '17:00', isWorking: true },
          tuesday: { start: '08:00', end: '17:00', isWorking: true },
          wednesday: { start: '08:00', end: '17:00', isWorking: true },
          thursday: { start: '08:00', end: '17:00', isWorking: true },
          friday: { start: '08:00', end: '17:00', isWorking: true },
          saturday: { start: '', end: '', isWorking: false },
          sunday: { start: '', end: '', isWorking: false }
        },
        permissions: ['schedule_appointments', 'patient_registration', 'payment_processing', 'basic_reports'],
        lastLogin: new Date('2024-01-23T08:00:00'),
        emergencyContact: {
          name: 'Maman Garba',
          nameHausa: 'Maman Garba',
          relationship: 'Père',
          relationshipHausa: 'Uba',
          phoneNumber: '+227 96 11 22 33'
        },
        qualifications: [
          {
            title: 'Baccalauréat Série G',
            titleHausa: 'Baccalauréat Série G',
            institution: 'Lycée Mariama, Niamey',
            institutionHausa: 'Makarantar Sakandare Mariama, Niamey',
            dateObtained: new Date('2022-07-10'),
            isVerified: true
          }
        ],
        prayerTimePreferences: {
          respectPrayerTimes: true,
          automaticBreaks: true,
          prayerRoomAccess: true
        },
        culturalPreferences: {
          preferredLanguage: 'hausa',
          ramadanSchedule: true,
          culturalLeaves: ['Eid al-Fitr', 'Eid al-Adha', 'Mawlid']
        },
        performanceMetrics: {
          patientsServed: 2156,
          averageRating: 4.4,
          completedTasks: 1834,
          attendanceRate: 94.8
        },
        createdAt: new Date('2023-06-01T09:00:00'),
        updatedAt: new Date('2024-01-21T11:20:00')
      },
      {
        id: 'staff4',
        firstName: 'Amadou',
        lastName: 'Ibrahim',
        firstNameHausa: 'Amadou',
        lastNameHausa: 'Ibrahim',
        role: 'security',
        roleHausa: 'Mai Gadi',
        department: 'Sécurité',
        departmentHausa: 'Tsaro',
        email: 'amadou.ibrahim@sahaclinic.ng',
        phoneNumber: '+227 90 77 88 99',
        address: 'Quartier Lazaret, Niamey',
        addressHausa: 'Unguwar Lazaret, Niamey',
        employeeId: 'SEC001',
        hireDate: new Date('2023-09-15'),
        contractType: 'contract',
        contractTypeHausa: 'kwangila',
        salary: 280000,
        currency: 'XOF',
        status: 'on-leave',
        workingHours: {
          monday: { start: '18:00', end: '06:00', isWorking: true },
          tuesday: { start: '18:00', end: '06:00', isWorking: true },
          wednesday: { start: '18:00', end: '06:00', isWorking: true },
          thursday: { start: '18:00', end: '06:00', isWorking: true },
          friday: { start: '18:00', end: '06:00', isWorking: true },
          saturday: { start: '18:00', end: '06:00', isWorking: true },
          sunday: { start: '18:00', end: '06:00', isWorking: true }
        },
        permissions: ['facility_access', 'emergency_response', 'visitor_management'],
        emergencyContact: {
          name: 'Aissa Ibrahim',
          nameHausa: 'Aissa Ibrahim',
          relationship: 'Épouse',
          relationshipHausa: 'Mata',
          phoneNumber: '+227 94 66 55 44'
        },
        qualifications: [
          {
            title: 'Certificat Agent de Sécurité',
            titleHausa: 'Takardacin Mai Gadi',
            institution: 'Centre de Formation Sécurité Niger',
            institutionHausa: 'Cibiyar Horar da Masu Gadi Niger',
            dateObtained: new Date('2023-05-20'),
            isVerified: true
          }
        ],
        prayerTimePreferences: {
          respectPrayerTimes: true,
          automaticBreaks: false,
          prayerRoomAccess: true
        },
        culturalPreferences: {
          preferredLanguage: 'hausa',
          ramadanSchedule: true,
          culturalLeaves: ['Eid al-Fitr', 'Eid al-Adha']
        },
        performanceMetrics: {
          patientsServed: 0,
          averageRating: 4.2,
          completedTasks: 156,
          attendanceRate: 92.1
        },
        createdAt: new Date('2023-09-15T10:00:00'),
        updatedAt: new Date('2024-01-18T09:15:00')
      }
    ];

    const mockAttendance: Attendance[] = [
      {
        id: 'att1',
        staffId: 'staff1',
        date: new Date('2024-01-23'),
        clockIn: new Date('2024-01-23T08:15:00'),
        clockOut: new Date('2024-01-23T17:30:00'),
        totalHours: 8.5,
        status: 'present',
        prayerBreaks: [
          {
            prayer: 'dhuhr',
            start: new Date('2024-01-23T12:30:00'),
            end: new Date('2024-01-23T12:45:00'),
            duration: 15
          },
          {
            prayer: 'asr',
            start: new Date('2024-01-23T15:15:00'),
            end: new Date('2024-01-23T15:30:00'),
            duration: 15
          }
        ]
      },
      {
        id: 'att2',
        staffId: 'staff2',
        date: new Date('2024-01-23'),
        clockIn: new Date('2024-01-23T07:00:00'),
        clockOut: new Date('2024-01-23T15:00:00'),
        totalHours: 8,
        status: 'present',
        prayerBreaks: [
          {
            prayer: 'dhuhr',
            start: new Date('2024-01-23T12:00:00'),
            end: new Date('2024-01-23T12:15:00'),
            duration: 15
          }
        ]
      },
      {
        id: 'att3',
        staffId: 'staff3',
        date: new Date('2024-01-23'),
        clockIn: new Date('2024-01-23T08:30:00'),
        clockOut: new Date('2024-01-23T17:00:00'),
        totalHours: 8,
        status: 'late',
        notes: 'Retard dû aux embouteillages',
        notesHaused: 'Ya makara saboda cunkoson ababen hawa',
        prayerBreaks: [
          {
            prayer: 'dhuhr',
            start: new Date('2024-01-23T12:30:00'),
            end: new Date('2024-01-23T12:45:00'),
            duration: 15
          }
        ]
      },
      {
        id: 'att4',
        staffId: 'staff4',
        date: new Date('2024-01-23'),
        status: 'on-leave',
        notes: 'Congé pour pèlerinage',
        notesHausa: 'Hutu don aikin hajji'
      }
    ];

    const mockLeaves: Leave[] = [
      {
        id: 'leave1',
        staffId: 'staff4',
        type: 'pilgrimage',
        typeHausa: 'aikin hajji',
        startDate: new Date('2024-01-20'),
        endDate: new Date('2024-02-10'),
        reason: 'Pèlerinage à la Mecque - accomplissement du Hajj',
        reasonHausa: 'Aikin Hajji zuwa Makka - cikawa aikin Hajji',
        status: 'approved',
        appliedAt: new Date('2023-12-15T10:00:00'),
        approvedBy: 'HR Manager',
        approvedAt: new Date('2023-12-20T14:30:00'),
        culturalImportance: true,
        islamicHoliday: 'Hajj'
      },
      {
        id: 'leave2',
        staffId: 'staff2',
        type: 'annual',
        typeHausa: 'na shekara',
        startDate: new Date('2024-02-15'),
        endDate: new Date('2024-02-20'),
        reason: 'Congé annuel - visite familiale',
        reasonHausa: 'Hutun shekara - ziyarar iyali',
        status: 'pending',
        appliedAt: new Date('2024-01-20T09:15:00')
      },
      {
        id: 'leave3',
        staffId: 'staff1',
        type: 'cultural',
        typeHausa: 'na al\'ada',
        startDate: new Date('2024-04-10'),
        endDate: new Date('2024-04-12'),
        reason: 'Célébration Eid al-Fitr avec la famille élargie',
        reasonHausa: 'Bikin Eid al-Fitr tare da dangi',
        status: 'approved',
        appliedAt: new Date('2024-01-15T11:20:00'),
        approvedBy: 'Dr. Admin',
        approvedAt: new Date('2024-01-18T16:45:00'),
        culturalImportance: true,
        islamicHoliday: 'Eid al-Fitr'
      }
    ];

    setStaff(mockStaff);
    setAttendance(mockAttendance);
    setLeaves(mockLeaves);
    setIsLoading(false);
  };

  const filteredStaff = staff.filter(member => {
    const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
    const fullNameHausa = `${member.firstNameHausa || member.firstName} ${member.lastNameHausa || member.lastName}`.toLowerCase();
    
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) ||
                         fullNameHausa.includes(searchTerm.toLowerCase()) ||
                         member.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = filterRole === 'all' || member.role === filterRole;
    const matchesStatus = filterStatus === 'all' || member.status === filterStatus;
    const matchesDepartment = filterDepartment === 'all' || member.department === filterDepartment;

    return matchesSearch && matchesRole && matchesStatus && matchesDepartment;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
      case 'role':
        return a.role.localeCompare(b.role);
      case 'hireDate':
        return b.hireDate.getTime() - a.hireDate.getTime();
      case 'department':
        return a.department.localeCompare(b.department);
      default:
        return 0;
    }
  });

  const getStatusBadgeColor = (status: string): string => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'on-leave': return 'bg-blue-100 text-blue-800';
      case 'suspended': return 'bg-orange-100 text-orange-800';
      case 'terminated': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleBadgeColor = (role: string): string => {
    switch (role) {
      case 'doctor': return 'bg-blue-100 text-blue-800';
      case 'nurse': return 'bg-green-100 text-green-800';
      case 'receptionist': return 'bg-purple-100 text-purple-800';
      case 'pharmacist': return 'bg-yellow-100 text-yellow-800';
      case 'cleaner': return 'bg-indigo-100 text-indigo-800';
      case 'security': return 'bg-red-100 text-red-800';
      case 'admin': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number, currency: string): string => {
    if (currency === 'XOF') {
      return `${amount.toLocaleString()} FCFA`;
    }
    return `$${amount.toFixed(2)}`;
  };

  const getDepartments = (): string[] => {
    return Array.from(new Set(staff.map(s => s.department)));
  };

  const renderStaffForm = () => {
    const member = selectedStaff || {
      id: '',
      firstName: '',
      lastName: '',
      firstNameHausa: '',
      lastNameHausa: '',
      role: 'nurse' as const,
      department: '',
      departmentHausa: '',
      specialization: '',
      email: '',
      phoneNumber: '',
      alternatePhone: '',
      address: '',
      addressHausa: '',
      employeeId: '',
      hireDate: new Date(),
      contractType: 'permanent' as const,
      salary: 0,
      currency: 'XOF' as const,
      status: 'active' as const,
      workingHours: {
        monday: { start: '08:00', end: '17:00', isWorking: true },
        tuesday: { start: '08:00', end: '17:00', isWorking: true },
        wednesday: { start: '08:00', end: '17:00', isWorking: true },
        thursday: { start: '08:00', end: '17:00', isWorking: true },
        friday: { start: '08:00', end: '17:00', isWorking: true },
        saturday: { start: '', end: '', isWorking: false },
        sunday: { start: '', end: '', isWorking: false }
      },
      permissions: [],
      emergencyContact: {
        name: '',
        relationship: '',
        phoneNumber: ''
      },
      qualifications: [],
      prayerTimePreferences: {
        respectPrayerTimes: true,
        automaticBreaks: false,
        prayerRoomAccess: true
      },
      culturalPreferences: {
        preferredLanguage: 'french' as const,
        culturalLeaves: []
      },
      performanceMetrics: {
        patientsServed: 0,
        averageRating: 0,
        completedTasks: 0,
        attendanceRate: 0
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {selectedStaff ? t.editStaff : t.addStaff}
          </h3>
          <button
            onClick={() => {
              setSelectedStaff(null);
              setIsAddingStaff(false);
            }}
            className="text-gray-400 hover:text-gray-600"
          >
            <Users className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.firstName}
            </label>
            <input
              type="text"
              value={member.firstName}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Prénom"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.lastName}
            </label>
            <input
              type="text"
              value={member.lastName}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nom de famille"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.role}
            </label>
            <select
              value={member.role}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="doctor">{t.doctor}</option>
              <option value="nurse">{t.nurse}</option>
              <option value="receptionist">{t.receptionist}</option>
              <option value="pharmacist">{t.pharmacist}</option>
              <option value="cleaner">{t.cleaner}</option>
              <option value="security">{t.security}</option>
              <option value="admin">{t.admin}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.department}
            </label>
            <input
              type="text"
              value={member.department}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Département"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.email}
            </label>
            <input
              type="email"
              value={member.email}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="email@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.phone}
            </label>
            <input
              type="tel"
              value={member.phoneNumber}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="+227 96 12 34 56"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.employeeId}
            </label>
            <input
              type="text"
              value={member.employeeId}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="EMP001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.hireDate}
            </label>
            <input
              type="date"
              value={member.hireDate.toISOString().split('T')[0]}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.contractType}
            </label>
            <select
              value={member.contractType}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="permanent">{t.permanent}</option>
              <option value="temporary">{t.temporary}</option>
              <option value="contract">{t.contract}</option>
              <option value="volunteer">{t.volunteer}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.salary}
            </label>
            <div className="flex">
              <input
                type="number"
                value={member.salary}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
              />
              <select
                value={member.currency}
                className="px-3 py-2 border border-gray-300 border-l-0 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="XOF">FCFA</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t.address}
          </label>
          <textarea
            value={member.address}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Adresse complète..."
          />
        </div>

        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Contact d'urgence</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <input
              type="text"
              value={member.emergencyContact.name}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nom du contact"
            />
            <input
              type="text"
              value={member.emergencyContact.relationship}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Relation"
            />
            <input
              type="tel"
              value={member.emergencyContact.phoneNumber}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Téléphone"
            />
          </div>
        </div>

        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Préférences culturelles</h4>
          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={member.prayerTimePreferences.respectPrayerTimes}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Respecter les heures de prière</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={member.prayerTimePreferences.automaticBreaks}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Pauses automatiques</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={member.culturalPreferences.ramadanSchedule}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Horaire Ramadan</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={() => {
              setSelectedStaff(null);
              setIsAddingStaff(false);
            }}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            {t.cancel}
          </button>
          <button
            onClick={() => {
              setSelectedStaff(null);
              setIsAddingStaff(false);
            }}
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors"
          >
            {t.save}
          </button>
        </div>
      </div>
    );
  };

  const renderStaffTab = () => (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-lg">
          <div className="relative">
            <Search className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        
        <div className="flex gap-2">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t.allRoles}</option>
            <option value="doctor">{t.doctor}</option>
            <option value="nurse">{t.nurse}</option>
            <option value="receptionist">{t.receptionist}</option>
            <option value="pharmacist">{t.pharmacist}</option>
            <option value="cleaner">{t.cleaner}</option>
            <option value="security">{t.security}</option>
            <option value="admin">{t.admin}</option>
          </select>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t.allStatuses}</option>
            <option value="active">{t.active}</option>
            <option value="inactive">{t.inactive}</option>
            <option value="on-leave">{t.onLeave}</option>
            <option value="suspended">{t.suspended}</option>
            <option value="terminated">{t.terminated}</option>
          </select>

          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t.allDepartments}</option>
            {getDepartments().map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>

          <button
            onClick={() => setIsAddingStaff(true)}
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            {t.addStaff}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t.totalStaff}</p>
              <p className="text-2xl font-bold text-gray-900">{staff.length}</p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t.activeStaff}</p>
              <p className="text-2xl font-bold text-green-600">
                {staff.filter(s => s.status === 'active').length}
              </p>
            </div>
            <UserCheck className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t.onLeaveToday}</p>
              <p className="text-2xl font-bold text-blue-600">
                {staff.filter(s => s.status === 'on-leave').length}
              </p>
            </div>
            <Calendar className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t.pendingLeaves}</p>
              <p className="text-2xl font-bold text-orange-600">
                {leaves.filter(l => l.status === 'pending').length}
              </p>
            </div>
            <Clock className="h-8 w-8 text-orange-600" />
          </div>
        </div>
      </div>

      {(isAddingStaff || selectedStaff) && renderStaffForm()}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('name')}>
                  {t.firstName} / {t.lastName}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('role')}>
                  {t.role}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('department')}>
                  {t.department}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('hireDate')}>
                  {t.hireDate}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.status}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Performance
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStaff.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-600">
                          {member.firstName.charAt(0)}{member.lastName.charAt(0)}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {language === 'hausa' ? 
                            `${member.firstNameHausa || member.firstName} ${member.lastNameHausa || member.lastName}` :
                            `${member.firstName} ${member.lastName}`
                          }
                        </div>
                        <div className="text-sm text-gray-500">{member.employeeId}</div>
                        {member.prayerTimePreferences.respectPrayerTimes && (
                          <div className="text-xs text-green-600">🕌 Prière respectée</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor(member.role)}`}>
                      {language === 'hausa' ? (member.roleHausa || t[member.role as keyof typeof t]) : t[member.role as keyof typeof t]}
                    </span>
                    {member.specialization && (
                      <div className="text-xs text-gray-500 mt-1">
                        {language === 'hausa' ? (member.specializationHausa || member.specialization) : member.specialization}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {language === 'hausa' ? (member.departmentHausa || member.department) : member.department}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 mr-1" />
                      {member.phoneNumber}
                    </div>
                    <div className="flex items-center mt-1">
                      <Mail className="h-4 w-4 mr-1" />
                      {member.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {member.hireDate.toLocaleDateString()}
                    <div className="text-xs text-gray-400">
                      {Math.floor((new Date().getTime() - member.hireDate.getTime()) / (1000 * 60 * 60 * 24 * 365))} an(s)
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(member.status)}`}>
                      {t[member.status.replace('-', '') as keyof typeof t]}
                    </span>
                    {member.lastLogin && (
                      <div className="text-xs text-gray-400 mt-1">
                        Dernière connexion: {member.lastLogin.toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Award className="h-4 w-4 mr-1 text-yellow-500" />
                      {member.performanceMetrics.averageRating.toFixed(1)}/5
                    </div>
                    <div className="text-xs text-gray-400">
                      {member.performanceMetrics.attendanceRate.toFixed(1)}% présence
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => setSelectedStaff(member)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      {member.status === 'active' ? (
                        <button className="text-orange-600 hover:text-orange-900">
                          <UserX className="h-4 w-4" />
                        </button>
                      ) : (
                        <button className="text-green-600 hover:text-green-900">
                          <UserCheck className="h-4 w-4" />
                        </button>
                      )}
                      <button className="text-red-600 hover:text-red-900">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAttendanceTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">{t.attendance}</h3>
        <div className="flex gap-2">
          <input
            type="date"
            value={selectedDate.toISOString().split('T')[0]}
            onChange={(e) => setSelectedDate(new Date(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-md transition-colors">
            Marquer Présence
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Personnel
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.clockIn}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.clockOut}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pauses Prière
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.totalHours}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.status}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {attendance
                .filter(att => att.date.toDateString() === selectedDate.toDateString())
                .map((att) => {
                  const staffMember = staff.find(s => s.id === att.staffId);
                  return (
                    <tr key={att.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {staffMember ? 
                            `${staffMember.firstName} ${staffMember.lastName}` : 
                            'Personnel inconnu'
                          }
                        </div>
                        <div className="text-sm text-gray-500">
                          {staffMember?.employeeId}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {att.clockIn ? att.clockIn.toLocaleTimeString() : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {att.clockOut ? att.clockOut.toLocaleTimeString() : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          {att.prayerBreaks.map((prayerBreak, index) => (
                            <div key={index} className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                              🕌 {prayerBreak.prayer}: {prayerBreak.duration}min
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {att.totalHours ? `${att.totalHours}h` : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          att.status === 'present' ? 'bg-green-100 text-green-800' :
                          att.status === 'late' ? 'bg-yellow-100 text-yellow-800' :
                          att.status === 'absent' ? 'bg-red-100 text-red-800' :
                          att.status === 'half-day' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {t[att.status.replace('-', '') as keyof typeof t]}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {language === 'hausa' ? (att.notesHausa || att.notes) : att.notes}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderLeavesTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">{t.leaves}</h3>
        <button className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Nouvelle Demande
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Personnel
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Période
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Motif
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.status}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Demandé le
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {leaves.map((leave) => {
                const staffMember = staff.find(s => s.id === leave.staffId);
                const duration = Math.ceil((leave.endDate.getTime() - leave.startDate.getTime()) / (1000 * 60 * 60 * 24));
                
                return (
                  <tr key={leave.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {staffMember ? 
                          `${staffMember.firstName} ${staffMember.lastName}` : 
                          'Personnel inconnu'
                        }
                      </div>
                      <div className="text-sm text-gray-500">
                        {staffMember?.employeeId}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        leave.type === 'annual' ? 'bg-blue-100 text-blue-800' :
                        leave.type === 'sick' ? 'bg-red-100 text-red-800' :
                        leave.type === 'maternity' ? 'bg-pink-100 text-pink-800' :
                        leave.type === 'pilgrimage' ? 'bg-green-100 text-green-800' :
                        leave.type === 'cultural' ? 'bg-purple-100 text-purple-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {language === 'hausa' ? (leave.typeHausa || t[leave.type as keyof typeof t]) : t[leave.type as keyof typeof t]}
                        {leave.culturalImportance && ' 🕌'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>{leave.startDate.toLocaleDateString()} - {leave.endDate.toLocaleDateString()}</div>
                      <div className="text-xs text-gray-500">{duration} jour{duration > 1 ? 's' : ''}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {language === 'hausa' ? (leave.reasonHausa || leave.reason) : leave.reason}
                      {leave.islamicHoliday && (
                        <div className="text-xs text-green-600 mt-1">
                          🕌 {leave.islamicHoliday}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        leave.status === 'approved' ? 'bg-green-100 text-green-800' :
                        leave.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {t[leave.status as keyof typeof t]}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>{leave.appliedAt.toLocaleDateString()}</div>
                      {leave.approvedAt && (
                        <div className="text-xs text-gray-400">
                          Approuvé: {leave.approvedAt.toLocaleDateString()}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {leave.status === 'pending' && (
                        <div className="flex items-center justify-end space-x-2">
                          <button className="text-green-600 hover:text-green-900">
                            <CheckCircle className="h-4 w-4" />
                          </button>
                          <button className="text-red-600 hover:text-red-900">
                            <AlertTriangle className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderReportsTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">{t.reports}</h3>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-md transition-colors">
            Rapport PDF
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors">
            Rapport Excel
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Répartition par rôle</h4>
          
          <div className="space-y-3">
            {['doctor', 'nurse', 'receptionist', 'pharmacist', 'cleaner', 'security', 'admin'].map(role => {
              const count = staff.filter(s => s.role === role).length;
              const percentage = ((count / staff.length) * 100).toFixed(1);
              
              return (
                <div key={role} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium mr-2 ${getRoleBadgeColor(role)}`}>
                      {t[role as keyof typeof t]}
                    </span>
                  </span>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-900 mr-2">{count}</span>
                    <span className="text-xs text-gray-500">({percentage}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Performance moyenne</h4>
          
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Note moyenne:</span>
              <span className="text-sm font-medium text-gray-900">
                {(staff.reduce((sum, s) => sum + s.performanceMetrics.averageRating, 0) / staff.length).toFixed(1)}/5
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Présence moyenne:</span>
              <span className="text-sm font-medium text-gray-900">
                {(staff.reduce((sum, s) => sum + s.performanceMetrics.attendanceRate, 0) / staff.length).toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Patients servis:</span>
              <span className="text-sm font-medium text-gray-900">
                {staff.reduce((sum, s) => sum + s.performanceMetrics.patientsServed, 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Tâches complétées:</span>
              <span className="text-sm font-medium text-gray-900">
                {staff.reduce((sum, s) => sum + s.performanceMetrics.completedTasks, 0)}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Considérations culturelles</h4>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">🕌 Respectent prières:</span>
              <span className="text-sm font-medium text-purple-600">
                {staff.filter(s => s.prayerTimePreferences.respectPrayerTimes).length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">📅 Horaire Ramadan:</span>
              <span className="text-sm font-medium text-green-600">
                {staff.filter(s => s.culturalPreferences.ramadanSchedule).length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">🗣️ Préfèrent Hausa:</span>
              <span className="text-sm font-medium text-blue-600">
                {staff.filter(s => s.culturalPreferences.preferredLanguage === 'hausa').length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">🗣️ Préfèrent Français:</span>
              <span className="text-sm font-medium text-blue-600">
                {staff.filter(s => s.culturalPreferences.preferredLanguage === 'french').length}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Types de contrats</h4>
          
          <div className="space-y-3">
            {['permanent', 'temporary', 'contract', 'volunteer'].map(contractType => {
              const count = staff.filter(s => s.contractType === contractType).length;
              
              return (
                <div key={contractType} className="flex justify-between">
                  <span className="text-sm text-gray-600">
                    {t[contractType as keyof typeof t]}:
                  </span>
                  <span className="text-sm font-medium text-gray-900">{count}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex justify-between text-sm font-medium">
              <span className="text-gray-600">Masse salariale totale:</span>
              <span className="text-gray-900">
                {formatCurrency(
                  staff.reduce((total, s) => total + (s.salary || 0), 0),
                  'XOF'
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Congés par type</h4>
          
          <div className="space-y-3">
            {['annual', 'sick', 'maternity', 'pilgrimage', 'cultural', 'emergency'].map(leaveType => {
              const count = leaves.filter(l => l.type === leaveType).length;
              
              return (
                <div key={leaveType} className="flex justify-between">
                  <span className="text-sm text-gray-600">
                    {t[leaveType as keyof typeof t]}:
                  </span>
                  <span className="text-sm font-medium text-gray-900">{count}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="text-sm">
              <div className="flex justify-between text-green-600">
                <span>Approuvés:</span>
                <span>{leaves.filter(l => l.status === 'approved').length}</span>
              </div>
              <div className="flex justify-between text-yellow-600">
                <span>En attente:</span>
                <span>{leaves.filter(l => l.status === 'pending').length}</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>Rejetés:</span>
                <span>{leaves.filter(l => l.status === 'rejected').length}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Ancienneté du personnel</h4>
          
          <div className="space-y-3">
            {[
              { label: '< 6 mois', months: 6 },
              { label: '6 mois - 1 an', months: 12 },
              { label: '1 - 2 ans', months: 24 },
              { label: '2 - 5 ans', months: 60 },
              { label: '> 5 ans', months: 999 }
            ].map(({ label, months }, index, arr) => {
              const now = new Date();
              const count = staff.filter(s => {
                const monthsWorked = (now.getTime() - s.hireDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
                if (index === 0) return monthsWorked < months;
                if (index === arr.length - 1) return monthsWorked > arr[index - 1].months;
                return monthsWorked >= arr[index - 1].months && monthsWorked < months;
              }).length;

              return (
                <div key={label} className="flex justify-between">
                  <span className="text-sm text-gray-600">{label}:</span>
                  <span className="text-sm font-medium text-gray-900">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du personnel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-3">
              <Users className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">{t.title}</h1>
            </div>
            <div className="text-sm text-gray-500">
              {filteredStaff.length} membre{filteredStaff.length !== 1 ? 's' : ''} du personnel
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { key: 'staff', label: t.staff, icon: Users },
                { key: 'attendance', label: t.attendance, icon: Clock },
                { key: 'leaves', label: t.leaves, icon: Calendar },
                { key: 'reports', label: t.reports, icon: Filter }
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key as any)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-6">
          {activeTab === 'staff' && renderStaffTab()}
          {activeTab === 'attendance' && renderAttendanceTab()}
          {activeTab === 'leaves' && renderLeavesTab()}
          {activeTab === 'reports' && renderReportsTab()}
        </div>
      </div>
    </div>
  );
};

export default StaffManagement;