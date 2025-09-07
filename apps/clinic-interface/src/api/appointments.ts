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

export interface Appointment {
  id: string;
  appointmentNumber: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  serviceId: string;
  serviceName: string;
  clinicId: string;
  appointmentDate: string;
  durationMinutes: number;
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  notes: string;
  totalCost: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid' | 'refunded';
  createdAt: string;
  updatedAt: string;
}

export interface CreateAppointmentRequest {
  patientId: string;
  doctorId: string;
  serviceId: string;
  clinicId: string;
  appointmentDate: string;
  durationMinutes?: number;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  notes?: string;
}

export interface UpdateAppointmentRequest extends Partial<CreateAppointmentRequest> {
  id: string;
  status?: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
  paymentStatus?: 'unpaid' | 'partial' | 'paid' | 'refunded';
  totalCost?: number;
}

export interface AppointmentSearchParams {
  patientId?: string;
  doctorId?: string;
  clinicId?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  priority?: string;
  limit?: number;
  offset?: number;
}

export interface TimeSlot {
  datetime: string;
  available: boolean;
  doctorId?: string;
  doctorName?: string;
}

class AppointmentsAPI {
  async createAppointment(data: CreateAppointmentRequest): Promise<Appointment> {
    await db.connect();
    
    const appointmentNumber = await this.generateAppointmentNumber();
    
    // Check slot availability
    const isAvailable = await this.checkSlotAvailability(
      data.doctorId, 
      data.appointmentDate, 
      data.durationMinutes || 30
    );
    
    if (!isAvailable) {
      throw new Error('Selected time slot is not available');
    }

    // Get service details for pricing
    const serviceQuery = 'SELECT base_price, duration_minutes FROM services WHERE id = $1';
    const serviceResult = await db.query(serviceQuery, [data.serviceId]);
    const service = serviceResult.rows[0];

    // Get doctor consultation fee
    const doctorQuery = 'SELECT consultation_fee FROM doctors WHERE id = $1';
    const doctorResult = await db.query(doctorQuery, [data.doctorId]);
    const doctor = doctorResult.rows[0];

    const totalCost = (service?.base_price || 0) + (doctor?.consultation_fee || 0);
    const duration = data.durationMinutes || service?.duration_minutes || 30;

    const query = `
      INSERT INTO appointments (
        appointment_number, patient_id, doctor_id, service_id, clinic_id,
        appointment_date, duration_minutes, priority, notes, total_cost, created_by
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11
      ) RETURNING *
    `;

    const values = [
      appointmentNumber,
      data.patientId,
      data.doctorId,
      data.serviceId,
      data.clinicId,
      data.appointmentDate,
      duration,
      data.priority || 'normal',
      data.notes,
      totalCost,
      null // TODO: Get from auth context
    ];

    const result = await db.query(query, values);
    const appointment = await this.getAppointmentWithDetails(result.rows[0].id);
    return appointment!;
  }

  async getAppointment(id: string): Promise<Appointment | null> {
    return this.getAppointmentWithDetails(id);
  }

