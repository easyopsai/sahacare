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

export interface Prescription {
  id: string;
  prescriptionNumber: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  appointmentId?: string;
  diagnosis: string;
  status: 'active' | 'completed' | 'cancelled' | 'expired';
  validUntil: string;
  pharmacyId?: string;
  totalCost: number;
  insuranceCovered: number;
  patientOwes: number;
  notes?: string;
  medications: PrescriptionMedication[];
  createdAt: string;
  updatedAt: string;
}

export interface PrescriptionMedication {
  id: string;
  medicationId: string;
  medicationName: string;
  genericName?: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantityPrescribed: number;
  quantityDispensed: number;
  instructions?: string;
  unitPrice: number;
  totalPrice: number;
}

export interface Medication {
  id: string;
  name: string;
  genericName?: string;
  category: string;
  description?: string;
  unitType: string;
  manufacturer?: string;
  isActive: boolean;
  currentStock?: number;
  unitPrice?: number;
  expiryDate?: string;
}

export interface PharmacyInventory {
  id: string;
  medicationId: string;
  medicationName: string;
  clinicId: string;
  batchNumber: string;
  supplier?: string;
  currentStock: number;
  minimumThreshold: number;
  unitCost: number;
  unitPrice: number;
  expiryDate?: string;
  lastRestocked?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePrescriptionRequest {
  patientId: string;
  doctorId: string;
  appointmentId?: string;
  diagnosis: string;
  validUntil: string;
  pharmacyId?: string;
  notes?: string;
  medications: Array<{
    medicationId: string;
    dosage: string;
    frequency: string;
    duration: string;
    quantityPrescribed: number;
    instructions?: string;
  }>;
}

export interface UpdateInventoryRequest {
  medicationId: string;
  clinicId: string;
  batchNumber: string;
  supplier?: string;
  quantityAdded: number;
  unitCost: number;
  unitPrice: number;
  expiryDate?: string;
}

class PrescriptionsAPI {
  async createPrescription(data: CreatePrescriptionRequest): Promise<Prescription> {
    await db.connect();
    
    return await db.transaction(async (client) => {
      const prescriptionNumber = await this.generatePrescriptionNumber();
      
      // Calculate costs
      let totalCost = 0;
      const medicationCosts = new Map<string, number>();
      
      for (const med of data.medications) {
        const inventoryQuery = `
          SELECT unit_price 
          FROM pharmacy_inventory 
          WHERE medication_id = $1 
            AND current_stock >= $2 
            AND (expiry_date IS NULL OR expiry_date > CURRENT_DATE)
          ORDER BY expiry_date ASC 
          LIMIT 1
        `;
        const inventoryResult = await client.query(inventoryQuery, [med.medicationId, med.quantityPrescribed]);
        
        if (inventoryResult.rows.length === 0) {
          throw new Error(`Insufficient stock or expired medication: ${med.medicationId}`);
        }
        
        const unitPrice = parseFloat(inventoryResult.rows[0].unit_price);
        const medTotal = unitPrice * med.quantityPrescribed;
        medicationCosts.set(med.medicationId, medTotal);
        totalCost += medTotal;
      }

      // Create prescription
      const prescriptionQuery = `
        INSERT INTO prescriptions (
          prescription_number, patient_id, doctor_id, appointment_id,
          diagnosis, valid_until, pharmacy_id, total_cost, notes, created_by
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
        ) RETURNING *
      `;
      
      const prescriptionValues = [
        prescriptionNumber,
        data.patientId,
        data.doctorId,
        data.appointmentId,
        data.diagnosis,
        data.validUntil,
        data.pharmacyId,
        totalCost,
        data.notes,
        null // TODO: Get from auth context
      ];
      
      const prescriptionResult = await client.query(prescriptionQuery, prescriptionValues);
      const prescriptionId = prescriptionResult.rows[0].id;

      // Create prescription medications
      for (const med of data.medications) {
        const unitPrice = medicationCosts.get(med.medicationId)! / med.quantityPrescribed;
        
        const medQuery = `
          INSERT INTO prescription_medications (
            prescription_id, medication_id, dosage, frequency, duration,
            quantity_prescribed, instructions
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        `;
        
        await client.query(medQuery, [
          prescriptionId,
          med.medicationId,
          med.dosage,
          med.frequency,
          med.duration,
          med.quantityPrescribed,
          med.instructions
        ]);
      }

      return await this.getPrescriptionWithDetails(prescriptionId);
    });
  }

