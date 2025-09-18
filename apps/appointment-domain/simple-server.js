const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(express.json());
app.use(cors());

// Simple appointment controller
class SimpleAppointmentController {
  async bookAppointment(req, res) {
    try {
      const { patientId, providerId, preferredDate, serviceType = 'consultation' } = req.body;
      
      if (!patientId || !providerId || !preferredDate) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: patientId, providerId, preferredDate'
        });
      }

      const appointmentId = `APT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      res.json({
        success: true,
        data: {
          appointmentId,
          patientId,
          providerId,
          serviceType,
          scheduledDateTime: new Date(preferredDate),
          status: 'scheduled',
          estimatedCost: 5000, // XOF
          paymentRequired: true,
          nextSteps: [
            'Payment pre-authorization via mobile money',
            'SMS confirmation will be sent',
            'Appointment reminder 24 hours before'
          ]
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Internal server error during appointment booking'
      });
    }
  }

  async getAppointment(req, res) {
    const { appointmentId } = req.params;
    res.json({
      success: true,
      data: {
        appointmentId,
        status: 'scheduled',
        scheduledDateTime: new Date(),
        serviceType: 'consultation'
      }
    });
  }

  async getAvailableSlots(req, res) {
    const { providerId, date } = req.query;
    
    const mockSlots = [
      { time: '09:00', available: true },
      { time: '09:30', available: true },
      { time: '10:00', available: false },
      { time: '10:30', available: true },
      { time: '11:00', available: true }
    ];

    res.json({
      success: true,
      data: {
        providerId,
        date,
        availableSlots: mockSlots,
        timezone: 'Africa/Niamey'
      }
    });
  }

  async cancelAppointment(req, res) {
    const { appointmentId } = req.params;
    res.json({
      success: true,
      data: {
        appointmentId,
        status: 'cancelled',
        message: 'Appointment cancelled successfully'
      }
    });
  }
}

const appointmentController = new SimpleAppointmentController();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    service: 'appointment-domain',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    service: 'SahaCare Appointment Domain',
    description: 'Appointment booking service for Niger healthcare system',
    version: '1.0.0',
    endpoints: [
      'GET /health - Health check',
      'POST /api/appointments - Book appointment',
      'GET /api/appointments/:id - Get appointment details',
      'DELETE /api/appointments/:id - Cancel appointment',
      'GET /api/slots - Get available appointment slots'
    ]
  });
});

// Appointment API routes
app.post('/api/appointments', appointmentController.bookAppointment.bind(appointmentController));
app.get('/api/appointments/:appointmentId', appointmentController.getAppointment.bind(appointmentController));
app.delete('/api/appointments/:appointmentId', appointmentController.cancelAppointment.bind(appointmentController));
app.get('/api/slots', appointmentController.getAvailableSlots.bind(appointmentController));

app.listen(PORT, () => {
  console.log(`Appointment Domain Service running on port ${PORT}`);
});

module.exports = app;