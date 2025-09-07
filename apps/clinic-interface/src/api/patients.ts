// Database connection will be implemented later
const db = {
  connect: async () => console.log('DB connect simulated'),
  query: async (query: string, params?: any[]) => {
    console.log('DB query simulated:', query, params);
    return { rows: [] };
  },
  transaction: async (callback: any) => {
    console.log('DB transaction simulated');
    return await callback({ query: db.query });
  }
};

export interface Patient {
  id: string;
  patientNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'M' | 'F';
  phone: string;
  emergencyContact: string;
  regionId: string;
  departmentId: string;
  address: string;
  profession: string;
  insuranceNumber: string;
  insuranceProvider: string;
  preferredLanguage: 'french' | 'hausa';
  medicalHistory: string;
  allergies: string;
  isActive: boolean;
  clinicId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePatientRequest {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'M' | 'F';
  phone: string;
  emergencyContact?: string;
  regionId: string;
  departmentId: string;
  address?: string;
  profession?: string;
  insuranceNumber?: string;
  insuranceProvider?: string;
  preferredLanguage?: 'french' | 'hausa';
  medicalHistory?: string;
  allergies?: string;
  clinicId: string;
}

export interface UpdatePatientRequest extends Partial<CreatePatientRequest> {
  id: string;
}

export interface PatientSearchParams {
  search?: string;
  regionId?: string;
  departmentId?: string;
  preferredLanguage?: string;
  isActive?: boolean;
  clinicId?: string;
  limit?: number;
  offset?: number;
}

class PatientsAPI {
  async createPatient(data: CreatePatientRequest): Promise<Patient> {
    await db.connect();
    
    const patientNumber = await this.generatePatientNumber();
    
    const query = `
      INSERT INTO patients (
        patient_number, first_name, last_name, date_of_birth, gender,
        phone, emergency_contact, region_id, department_id, address,
        profession, insurance_number, insurance_provider, preferred_language,
        medical_history, allergies, clinic_id, created_by
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18
      ) RETURNING *
    `;

    const values = [
      patientNumber,
      data.firstName,
      data.lastName,
      data.dateOfBirth,
      data.gender,
      data.phone,
      data.emergencyContact,
      data.regionId,
      data.departmentId,
      data.address,
      data.profession,
      data.insuranceNumber,
      data.insuranceProvider,
      data.preferredLanguage || 'french',
      data.medicalHistory,
      data.allergies,
      data.clinicId,
      null // TODO: Get from auth context
    ];

    const result = await db.query(query, values);
    return this.mapDbPatientToPatient(result.rows[0]);
  }

  async getPatient(id: string): Promise<Patient | null> {
    await db.connect();
    
    const query = `
      SELECT p.*, r.name_french as region_name, d.name_french as department_name
      FROM patients p
      LEFT JOIN regions r ON p.region_id = r.id
      LEFT JOIN departments d ON p.department_id = d.id
      WHERE p.id = $1 AND p.is_active = true
    `;

    const result = await db.query(query, [id]);
    return result.rows.length > 0 ? this.mapDbPatientToPatient(result.rows[0]) : null;
  }