  async getPrescription(id: string): Promise<Prescription | null> {
    return await this.getPrescriptionWithDetails(id);
  }

  async dispenseMedication(prescriptionId: string, medicationId: string, quantityDispensed: number): Promise<void> {
    await db.connect();
    
    await db.transaction(async (client) => {
      // Update prescription medication
      const updateQuery = `
        UPDATE prescription_medications 
        SET quantity_dispensed = quantity_dispensed + $3
        WHERE prescription_id = $1 AND medication_id = $2
      `;
      await client.query(updateQuery, [prescriptionId, medicationId, quantityDispensed]);

      // Update inventory
      const inventoryQuery = `
        UPDATE pharmacy_inventory 
        SET current_stock = current_stock - $2
        WHERE medication_id = $1 AND current_stock >= $2
      `;
      const result = await client.query(inventoryQuery, [medicationId, quantityDispensed]);
      
      if (result.rowCount === 0) {
        throw new Error('Insufficient stock to dispense medication');
      }

      // Check if prescription is fully dispensed
      const checkQuery = `
        SELECT 
          COUNT(*) as total_meds,
          COUNT(CASE WHEN quantity_dispensed >= quantity_prescribed THEN 1 END) as dispensed_meds
        FROM prescription_medications
        WHERE prescription_id = $1
      `;
      const checkResult = await client.query(checkQuery, [prescriptionId]);
      const { total_meds, dispensed_meds } = checkResult.rows[0];

      if (total_meds === dispensed_meds) {
        await client.query(
          'UPDATE prescriptions SET status = $2 WHERE id = $1',
          [prescriptionId, 'completed']
        );
      }
    });
  }

