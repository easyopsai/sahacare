import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, User, Shield, Mail, Phone, Eye, EyeOff, Download, UserPlus, Lock } from 'lucide-react';

// Niger regions for user assignment
const NIGER_REGIONS = {
  'Agadez': ['Agadez', 'Arlit', 'Bilma', 'Tchirozerine'],
  'Diffa': ['Diffa', 'Bosso', 'Gueskerou', 'Mainé-Soroa', 'N\'Gourti', 'N\'Guigmi'],
  'Dosso': ['Dosso', 'Boboye', 'Dogondoutchi', 'Falmey', 'Gaya', 'Loga'],
  'Maradi': ['Maradi', 'Aguie', 'Dakoro', 'Gazaoua', 'Guidan Roumdji', 'Madarounfa', 'Mayahi', 'Tessaoua'],
  'Niamey': ['Niamey I', 'Niamey II', 'Niamey III', 'Niamey IV', 'Niamey V'],
  'Tahoua': ['Tahoua', 'Abalak', 'Bagaroua', 'Bouza', 'Illéla', 'Keita', 'Madaoua', 'Malbaza', 'Tassara', 'Tchin-Tabaraden', 'Tillia'],
  'Tillabéri': ['Tillabéri', 'Abala', 'Ayerou', 'Balleyara', 'Banibangou', 'Bankilaré', 'Filingué', 'Gothèye', 'Kollo', 'Ouallam', 'Saï', 'Téra', 'Torodi'],
  'Zinder': ['Zinder', 'Belbédji', 'Damagaram Takaya', 'Dungass', 'Gouré', 'Magaria', 'Mirriah', 'Tanout']
};

// User roles and permissions
const USER_ROLES = {
  'super_admin': {
    nameFr: 'Super Administrateur',
    nameHa: 'Babban Administrator',
    permissions: ['all'],
    color: 'red'
  },
  'admin': {
    nameFr: 'Administrateur',
    nameHa: 'Administrator',
    permissions: ['manage_users', 'manage_clinics', 'manage_pharmacies', 'view_reports'],
    color: 'purple'
  },
  'doctor': {
    nameFr: 'Médecin',
    nameHa: 'Likita',
    permissions: ['manage_patients', 'create_appointments', 'prescribe_medication', 'view_medical_records'],
    color: 'blue'
  },
  'nurse': {
    nameFr: 'Infirmier(ère)',
    nameHa: 'Ma\'aikacin Jinya',
    permissions: ['manage_patients', 'create_appointments', 'view_medical_records'],
    color: 'green'
  },
  'pharmacist': {
    nameFr: 'Pharmacien',
    nameHa: '\'Dan Magani',
    permissions: ['manage_prescriptions', 'manage_inventory', 'dispense_medication'],
    color: 'yellow'
  },
  'receptionist': {
    nameFr: 'Réceptionniste',
    nameHa: 'Ma\'aikacin Karɓa',
    permissions: ['create_appointments', 'manage_schedule', 'basic_patient_info'],
    color: 'gray'
  },
  'operator': {
    nameFr: 'Opérateur USSD',
    nameHa: 'Ma\'aikacin USSD',
    permissions: ['handle_ussd', 'basic_appointments', 'customer_support'],
    color: 'indigo'
  }
};