  async updateAppointment(data: UpdateAppointmentRequest): Promise<Appointment> {
    await db.connect();
    
    // Check if changing datetime and validate availability
    if (data.appointmentDate || data.doctorId) {
      const currentQuery = `
        SELECT appointment_date, doctor_id, duration_minutes 
        FROM appointments 
        WHERE id = $1
      `;
      const currentResult = await db.query(currentQuery, [data.id]);
      const current = currentResult.rows[0];

      const newDate = data.appointmentDate || current.appointment_date;
      const newDoctorId = data.doctorId || current.doctor_id;
      const duration = data.durationMinutes || current.duration_minutes;

      if (data.appointmentDate || data.doctorId) {
        const isAvailable = await this.checkSlotAvailability(
          newDoctorId, 
          newDate, 
          duration,
          data.id // Exclude current appointment
        );
        
        if (!isAvailable) {
          throw new Error('Selected time slot is not available');
        }
      }
    }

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
      UPDATE appointments 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
    `;

    await db.query(query, values);
    const appointment = await this.getAppointmentWithDetails(data.id);
    return appointment!;
  }

  async cancelAppointment(id: string, reason?: string): Promise<void> {
    await db.connect();
    
    const query = `
      UPDATE appointments 
      SET status = 'cancelled', 
          notes = COALESCE(notes || '. ', '') || $2,
          updated_at = NOW()
      WHERE id = $1
    `;

    await db.query(query, [id, `Cancelled: ${reason || 'No reason provided'}`]);
  }

  async searchAppointments(params: AppointmentSearchParams): Promise<{ appointments: Appointment[]; total: number }> {
    await db.connect();
    
    let baseQuery = `
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors doc ON a.doctor_id = doc.id
      JOIN users u ON doc.user_id = u.id
      JOIN services s ON a.service_id = s.id
      WHERE 1=1
    `;

    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (params.patientId) {
      conditions.push(`a.patient_id = $${paramCount}`);
      values.push(params.patientId);
      paramCount++;
    }

    if (params.doctorId) {
      conditions.push(`a.doctor_id = $${paramCount}`);
      values.push(params.doctorId);
      paramCount++;
    }

    if (params.clinicId) {
      conditions.push(`a.clinic_id = $${paramCount}`);
      values.push(params.clinicId);
      paramCount++;
    }

    if (params.status) {
      conditions.push(`a.status = $${paramCount}`);
      values.push(params.status);
      paramCount++;
    }

    if (params.priority) {
      conditions.push(`a.priority = $${paramCount}`);
      values.push(params.priority);
      paramCount++;
    }

    if (params.dateFrom) {
      conditions.push(`a.appointment_date >= $${paramCount}`);
      values.push(params.dateFrom);
      paramCount++;
    }

    if (params.dateTo) {
      conditions.push(`a.appointment_date <= $${paramCount}`);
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

    // Get appointments
    const selectQuery = `
      SELECT 
        a.*,
        p.first_name || ' ' || p.last_name as patient_name,
        u.first_name || ' ' || u.last_name as doctor_name,
        s.name_french as service_name
      ${baseQuery}
      ORDER BY a.appointment_date ASC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    
    const limit = params.limit || 20;
    const offset = params.offset || 0;
    values.push(limit, offset);

    const appointmentsResult = await db.query(selectQuery, values);
    const appointments = appointmentsResult.rows.map(row => this.mapDbAppointmentToAppointment(row));

    return { appointments, total };
  }

  async getAvailableSlots(doctorId: string, date: string, clinicId: string): Promise<TimeSlot[]> {
    await db.connect();
    
    // Get clinic working hours
    const clinicQuery = `
      SELECT working_hours_start, working_hours_end 
      FROM clinics 
      WHERE id = $1
    `;
    const clinicResult = await db.query(clinicQuery, [clinicId]);
    const clinic = clinicResult.rows[0];

    if (!clinic) {
      throw new Error('Clinic not found');
    }

    // Get doctor's existing appointments for the date
    const appointmentsQuery = `
      SELECT appointment_date, duration_minutes
      FROM appointments
      WHERE doctor_id = $1 
        AND DATE(appointment_date) = DATE($2)
        AND status NOT IN ('cancelled', 'no_show')
      ORDER BY appointment_date
    `;
    const appointmentsResult = await db.query(appointmentsQuery, [doctorId, date]);
    const existingAppointments = appointmentsResult.rows;

    // Generate time slots (30-minute intervals)
    const slots: TimeSlot[] = [];
    const startTime = clinic.working_hours_start;
    const endTime = clinic.working_hours_end;
    
    const dateObj = new Date(date);
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    let currentHour = startHour;
    let currentMinute = startMinute;

    while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
      const slotDateTime = new Date(dateObj);
      slotDateTime.setHours(currentHour, currentMinute, 0, 0);
      
      // Check if slot conflicts with existing appointments
      const isAvailable = !existingAppointments.some(apt => {
        const aptStart = new Date(apt.appointment_date);
        const aptEnd = new Date(aptStart.getTime() + apt.duration_minutes * 60000);
        const slotEnd = new Date(slotDateTime.getTime() + 30 * 60000);
        
        return (slotDateTime >= aptStart && slotDateTime < aptEnd) ||
               (slotEnd > aptStart && slotEnd <= aptEnd);
      });

      slots.push({
        datetime: slotDateTime.toISOString(),
        available: isAvailable,
        doctorId,
        doctorName: '' // Will be filled by caller if needed
      });

      // Move to next 30-minute slot
      currentMinute += 30;
      if (currentMinute >= 60) {
        currentMinute -= 60;
        currentHour++;
      }
    }

