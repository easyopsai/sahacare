import { useState, useEffect, useCallback } from 'react';

interface Appointment {
  id: string;
  patientName: string;
  serviceType: 'general' | 'pediatric' | 'antenatal' | 'emergency' | 'follow-up';
  appointmentTime: Date;
  duration: number;
  status: 'confirmed' | 'arrived' | 'no-show' | 'completed' | 'cancelled';
  patientPhone?: string;
  notes?: string;
  preferredLanguage: 'french' | 'hausa';
}

interface UseAppointmentsReturn {
  appointments: Appointment[];
  loading: boolean;
  error: string | null;
  updateAppointmentStatus: (appointmentId: string, newStatus: string) => Promise<void>;
  refreshAppointments: () => Promise<void>;
}

export const useAppointments = (selectedDate?: Date): UseAppointmentsReturn => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock data for development - replace with real API calls
  const generateMockAppointments = useCallback((): Appointment[] => {
    const today = new Date();
    const mockAppointments: Appointment[] = [
      {
        id: '1',
        patientName: 'Aminatou Abdou',
        serviceType: 'general',
        appointmentTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 0),
        duration: 30,
        status: 'confirmed',
        patientPhone: '+22770123456',
        preferredLanguage: 'french'
      },
      {
        id: '2',
        patientName: 'Ibrahim Moussa',
        serviceType: 'pediatric',
        appointmentTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 30),
        duration: 45,
        status: 'arrived',
        patientPhone: '+22770987654',
        preferredLanguage: 'hausa'
      },
      {
        id: '3',
        patientName: 'Fatima Hassan',
        serviceType: 'antenatal',
        appointmentTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 0),
        duration: 60,
        status: 'confirmed',
        patientPhone: '+22770555123',
        preferredLanguage: 'french'
      },
      {
        id: '4',
        patientName: 'Ali Garba',
        serviceType: 'follow-up',
        appointmentTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 11, 0),
        duration: 30,
        status: 'no-show',
        patientPhone: '+22770777888',
        preferredLanguage: 'hausa'
      },
      {
        id: '5',
        patientName: 'Zeinab Oumarou',
        serviceType: 'general',
        appointmentTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 14, 0),
        duration: 30,
        status: 'completed',
        patientPhone: '+22770444555',
        preferredLanguage: 'french'
      },
      // Tomorrow's appointments
      {
        id: '6',
        patientName: 'Yahaya Sani',
        serviceType: 'emergency',
        appointmentTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 8, 30),
        duration: 45,
        status: 'confirmed',
        patientPhone: '+22770111222',
        preferredLanguage: 'hausa'
      },
      {
        id: '7',
        patientName: 'Hadiza Issoufou',
        serviceType: 'antenatal',
        appointmentTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 10, 30),
        duration: 60,
        status: 'confirmed',
        patientPhone: '+22770333444',
        preferredLanguage: 'french'
      },
      // Week appointments
      {
        id: '8',
        patientName: 'Maman Sani',
        serviceType: 'pediatric',
        appointmentTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2, 9, 0),
        duration: 30,
        status: 'confirmed',
        patientPhone: '+22770666777',
        preferredLanguage: 'hausa'
      },
      {
        id: '9',
        patientName: 'Aissatou Diallo',
        serviceType: 'general',
        appointmentTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3, 15, 0),
        duration: 30,
        status: 'confirmed',
        patientPhone: '+22770888999',
        preferredLanguage: 'french'
      },
      {
        id: '10',
        patientName: 'Souleymane Ousmane',
        serviceType: 'follow-up',
        appointmentTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 4, 11, 30),
        duration: 30,
        status: 'confirmed',
        patientPhone: '+22770222333',
        preferredLanguage: 'hausa'
      }
    ];

    return mockAppointments;
  }, []);

  // Load appointments
  const loadAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // In a real implementation, this would be an API call
      // const response = await fetch('/api/appointments');
      // const data = await response.json();

      const mockData = generateMockAppointments();
      setAppointments(mockData);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load appointments');
      console.error('Error loading appointments:', err);
    } finally {
      setLoading(false);
    }
  }, [generateMockAppointments]);

  // Update appointment status
  const updateAppointmentStatus = useCallback(async (appointmentId: string, newStatus: string) => {
    try {
      setError(null);

      // Optimistic update
      setAppointments(prev =>
        prev.map(apt =>
          apt.id === appointmentId
            ? { ...apt, status: newStatus as Appointment['status'] }
            : apt
        )
      );

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 200));

      // In a real implementation:
      // await fetch(`/api/appointments/${appointmentId}/status`, {
      //   method: 'PATCH',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ status: newStatus })
      // });

      console.log(`Updated appointment ${appointmentId} status to ${newStatus}`);

    } catch (err) {
      // Revert optimistic update on error
      await loadAppointments();
      setError(err instanceof Error ? err.message : 'Failed to update appointment status');
      throw err;
    }
  }, [loadAppointments]);

  // Refresh appointments
  const refreshAppointments = useCallback(async () => {
    await loadAppointments();
  }, [loadAppointments]);

  // Initial load
  useEffect(() => {
    loadAppointments();
  }, [loadAppointments, selectedDate]);

  return {
    appointments,
    loading,
    error,
    updateAppointmentStatus,
    refreshAppointments
  };
};