  async updatePatient(data: UpdatePatientRequest): Promise<Patient> {
    await db.connect();
    
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (key !== 'id' && value !== undefined) {
        const dbKey = this.camelToSnake(key);
        updates.push(`${dbKey} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (updates.length === 0) {
      throw new Error('No fields to update');
    }

    updates.push(`updated_at = NOW()`);
    values.push(data.id);

    const query = `
      UPDATE patients 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await db.query(query, values);
    if (result.rows.length === 0) {
      throw new Error('Patient not found');
    }

    return this.mapDbPatientToPatient(result.rows[0]);
  }

  async deletePatient(id: string): Promise<void> {
    await db.connect();
    
    const query = `
      UPDATE patients 
      SET is_active = false, updated_at = NOW()
      WHERE id = $1
    `;

    await db.query(query, [id]);
  }

  async searchPatients(params: PatientSearchParams): Promise<{ patients: Patient[]; total: number }> {
    await db.connect();
    
    let baseQuery = `
      FROM patients p
      LEFT JOIN regions r ON p.region_id = r.id
      LEFT JOIN departments d ON p.department_id = d.id
      WHERE p.is_active = true
    `;

    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (params.search) {
      conditions.push(`(
        LOWER(p.first_name) LIKE LOWER($${paramCount}) OR 
        LOWER(p.last_name) LIKE LOWER($${paramCount}) OR 
        p.patient_number LIKE $${paramCount} OR
        p.phone LIKE $${paramCount}
      )`);
      values.push(`%${params.search}%`);
      paramCount++;
    }

    if (params.regionId) {
      conditions.push(`p.region_id = $${paramCount}`);
      values.push(params.regionId);
      paramCount++;
    }

    if (params.departmentId) {
      conditions.push(`p.department_id = $${paramCount}`);
      values.push(params.departmentId);
      paramCount++;
    }

    if (params.preferredLanguage) {
      conditions.push(`p.preferred_language = $${paramCount}`);
      values.push(params.preferredLanguage);
      paramCount++;
    }

    if (params.clinicId) {
      conditions.push(`p.clinic_id = $${paramCount}`);
      values.push(params.clinicId);
      paramCount++;
    }

    if (conditions.length > 0) {
      baseQuery += ` AND ${conditions.join(' AND ')}`;
    }

    // Count total
    const countQuery = `SELECT COUNT(*) as total ${baseQuery}`;
    const countResult = await db.query(countQuery, values);
    const total = parseInt(countResult.rows[0].total);

    // Get patients
    const selectQuery = `
      SELECT p.*, r.name_french as region_name, d.name_french as department_name
      ${baseQuery}
      ORDER BY p.created_at DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    
    const limit = params.limit || 20;
    const offset = params.offset || 0;
    values.push(limit, offset);

    const patientsResult = await db.query(selectQuery, values);
    const patients = patientsResult.rows.map(row => this.mapDbPatientToPatient(row));

    return { patients, total };
  }

  async getPatientStats(clinicId?: string): Promise<{
    total: number;
    newThisMonth: number;
    byGender: { male: number; female: number };
    byLanguage: { french: number; hausa: number };
    byRegion: Array<{ regionName: string; count: number }>;
  }> {
    await db.connect();
    
    const clinicCondition = clinicId ? 'AND clinic_id = $1' : '';
    const clinicValue = clinicId ? [clinicId] : [];

    // Total patients
    const totalQuery = `
      SELECT COUNT(*) as total 
      FROM patients 
      WHERE is_active = true ${clinicCondition}
    `;
    const totalResult = await db.query(totalQuery, clinicValue);
    const total = parseInt(totalResult.rows[0].total);

    // New this month
    const newThisMonthQuery = `
      SELECT COUNT(*) as count 
      FROM patients 
      WHERE is_active = true 
        AND created_at >= date_trunc('month', CURRENT_DATE)
        ${clinicCondition}
    `;
    const newThisMonthResult = await db.query(newThisMonthQuery, clinicValue);
    const newThisMonth = parseInt(newThisMonthResult.rows[0].count);

    // By gender
    const genderQuery = `
      SELECT gender, COUNT(*) as count 
      FROM patients 
      WHERE is_active = true ${clinicCondition}
      GROUP BY gender
    `;
    const genderResult = await db.query(genderQuery, clinicValue);
    const byGender = { male: 0, female: 0 };
    genderResult.rows.forEach(row => {
      if (row.gender === 'M') byGender.male = parseInt(row.count);
      if (row.gender === 'F') byGender.female = parseInt(row.count);
    });

    // By language
    const languageQuery = `
      SELECT preferred_language, COUNT(*) as count 
      FROM patients 
      WHERE is_active = true ${clinicCondition}
      GROUP BY preferred_language
    `;
    const languageResult = await db.query(languageQuery, clinicValue);
    const byLanguage = { french: 0, hausa: 0 };
    languageResult.rows.forEach(row => {
      if (row.preferred_language === 'french') byLanguage.french = parseInt(row.count);
      if (row.preferred_language === 'hausa') byLanguage.hausa = parseInt(row.count);
    });

    // By region
    const regionQuery = `
      SELECT r.name_french as region_name, COUNT(p.id) as count 
      FROM patients p
      JOIN regions r ON p.region_id = r.id
      WHERE p.is_active = true ${clinicCondition}
      GROUP BY r.name_french
      ORDER BY count DESC
    `;
    const regionResult = await db.query(regionQuery, clinicValue);
    const byRegion = regionResult.rows.map(row => ({
      regionName: row.region_name,
      count: parseInt(row.count)
    }));

    return {
      total,
      newThisMonth,
      byGender,
      byLanguage,
      byRegion
    };
  }

  private async generatePatientNumber(): Promise<string> {
    const prefix = 'PAT';
    const year = new Date().getFullYear().toString().slice(-2);
    
    // Get next sequence number
    const query = `
      SELECT COUNT(*) + 1 as next_number
      FROM patients 
      WHERE patient_number LIKE '${prefix}${year}%'
    `;
    
    const result = await db.query(query);
    const nextNumber = parseInt(result.rows[0].next_number);
    
    return `${prefix}${year}${nextNumber.toString().padStart(6, '0')}`;
  }

  private mapDbPatientToPatient(row: any): Patient {
    return {
      id: row.id,
      patientNumber: row.patient_number,
      firstName: row.first_name,
      lastName: row.last_name,
      dateOfBirth: row.date_of_birth,
      gender: row.gender,
      phone: row.phone,
      emergencyContact: row.emergency_contact,
      regionId: row.region_id,
      departmentId: row.department_id,
      address: row.address,
      profession: row.profession,
      insuranceNumber: row.insurance_number,
      insuranceProvider: row.insurance_provider,
      preferredLanguage: row.preferred_language,
      medicalHistory: row.medical_history,
      allergies: row.allergies,
      isActive: row.is_active,
      clinicId: row.clinic_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }
}

export const patientsAPI = new PatientsAPI();