    return slots;
  }

  async getAppointmentStats(clinicId?: string, dateFrom?: string, dateTo?: string): Promise<{
    total: number;
    today: number;
    thisWeek: number;
    thisMonth: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
    revenue: number;
    avgDuration: number;
  }> {
    await db.connect();
    
    const clinicCondition = clinicId ? 'AND clinic_id = $1' : '';
    const clinicValue = clinicId ? [clinicId] : [];
    
    let dateCondition = '';
    const dateValues = [...clinicValue];
    if (dateFrom && dateTo) {
      const paramStart = dateValues.length + 1;
      dateCondition = `AND appointment_date BETWEEN $${paramStart} AND $${paramStart + 1}`;
      dateValues.push(dateFrom, dateTo);
    }

    // Total appointments
    const totalQuery = `
      SELECT COUNT(*) as total 
      FROM appointments 
      WHERE 1=1 ${clinicCondition} ${dateCondition}
    `;
    const totalResult = await db.query(totalQuery, dateValues);
    const total = parseInt(totalResult.rows[0].total);

    // Today's appointments
    const todayQuery = `
      SELECT COUNT(*) as count 
      FROM appointments 
      WHERE DATE(appointment_date) = CURRENT_DATE ${clinicCondition}
    `;
    const todayResult = await db.query(todayQuery, clinicValue);
    const today = parseInt(todayResult.rows[0].count);

    // This week's appointments
    const weekQuery = `
      SELECT COUNT(*) as count 
      FROM appointments 
      WHERE appointment_date >= date_trunc('week', CURRENT_DATE) ${clinicCondition}
        AND appointment_date < date_trunc('week', CURRENT_DATE) + interval '1 week'
    `;
    const weekResult = await db.query(weekQuery, clinicValue);
    const thisWeek = parseInt(weekResult.rows[0].count);

    // This month's appointments
    const monthQuery = `
      SELECT COUNT(*) as count 
      FROM appointments 
      WHERE appointment_date >= date_trunc('month', CURRENT_DATE) ${clinicCondition}
    `;
    const monthResult = await db.query(monthQuery, clinicValue);
    const thisMonth = parseInt(monthResult.rows[0].count);

    // By status
    const statusQuery = `
      SELECT status, COUNT(*) as count 
      FROM appointments 
      WHERE 1=1 ${clinicCondition} ${dateCondition}
      GROUP BY status
    `;
    const statusResult = await db.query(statusQuery, dateValues);
    const byStatus: Record<string, number> = {};
    statusResult.rows.forEach(row => {
      byStatus[row.status] = parseInt(row.count);
    });

    // By priority
    const priorityQuery = `
      SELECT priority, COUNT(*) as count 
      FROM appointments 
      WHERE 1=1 ${clinicCondition} ${dateCondition}
      GROUP BY priority
    `;
    const priorityResult = await db.query(priorityQuery, dateValues);
    const byPriority: Record<string, number> = {};
    priorityResult.rows.forEach(row => {
      byPriority[row.priority] = parseInt(row.count);
    });

    // Revenue
    const revenueQuery = `
      SELECT COALESCE(SUM(total_cost), 0) as revenue 
      FROM appointments 
      WHERE payment_status = 'paid' ${clinicCondition} ${dateCondition}
    `;
    const revenueResult = await db.query(revenueQuery, dateValues);
    const revenue = parseFloat(revenueResult.rows[0].revenue);

    // Average duration
    const avgDurationQuery = `
      SELECT COALESCE(AVG(duration_minutes), 0) as avg_duration 
      FROM appointments 
      WHERE 1=1 ${clinicCondition} ${dateCondition}
    `;
    const avgDurationResult = await db.query(avgDurationQuery, dateValues);
    const avgDuration = parseFloat(avgDurationResult.rows[0].avg_duration);

    return {
      total,
      today,
      thisWeek,
      thisMonth,
      byStatus,
      byPriority,
      revenue,
      avgDuration
    };
  }

  private async getAppointmentWithDetails(id: string): Promise<Appointment | null> {
    const query = `
      SELECT 
        a.*,
        p.first_name || ' ' || p.last_name as patient_name,
        u.first_name || ' ' || u.last_name as doctor_name,
        s.name_french as service_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors doc ON a.doctor_id = doc.id
      JOIN users u ON doc.user_id = u.id
      JOIN services s ON a.service_id = s.id
      WHERE a.id = $1
    `;

    const result = await db.query(query, [id]);
    return result.rows.length > 0 ? this.mapDbAppointmentToAppointment(result.rows[0]) : null;
  }

  private async generateAppointmentNumber(): Promise<string> {
    const prefix = 'APT';
    const year = new Date().getFullYear().toString().slice(-2);
    
    const query = `
      SELECT COUNT(*) + 1 as next_number
      FROM appointments 
      WHERE appointment_number LIKE '${prefix}${year}%'
    `;
    
    const result = await db.query(query);
    const nextNumber = parseInt(result.rows[0].next_number);
    
    return `${prefix}${year}${nextNumber.toString().padStart(6, '0')}`;
  }

  private async checkSlotAvailability(
    doctorId: string, 
    appointmentDate: string, 
    durationMinutes: number,
    excludeAppointmentId?: string
  ): Promise<boolean> {
    const endTime = new Date(new Date(appointmentDate).getTime() + durationMinutes * 60000);
    
    let query = `
      SELECT COUNT(*) as count
      FROM appointments
      WHERE doctor_id = $1
        AND status NOT IN ('cancelled', 'no_show')
        AND (
          (appointment_date <= $2 AND appointment_date + INTERVAL '1 minute' * duration_minutes > $2) OR
          (appointment_date < $3 AND appointment_date + INTERVAL '1 minute' * duration_minutes >= $3) OR
          (appointment_date >= $2 AND appointment_date < $3)
        )
    `;
    
    const values = [doctorId, appointmentDate, endTime.toISOString()];
    
    if (excludeAppointmentId) {
      query += ` AND id != $4`;
      values.push(excludeAppointmentId);
    }

    const result = await db.query(query, values);
    return parseInt(result.rows[0].count) === 0;
  }

  private mapDbAppointmentToAppointment(row: any): Appointment {
    return {
      id: row.id,
      appointmentNumber: row.appointment_number,
      patientId: row.patient_id,
      patientName: row.patient_name,
      doctorId: row.doctor_id,
      doctorName: row.doctor_name,
      serviceId: row.service_id,
      serviceName: row.service_name,
      clinicId: row.clinic_id,
      appointmentDate: row.appointment_date,
      durationMinutes: row.duration_minutes,
      status: row.status,
      priority: row.priority,
      notes: row.notes,
      totalCost: parseFloat(row.total_cost || 0),
      paymentStatus: row.payment_status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }
}

export const appointmentsAPI = new AppointmentsAPI();