interface User {
  id: string;
  firstName: string;
  firstNameHa: string;
  lastName: string;
  lastNameHa: string;
  email: string;
  phone: string;
  role: keyof typeof USER_ROLES;
  region: string;
  department: string;
  clinic?: string;
  pharmacy?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  lastLogin: string;
  profilePicture?: string;
  bio?: string;
  bioHa?: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

interface UserManagementAdminProps {
  currentLanguage: 'hausa' | 'french';
  userRole: string;
  currentUserId: string;
  onUserUpdate?: (user: User) => void;
}

const UserManagementAdmin: React.FC<UserManagementAdminProps> = ({
  currentLanguage,
  userRole,
  currentUserId,
  onUserUpdate
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view' | 'password'>('add');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedRole, setSelectedRole] = useState<keyof typeof USER_ROLES | ''>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [showPassword, setShowPassword] = useState(false);

  // Mock user data
  useEffect(() => {
    const mockUsers: User[] = [
      {
        id: '1',
        firstName: 'Aminatou',
        firstNameHa: 'Aminatou',
        lastName: 'Abdou',
        lastNameHa: 'Abdou',
        email: 'aminatou.abdou@sahacare.ne',
        phone: '+227 90 12 34 56',
        role: 'admin',
        region: 'Niamey',
        department: 'Niamey II',
        clinic: 'Hôpital National Lamordé',
        isActive: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        lastLogin: '2024-01-20T08:30:00Z',
        bio: 'Administratrice système expérimentée',
        bioHa: 'Gwaninta Administrator mai gwaninta',
        permissions: ['manage_users', 'manage_clinics', 'manage_pharmacies', 'view_reports'],
        createdAt: '2023-06-15T10:00:00Z',
        updatedAt: '2024-01-20T08:30:00Z',
        createdBy: 'system'
      },
      {
        id: '2',
        firstName: 'Ibrahim',
        firstNameHa: 'Ibrahim',
        lastName: 'Moussa',
        lastNameHa: 'Moussa',
        email: 'dr.ibrahim@sahacare.ne',
        phone: '+227 96 78 90 12',
        role: 'doctor',
        region: 'Maradi',
        department: 'Maradi',
        clinic: 'Hôpital Régional de Maradi',
        isActive: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        lastLogin: '2024-01-19T14:15:00Z',
        bio: 'Médecin généraliste avec 10 ans d\'expérience',
        bioHa: 'Likita na gama-gari mai shekaru 10 na kwarewa',
        permissions: ['manage_patients', 'create_appointments', 'prescribe_medication', 'view_medical_records'],
        createdAt: '2023-08-01T09:00:00Z',
        updatedAt: '2024-01-19T14:15:00Z',
        createdBy: '1'
      },
      {
        id: '3',
        firstName: 'Fatouma',
        firstNameHa: 'Fatouma',
        lastName: 'Ali',
        lastNameHa: 'Ali',
        email: 'fatouma.ali@sahacare.ne',
        phone: '+227 93 45 67 89',
        role: 'nurse',
        region: 'Zinder',
        department: 'Zinder',
        clinic: 'Centre de Santé Zinder',
        isActive: true,
        isEmailVerified: true,
        isPhoneVerified: false,
        lastLogin: '2024-01-18T16:45:00Z',
        bio: 'Infirmière chef de service',
        bioHa: 'Shugabar ma\'aikatan jinya',
        permissions: ['manage_patients', 'create_appointments', 'view_medical_records'],
        createdAt: '2023-09-10T11:30:00Z',
        updatedAt: '2024-01-18T16:45:00Z',
        createdBy: '1'
      }
    ];
    setUsers(mockUsers);
    setFilteredUsers(mockUsers);
  }, []);

  // Filter users based on search and filters
  useEffect(() => {
    let filtered = users.filter(user => {
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
      const fullNameHa = `${user.firstNameHa} ${user.lastNameHa}`.toLowerCase();
      const matchesSearch = 
        fullName.includes(searchTerm.toLowerCase()) ||
        fullNameHa.includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone.includes(searchTerm);
      
      const matchesRegion = !selectedRegion || user.region === selectedRegion;
      const matchesRole = !selectedRole || user.role === selectedRole;
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'active' && user.isActive) ||
        (statusFilter === 'inactive' && !user.isActive);

      return matchesSearch && matchesRegion && matchesRole && matchesStatus;
    });

    setFilteredUsers(filtered);
  }, [searchTerm, selectedRegion, selectedRole, statusFilter, users]);

  const handleAddUser = () => {
    setSelectedUser(null);
    setModalMode('add');
    setShowModal(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setModalMode('edit');
    setShowModal(true);
  };

  const handleViewUser = (user: User) => {
    setSelectedUser(user);
    setModalMode('view');
    setShowModal(true);
  };

  const handleChangePassword = (user: User) => {
    setSelectedUser(user);
    setModalMode('password');
    setShowModal(true);
  };

  const handleDeleteUser = (user: User) => {
    if (user.id === currentUserId) {
      alert(currentLanguage === 'hausa' ? 'Ba za ku iya share kanku ba!' : 'Vous ne pouvez pas vous supprimer!');
      return;
    }
    
    if (window.confirm(
      currentLanguage === 'hausa' 
        ? `Ka tabbata kana son share ${user.firstNameHa} ${user.lastNameHa}?`
        : `Êtes-vous sûr de vouloir supprimer ${user.firstName} ${user.lastName}?`
    )) {
      setUsers(prev => prev.filter(u => u.id !== user.id));
    }
  };

  const handleSaveUser = (userData: Partial<User>) => {
    if (modalMode === 'add') {
      const newUser: User = {
        ...userData,
        id: Date.now().toString(),
        permissions: USER_ROLES[userData.role as keyof typeof USER_ROLES]?.permissions || [],
        isActive: true,
        isEmailVerified: false,
        isPhoneVerified: false,
        lastLogin: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: currentUserId
      } as User;
      setUsers(prev => [...prev, newUser]);
    } else if (modalMode === 'edit' && selectedUser) {
      setUsers(prev => prev.map(u => 
        u.id === selectedUser.id 
          ? { 
              ...u, 
              ...userData, 
              permissions: USER_ROLES[userData.role as keyof typeof USER_ROLES]?.permissions || u.permissions,
              updatedAt: new Date().toISOString() 
            }
          : u
      ));
    }
    setShowModal(false);
  };

  const UserModal = () => {
    const [formData, setFormData] = useState<Partial<User>>(
      selectedUser || {
        firstName: '',
        firstNameHa: '',
        lastName: '',
        lastNameHa: '',
        email: '',
        phone: '',
        role: 'receptionist',
        region: '',
        department: '',
        clinic: '',
        pharmacy: '',
        bio: '',
        bioHa: ''
      }
    );

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const availableDepartments = formData.region ? NIGER_REGIONS[formData.region as keyof typeof NIGER_REGIONS] || [] : [];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900">
              {modalMode === 'add' && (currentLanguage === 'hausa' ? 'Ƙara Mai Amfani' : 'Ajouter Utilisateur')}
              {modalMode === 'edit' && (currentLanguage === 'hausa' ? 'Gyara Mai Amfani' : 'Modifier Utilisateur')}
              {modalMode === 'view' && (currentLanguage === 'hausa' ? 'Duba Mai Amfani' : 'Voir Utilisateur')}
              {modalMode === 'password' && (currentLanguage === 'hausa' ? 'Canza Kalmar Wucewa' : 'Changer Mot de Passe')}
            </h3>
          </div>

          <div className="p-6 space-y-6">
            {modalMode === 'password' ? (
              // Password change form
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Kalmar Wucewa Sabuwa' : 'Nouveau Mot de Passe'}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full p-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Sake Rubuta Kalmar Wucewa' : 'Confirmer Mot de Passe'}
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            ) : (
              // User form
              <>
                {/* Personal Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Sunan Farko (Faransanci)' : 'Prénom (Français)'}
                    </label>
                    <input
                      type="text"
                      value={formData.firstName || ''}
                      onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                      disabled={modalMode === 'view'}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Sunan Farko (Hausa)' : 'Prénom (Hausa)'}
                    </label>
                    <input
                      type="text"
                      value={formData.firstNameHa || ''}
                      onChange={(e) => setFormData({...formData, firstNameHa: e.target.value})}
                      disabled={modalMode === 'view'}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Sunan Iyali (Faransanci)' : 'Nom (Français)'}
                    </label>
                    <input
                      type="text"
                      value={formData.lastName || ''}
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                      disabled={modalMode === 'view'}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Sunan Iyali (Hausa)' : 'Nom (Hausa)'}
                    </label>
                    <input
                      type="text"
                      value={formData.lastNameHa || ''}
                      onChange={(e) => setFormData({...formData, lastNameHa: e.target.value})}
                      disabled={modalMode === 'view'}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Contact Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Imel' : 'Email'}
                    </label>
                    <input
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      disabled={modalMode === 'view'}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Wayar Tarho' : 'Téléphone'}
                    </label>
                    <input
                      type="tel"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      disabled={modalMode === 'view'}
                      placeholder="+227 XX XX XX XX"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Role and Location */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Matsayi' : 'Rôle'}
                    </label>
                    <select
                      value={formData.role || ''}
                      onChange={(e) => setFormData({...formData, role: e.target.value as keyof typeof USER_ROLES})}
                      disabled={modalMode === 'view'}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {Object.entries(USER_ROLES).map(([key, role]) => (
                        <option key={key} value={key}>
                          {currentLanguage === 'hausa' ? role.nameHa : role.nameFr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Lardi' : 'Région'}
                    </label>
                    <select
                      value={formData.region || ''}
                      onChange={(e) => {
                        setFormData({...formData, region: e.target.value, department: ''});
                      }}
                      disabled={modalMode === 'view'}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">{currentLanguage === 'hausa' ? 'Zaɓi Lardi' : 'Sélectionner Région'}</option>
                      {Object.keys(NIGER_REGIONS).map(region => (
                        <option key={region} value={region}>{region}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Gunduma' : 'Département'}
                    </label>
                    <select
                      value={formData.department || ''}
                      onChange={(e) => setFormData({...formData, department: e.target.value})}
                      disabled={modalMode === 'view' || !formData.region}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">{currentLanguage === 'hausa' ? 'Zaɓi Gunduma' : 'Sélectionner Département'}</option>
                      {availableDepartments.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Workplace Assignment */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Asibiti/Cibiyar Kiwon Lafiya' : 'Clinique/Hôpital'}
                    </label>
                    <input
                      type="text"
                      value={formData.clinic || ''}
                      onChange={(e) => setFormData({...formData, clinic: e.target.value})}
                      disabled={modalMode === 'view'}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Kantin Magani' : 'Pharmacie'}
                    </label>
                    <input
                      type="text"
                      value={formData.pharmacy || ''}
                      onChange={(e) => setFormData({...formData, pharmacy: e.target.value})}
                      disabled={modalMode === 'view'}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Bio */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Bayanin Kai (Faransanci)' : 'Biographie (Français)'}
                    </label>
                    <textarea
                      value={formData.bio || ''}
                      onChange={(e) => setFormData({...formData, bio: e.target.value})}
                      disabled={modalMode === 'view'}
                      rows={3}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {currentLanguage === 'hausa' ? 'Bayanin Kai (Hausa)' : 'Biographie (Hausa)'}
                    </label>
                    <textarea
                      value={formData.bioHa || ''}
                      onChange={(e) => setFormData({...formData, bioHa: e.target.value})}
                      disabled={modalMode === 'view'}
                      rows={3}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Password for new users */}
                {modalMode === 'add' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {currentLanguage === 'hausa' ? 'Kalmar Wucewa' : 'Mot de Passe'}
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full p-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {currentLanguage === 'hausa' ? 'Sake Rubuta Kalmar Wucewa' : 'Confirmer Mot de Passe'}
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-end space-x-4">
            <button
              onClick={() => setShowModal(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              {currentLanguage === 'hausa' ? 'Soke' : 'Annuler'}
            </button>
            {modalMode !== 'view' && (
              <button
                onClick={() => {
                  if (modalMode === 'password') {
                    if (password !== confirmPassword) {
                      alert(currentLanguage === 'hausa' ? 'Kalmomin wucewa ba su daidaita ba' : 'Les mots de passe ne correspondent pas');
                      return;
                    }
                    // Handle password change
                    setShowModal(false);
                  } else {
                    if (modalMode === 'add' && password !== confirmPassword) {
                      alert(currentLanguage === 'hausa' ? 'Kalmomin wucewa ba su daidaita ba' : 'Les mots de passe ne correspondent pas');
                      return;
                    }
                    handleSaveUser(formData);
                  }
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {modalMode === 'password' 
                  ? (currentLanguage === 'hausa' ? 'Canza' : 'Changer')
                  : (currentLanguage === 'hausa' ? 'Adana' : 'Enregistrer')
                }
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              👥 {currentLanguage === 'hausa' ? 'Sarrafa Masu Amfani' : 'Gestion des Utilisateurs'}
            </h2>
            <p className="text-gray-600 mt-1">
              {currentLanguage === 'hausa' 
                ? 'Sarrafa masu amfani da matsayinsu a duk lardunan Niger'
                : 'Gérer les utilisateurs et leurs rôles dans toutes les régions du Niger'
              }
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handleAddUser}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <UserPlus size={20} />
              <span>{currentLanguage === 'hausa' ? 'Ƙara Mai Amfani' : 'Ajouter Utilisateur'}</span>
            </button>
            <button className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
              <Download size={20} />
              <span>{currentLanguage === 'hausa' ? 'Export' : 'Exporter'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="p-6 bg-gray-50 border-b border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={currentLanguage === 'hausa' ? 'Nema...' : 'Rechercher...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">{currentLanguage === 'hausa' ? 'Duk Larduna' : 'Toutes Régions'}</option>
            {Object.keys(NIGER_REGIONS).map(region => (
              <option key={region} value={region}>{region}</option>
            ))}
          </select>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as keyof typeof USER_ROLES)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">{currentLanguage === 'hausa' ? 'Duk Matsayi' : 'Tous Rôles'}</option>
            {Object.entries(USER_ROLES).map(([key, role]) => (
              <option key={key} value={key}>
                {currentLanguage === 'hausa' ? role.nameHa : role.nameFr}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">{currentLanguage === 'hausa' ? 'Duk Hali' : 'Tous Statuts'}</option>
            <option value="active">{currentLanguage === 'hausa' ? 'Masu Aiki' : 'Actifs'}</option>
            <option value="inactive">{currentLanguage === 'hausa' ? 'Marasa Aiki' : 'Inactifs'}</option>
          </select>
        </div>
      </div>

      {/* Statistics */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 font-medium">
                {currentLanguage === 'hausa' ? 'Jimillar Masu Amfani' : 'Total Utilisateurs'}
              </p>
              <p className="text-2xl font-bold text-blue-900">{users.length}</p>
            </div>
            <div className="bg-blue-100 p-2 rounded-lg">
              <User className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium">
                {currentLanguage === 'hausa' ? 'Masu Aiki' : 'Actifs'}
              </p>
              <p className="text-2xl font-bold text-green-900">
                {users.filter(u => u.isActive).length}
              </p>
            </div>
            <div className="bg-green-100 p-2 rounded-lg">
              <Shield className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600 font-medium">
                {currentLanguage === 'hausa' ? 'Likitoci' : 'Médecins'}
              </p>
              <p className="text-2xl font-bold text-purple-900">
                {users.filter(u => u.role === 'doctor').length}
              </p>
            </div>
            <div className="bg-purple-100 p-2 rounded-lg">
              <User className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 font-medium">
                {currentLanguage === 'hausa' ? 'Administrators' : 'Administrateurs'}
              </p>
              <p className="text-2xl font-bold text-yellow-900">
                {users.filter(u => u.role === 'admin' || u.role === 'super_admin').length}
              </p>
            </div>
            <div className="bg-yellow-100 p-2 rounded-lg">
              <Shield className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Mai Amfani' : 'Utilisateur'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Matsayi' : 'Rôle'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Wurin' : 'Localisation'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Hanyar Sadarwa' : 'Contact'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Hali' : 'Statut'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Ayyuka' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-gray-300 rounded-full w-10 h-10 flex items-center justify-center">
                      <User size={20} className="text-gray-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {currentLanguage === 'hausa' 
                          ? `${user.firstNameHa} ${user.lastNameHa}`
                          : `${user.firstName} ${user.lastName}`
                        }
                      </div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${USER_ROLES[user.role].color}-100 text-${USER_ROLES[user.role].color}-800`}>
                    {currentLanguage === 'hausa' 
                      ? USER_ROLES[user.role].nameHa 
                      : USER_ROLES[user.role].nameFr
                    }
                  </span>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm">
                    <div className="font-medium">{user.region}</div>
                    <div className="text-gray-500">{user.department}</div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm">
                    <div className="font-medium">{user.phone}</div>
                    <div className="text-gray-500 flex items-center space-x-1">
                      {user.isEmailVerified && <Mail size={12} className="text-green-500" />}
                      {user.isPhoneVerified && <Phone size={12} className="text-green-500" />}
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {user.isActive 
                      ? (currentLanguage === 'hausa' ? 'Yana Aiki' : 'Actif')
                      : (currentLanguage === 'hausa' ? 'Baya Aiki' : 'Inactif')
                    }
                  </span>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleViewUser(user)}
                      className="text-blue-600 hover:text-blue-900 transition-colors"
                      title={currentLanguage === 'hausa' ? 'Duba' : 'Voir'}
                    >
                      <Search size={16} />
                    </button>
                    <button
                      onClick={() => handleEditUser(user)}
                      className="text-yellow-600 hover:text-yellow-900 transition-colors"
                      title={currentLanguage === 'hausa' ? 'Gyara' : 'Modifier'}
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleChangePassword(user)}
                      className="text-purple-600 hover:text-purple-900 transition-colors"
                      title={currentLanguage === 'hausa' ? 'Canza Kalmar Wucewa' : 'Changer Mot de Passe'}
                    >
                      <Lock size={16} />
                    </button>
                    {user.id !== currentUserId && (
                      <button
                        onClick={() => handleDeleteUser(user)}
                        className="text-red-600 hover:text-red-900 transition-colors"
                        title={currentLanguage === 'hausa' ? 'Share' : 'Supprimer'}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4">
            {currentLanguage === 'hausa' 
              ? 'Babu mai amfani da ya dace da binciken ku'
              : 'Aucun utilisateur ne correspond à votre recherche'
            }
          </div>
        </div>
      )}

      {showModal && <UserModal />}
    </div>
  );
};

export default UserManagementAdmin;