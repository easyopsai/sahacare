import React, { useState } from 'react';

interface Appointment {
  appointmentId: string;
  patientId: string;
  providerId: string;
  serviceType: string;
  scheduledDateTime: string;
  status: string;
  estimatedCost: number;
}

const App: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    patientId: '',
    providerId: '',
    preferredDate: '',
    serviceType: 'consultation'
  });
  const [message, setMessage] = useState('');

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBooking(true);
    setMessage('');

    try {
      const response = await fetch('http://localhost:3003/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingForm),
      });

      const result = await response.json();

      if (result.success) {
        setAppointments([...appointments, result.data]);
        setMessage(`Appointment booked successfully! ID: ${result.data.appointmentId}`);
        setBookingForm({
          patientId: '',
          providerId: '',
          preferredDate: '',
          serviceType: 'consultation'
        });
      } else {
        setMessage(`Error: ${result.error}`);
      }
    } catch (error) {
      setMessage('Error connecting to appointment service');
    } finally {
      setIsBooking(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setBookingForm({
      ...bookingForm,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ color: '#2c5aa0' }}>SahaCare Clinic Dashboard</h1>
      <p style={{ color: '#666' }}>Healthcare Management System for Niger</p>
      
      {/* Service Status */}
      <div style={{ backgroundColor: '#e8f5e8', padding: '15px', borderRadius: '5px', marginBottom: '20px' }}>
        <h3>System Status</h3>
        <p>✅ Clinic Interface: Running (Port 3000)</p>
        <p>✅ Appointment Service: Running (Port 3003)</p>
        <p>✅ Payment Service: Available (Port 3001)</p>
      </div>

      {/* Appointment Booking Form */}
      <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '5px', marginBottom: '20px' }}>
        <h2>Book New Appointment</h2>
        <form onSubmit={handleBookAppointment}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Patient ID:</label>
            <input
              type="text"
              name="patientId"
              value={bookingForm.patientId}
              onChange={handleInputChange}
              required
              style={{ width: '100%', padding: '8px', borderRadius: '3px', border: '1px solid #ccc' }}
              placeholder="e.g., PAT_123"
            />
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Provider ID:</label>
            <input
              type="text"
              name="providerId"
              value={bookingForm.providerId}
              onChange={handleInputChange}
              required
              style={{ width: '100%', padding: '8px', borderRadius: '3px', border: '1px solid #ccc' }}
              placeholder="e.g., PROV_456"
            />
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Preferred Date:</label>
            <input
              type="date"
              name="preferredDate"
              value={bookingForm.preferredDate}
              onChange={handleInputChange}
              required
              style={{ width: '100%', padding: '8px', borderRadius: '3px', border: '1px solid #ccc' }}
            />
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Service Type:</label>
            <select
              name="serviceType"
              value={bookingForm.serviceType}
              onChange={handleInputChange}
              style={{ width: '100%', padding: '8px', borderRadius: '3px', border: '1px solid #ccc' }}
            >
              <option value="consultation">General Consultation</option>
              <option value="specialist">Specialist Visit</option>
              <option value="emergency">Emergency</option>
              <option value="vaccination">Vaccination</option>
              <option value="checkup">Health Checkup</option>
            </select>
          </div>
          
          <button
            type="submit"
            disabled={isBooking}
            style={{
              backgroundColor: '#2c5aa0',
              color: 'white',
              padding: '12px 24px',
              border: 'none',
              borderRadius: '5px',
              cursor: isBooking ? 'not-allowed' : 'pointer',
              opacity: isBooking ? 0.6 : 1
            }}
          >
            {isBooking ? 'Booking...' : 'Book Appointment'}
          </button>
        </form>
        
        {message && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            borderRadius: '3px',
            backgroundColor: message.includes('Error') ? '#ffe6e6' : '#e8f5e8',
            color: message.includes('Error') ? '#d00' : '#080'
          }}>
            {message}
          </div>
        )}
      </div>

      {/* Appointments List */}
      <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '5px' }}>
        <h2>Recent Appointments ({appointments.length})</h2>
        {appointments.length === 0 ? (
          <p style={{ color: '#666', fontStyle: 'italic' }}>No appointments booked yet</p>
        ) : (
          <div>
            {appointments.map((appointment, index) => (
              <div
                key={appointment.appointmentId}
                style={{
                  backgroundColor: 'white',
                  padding: '15px',
                  marginBottom: '10px',
                  borderRadius: '5px',
                  border: '1px solid #ddd'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0' }}>Appointment #{index + 1}</h4>
                    <p style={{ margin: '2px 0' }}><strong>ID:</strong> {appointment.appointmentId}</p>
                    <p style={{ margin: '2px 0' }}><strong>Patient:</strong> {appointment.patientId}</p>
                    <p style={{ margin: '2px 0' }}><strong>Provider:</strong> {appointment.providerId}</p>
                    <p style={{ margin: '2px 0' }}><strong>Service:</strong> {appointment.serviceType}</p>
                    <p style={{ margin: '2px 0' }}><strong>Date:</strong> {new Date(appointment.scheduledDateTime).toLocaleDateString()}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{
                      backgroundColor: '#e8f5e8',
                      color: '#080',
                      padding: '4px 8px',
                      borderRadius: '3px',
                      fontSize: '12px'
                    }}>
                      {appointment.status.toUpperCase()}
                    </span>
                    <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>
                      <strong>{appointment.estimatedCost.toLocaleString()} XOF</strong>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
        <h3>How to Test:</h3>
        <ol>
          <li>Enter a Patient ID (e.g., PAT_123)</li>
          <li>Enter a Provider ID (e.g., PROV_456)</li>
          <li>Select a future date</li>
          <li>Choose a service type</li>
          <li>Click "Book Appointment" to test the API</li>
        </ol>
        <p><strong>Note:</strong> This is a demo interface. In production, Patient and Provider IDs would be selected from dropdowns.</p>
      </div>
    </div>
  );
};

export default App;