  async searchPrescriptions(params: {
    patientId?: string;
    doctorId?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ prescriptions: Prescription[]; total: number }> {
    await db.connect();
    
    let baseQuery = `
      FROM prescriptions p
      JOIN patients pat ON p.patient_id = pat.id
      JOIN doctors doc ON p.doctor_id = doc.id
      JOIN users u ON doc.user_id = u.id
      WHERE 1=1
    `;

    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (params.patientId) {
      conditions.push(`p.patient_id = $${paramCount}`);
      values.push(params.patientId);
      paramCount++;
    }

    if (params.doctorId) {
      conditions.push(`p.doctor_id = $${paramCount}`);
      values.push(params.doctorId);
      paramCount++;
    }

    if (params.status) {
      conditions.push(`p.status = $${paramCount}`);
      values.push(params.status);
      paramCount++;
    }

    if (params.dateFrom) {
      conditions.push(`p.created_at >= $${paramCount}`);
      values.push(params.dateFrom);
      paramCount++;
    }

    if (params.dateTo) {
      conditions.push(`p.created_at <= $${paramCount}`);
      values.push(params.dateTo);
      paramCount++;
    }

    if (conditions.length > 0) {
      baseQuery += ` AND ${conditions.join(' AND ')}`;
    }

    // Count total
    const countQuery = `SELECT COUNT(*) as total ${baseQuery}`;
    const countResult = await db.query(countQuery, values);
    const total = parseInt(countResult.rows[0].total);

    // Get prescriptions
    const selectQuery = `
      SELECT 
        p.*,
        pat.first_name || ' ' || pat.last_name as patient_name,
        u.first_name || ' ' || u.last_name as doctor_name
      ${baseQuery}
      ORDER BY p.created_at DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    
    const limit = params.limit || 20;
    const offset = params.offset || 0;
    values.push(limit, offset);

    const prescriptionsResult = await db.query(selectQuery, values);
    
    // Get prescriptions with medications
    const prescriptions: Prescription[] = [];
    for (const row of prescriptionsResult.rows) {
      const prescription = await this.getPrescriptionWithDetails(row.id);
      if (prescription) {
        prescriptions.push(prescription);
      }
    }

    return { prescriptions, total };
  }

  async getMedications(search?: string, category?: string): Promise<Medication[]> {
    await db.connect();
    
    let query = `
      SELECT m.*, pi.current_stock, pi.unit_price, pi.expiry_date
      FROM medications m
      LEFT JOIN pharmacy_inventory pi ON m.id = pi.medication_id
      WHERE m.is_active = true
    `;
    
    const values: any[] = [];
    let paramCount = 1;

    if (search) {
      query += ` AND (LOWER(m.name) LIKE LOWER($${paramCount}) OR LOWER(m.generic_name) LIKE LOWER($${paramCount}))`;
      values.push(`%${search}%`);
      paramCount++;
    }

    if (category) {
      query += ` AND m.category = $${paramCount}`;
      values.push(category);
      paramCount++;
    }

    query += ` ORDER BY m.name`;

    const result = await db.query(query, values);
    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      genericName: row.generic_name,
      category: row.category,
      description: row.description,
      unitType: row.unit_type,
      manufacturer: row.manufacturer,
      isActive: row.is_active,
      currentStock: row.current_stock,
      unitPrice: parseFloat(row.unit_price || 0),
      expiryDate: row.expiry_date
    }));
  }

  async getPharmacyInventory(clinicId: string, lowStock?: boolean): Promise<PharmacyInventory[]> {
    await db.connect();
    
    let query = `
      SELECT 
        pi.*,
        m.name as medication_name
      FROM pharmacy_inventory pi
      JOIN medications m ON pi.medication_id = m.id
      WHERE pi.clinic_id = $1
    `;
    
    const values = [clinicId];

    if (lowStock) {
      query += ` AND pi.current_stock <= pi.minimum_threshold`;
    }

    query += ` ORDER BY m.name, pi.expiry_date`;

    const result = await db.query(query, values);
    return result.rows.map(row => ({
      id: row.id,
      medicationId: row.medication_id,
      medicationName: row.medication_name,
      clinicId: row.clinic_id,
      batchNumber: row.batch_number,
      supplier: row.supplier,
      currentStock: row.current_stock,
      minimumThreshold: row.minimum_threshold,
      unitCost: parseFloat(row.unit_cost),
      unitPrice: parseFloat(row.unit_price),
      expiryDate: row.expiry_date,
      lastRestocked: row.last_restocked,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
  }

  async updateInventory(data: UpdateInventoryRequest): Promise<PharmacyInventory> {
    await db.connect();
    
    // Check if inventory record exists for this batch
    const existingQuery = `
      SELECT * FROM pharmacy_inventory 
      WHERE medication_id = $1 AND clinic_id = $2 AND batch_number = $3
    `;
    const existingResult = await db.query(existingQuery, [
      data.medicationId, 
      data.clinicId, 
      data.batchNumber
    ]);

    if (existingResult.rows.length > 0) {
      // Update existing inventory
      const updateQuery = `
        UPDATE pharmacy_inventory 
        SET 
          current_stock = current_stock + $4,
          unit_cost = $5,
          unit_price = $6,
          expiry_date = $7,
          supplier = $8,
          last_restocked = NOW(),
          updated_at = NOW()
        WHERE medication_id = $1 AND clinic_id = $2 AND batch_number = $3
        RETURNING *
      `;
      
      const result = await db.query(updateQuery, [
        data.medicationId,
        data.clinicId,
        data.batchNumber,
        data.quantityAdded,
        data.unitCost,
        data.unitPrice,
        data.expiryDate,
        data.supplier
      ]);
      
      return this.mapDbInventoryToInventory(result.rows[0]);
    } else {
      // Create new inventory record
      const insertQuery = `
        INSERT INTO pharmacy_inventory (
          medication_id, clinic_id, batch_number, supplier,
          current_stock, unit_cost, unit_price, expiry_date, last_restocked
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
        RETURNING *
      `;
      
      const result = await db.query(insertQuery, [
        data.medicationId,
        data.clinicId,
        data.batchNumber,
        data.supplier,
        data.quantityAdded,
        data.unitCost,
        data.unitPrice,
        data.expiryDate
      ]);
      
      return this.mapDbInventoryToInventory(result.rows[0]);
    }
  }

  async getPharmacyStats(clinicId: string): Promise<{
    totalMedications: number;
    lowStockItems: number;
    expiredItems: number;
    totalValue: number;
    recentTransactions: number;
  }> {
    await db.connect();
    
    const statsQuery = `
      SELECT 
        COUNT(*) as total_medications,
        COUNT(CASE WHEN current_stock <= minimum_threshold THEN 1 END) as low_stock_items,
        COUNT(CASE WHEN expiry_date < CURRENT_DATE THEN 1 END) as expired_items,
        COALESCE(SUM(current_stock * unit_cost), 0) as total_value
      FROM pharmacy_inventory 
      WHERE clinic_id = $1
    `;
    
    const statsResult = await db.query(statsQuery, [clinicId]);
    const stats = statsResult.rows[0];

    // Recent transactions (last 30 days)
    const recentQuery = `
      SELECT COUNT(*) as recent_transactions
      FROM pharmacy_inventory
      WHERE clinic_id = $1 
        AND last_restocked >= CURRENT_DATE - INTERVAL '30 days'
    `;
    const recentResult = await db.query(recentQuery, [clinicId]);

    return {
      totalMedications: parseInt(stats.total_medications),
      lowStockItems: parseInt(stats.low_stock_items),
      expiredItems: parseInt(stats.expired_items),
      totalValue: parseFloat(stats.total_value),
      recentTransactions: parseInt(recentResult.rows[0].recent_transactions)
    };
  }

  private async getPrescriptionWithDetails(id: string): Promise<Prescription | null> {
    const prescriptionQuery = `
      SELECT 
        p.*,
        pat.first_name || ' ' || pat.last_name as patient_name,
        u.first_name || ' ' || u.last_name as doctor_name
      FROM prescriptions p
      JOIN patients pat ON p.patient_id = pat.id
      JOIN doctors doc ON p.doctor_id = doc.id
      JOIN users u ON doc.user_id = u.id
      WHERE p.id = $1
    `;

    const prescriptionResult = await db.query(prescriptionQuery, [id]);
    if (prescriptionResult.rows.length === 0) {
      return null;
    }

    const prescriptionRow = prescriptionResult.rows[0];

    // Get medications
    const medicationsQuery = `
      SELECT 
        pm.*,
        m.name as medication_name,
        m.generic_name,
        pi.unit_price
      FROM prescription_medications pm
      JOIN medications m ON pm.medication_id = m.id
      LEFT JOIN pharmacy_inventory pi ON pm.medication_id = pi.medication_id
      WHERE pm.prescription_id = $1
      ORDER BY m.name
    `;

    const medicationsResult = await db.query(medicationsQuery, [id]);
    const medications: PrescriptionMedication[] = medicationsResult.rows.map(row => ({
      id: row.id,
      medicationId: row.medication_id,
      medicationName: row.medication_name,
      genericName: row.generic_name,
      dosage: row.dosage,
      frequency: row.frequency,
      duration: row.duration,
      quantityPrescribed: row.quantity_prescribed,
      quantityDispensed: row.quantity_dispensed,
      instructions: row.instructions,
      unitPrice: parseFloat(row.unit_price || 0),
      totalPrice: parseFloat(row.unit_price || 0) * row.quantity_prescribed
    }));

    return {
      id: prescriptionRow.id,
      prescriptionNumber: prescriptionRow.prescription_number,
      patientId: prescriptionRow.patient_id,
      patientName: prescriptionRow.patient_name,
      doctorId: prescriptionRow.doctor_id,
      doctorName: prescriptionRow.doctor_name,
      appointmentId: prescriptionRow.appointment_id,
      diagnosis: prescriptionRow.diagnosis,
      status: prescriptionRow.status,
      validUntil: prescriptionRow.valid_until,
      pharmacyId: prescriptionRow.pharmacy_id,
      totalCost: parseFloat(prescriptionRow.total_cost),
      insuranceCovered: parseFloat(prescriptionRow.insurance_covered || 0),
      patientOwes: parseFloat(prescriptionRow.patient_owes || 0),
      notes: prescriptionRow.notes,
      medications,
      createdAt: prescriptionRow.created_at,
      updatedAt: prescriptionRow.updated_at
    };
  }

  private async generatePrescriptionNumber(): Promise<string> {
    const prefix = 'RX';
    const year = new Date().getFullYear().toString().slice(-2);
    
    const query = `
      SELECT COUNT(*) + 1 as next_number
      FROM prescriptions 
      WHERE prescription_number LIKE '${prefix}${year}%'
    `;
    
    const result = await db.query(query);
    const nextNumber = parseInt(result.rows[0].next_number);
    
    return `${prefix}${year}${nextNumber.toString().padStart(6, '0')}`;
  }

  private mapDbInventoryToInventory(row: any): PharmacyInventory {
    return {
      id: row.id,
      medicationId: row.medication_id,
      medicationName: row.medication_name || '',
      clinicId: row.clinic_id,
      batchNumber: row.batch_number,
      supplier: row.supplier,
      currentStock: row.current_stock,
      minimumThreshold: row.minimum_threshold,
      unitCost: parseFloat(row.unit_cost),
      unitPrice: parseFloat(row.unit_price),
      expiryDate: row.expiry_date,
      lastRestocked: row.last_restocked,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}

export const prescriptionsAPI = new PrescriptionsAPI();