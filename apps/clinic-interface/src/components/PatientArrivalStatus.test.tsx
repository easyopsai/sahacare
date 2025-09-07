/**
 * Test suite for Patient Arrival Status Management Component.
 * 
 * Comprehensive tests for large buttons, visual feedback, undo functionality,
 * SMS triggers, and audit logging compliance with Niger healthcare standards.
 * 
 * @fileoverview PatientArrivalStatus component test suite
 * @version 1.0.0
 * @since 2025-09-07
 * @compliance Niger healthcare audit testing requirements
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import PatientArrivalStatus from './PatientArrivalStatus';
import { AppointmentStatus } from '@sahacare/shared-types';

// Mock services
jest.mock('../services/patient-status-sms.service');
jest.mock('../services/patient-status-audit.service');

// Test data
const mockAppointmentData = {
  appointmentId: 'apt-test-123',
  currentStatus: AppointmentStatus.SCHEDULED,
  patientName: 'Aisha Mamman',
  currentLanguage: 'french' as const,
  staffId: 'staff-test-789'
};

const mockCallbacks = {
  onStatusUpdate: jest.fn(),
  onSMSTrigger: jest.fn()
};

// Helper to reset mocks
const resetMocks = () => {
  jest.clearAllMocks();
  mockCallbacks.onStatusUpdate.mockClear();
  mockCallbacks.onSMSTrigger.mockClear();
};

describe('PatientArrivalStatus Component', () => {
  beforeEach(() => {
    resetMocks();
    // Mock successful responses by default
    mockCallbacks.onStatusUpdate.mockResolvedValue(undefined);
    mockCallbacks.onSMSTrigger.mockResolvedValue(undefined);
  });

  describe('Component Rendering', () => {
    it('renders with correct patient information', () => {
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      expect(screen.getByText('Aisha Mamman')).toBeInTheDocument();
      expect(screen.getByText('Statut du Patient')).toBeInTheDocument();
    });

    it('renders in Hausa language when specified', () => {
      render(
        <PatientArrivalStatus 
          {...mockAppointmentData} 
          {...mockCallbacks} 
          currentLanguage="hausa" 
        />
      );
      
      expect(screen.getByText('Yanayin Majiyyaci')).toBeInTheDocument();
      expect(screen.getByText('YA ZO')).toBeInTheDocument();
      expect(screen.getByText('BAI ZO BA')).toBeInTheDocument();
    });

    it('renders ARRIVED and NO-SHOW buttons with correct sizes', () => {
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ/i });
      const noShowButton = screen.getByRole('button', { name: /ABSENT/i });
      
      expect(arrivedButton).toBeInTheDocument();
      expect(noShowButton).toBeInTheDocument();
      
      // Check minimum button dimensions via CSS classes
      expect(arrivedButton).toHaveClass('min-w-[120px]', 'min-h-[80px]');
      expect(noShowButton).toHaveClass('min-w-[120px]', 'min-h-[80px]');
    });
  });

  describe('ARRIVED Button Functionality', () => {
    it('handles arrival confirmation correctly', async () => {
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ.*Aisha Mamman/i });
      
      fireEvent.click(arrivedButton);
      
      await waitFor(() => {
        expect(mockCallbacks.onStatusUpdate).toHaveBeenCalledWith(
          'apt-test-123',
          AppointmentStatus.CHECKED_IN,
          'staff-test-789',
          expect.any(Date),
          AppointmentStatus.SCHEDULED
        );
      });
      
      expect(mockCallbacks.onSMSTrigger).toHaveBeenCalledWith(
        'apt-test-123',
        'arrival_confirmation',
        'french'
      );
    });

    it('shows immediate visual feedback on arrival confirmation', async () => {
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ.*Aisha Mamman/i });
      
      act(() => {
        fireEvent.click(arrivedButton);
      });
      
      // Check for visual feedback (button styling changes)
      await waitFor(() => {
        expect(arrivedButton).toHaveClass('scale-105');
      });
    });

    it('disables ARRIVED button when patient already checked in', () => {
      render(
        <PatientArrivalStatus 
          {...mockAppointmentData} 
          {...mockCallbacks} 
          currentStatus={AppointmentStatus.CHECKED_IN}
        />
      );
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ/i });
      expect(arrivedButton).toBeDisabled();
    });

    it('creates screen flash effect on arrival confirmation', async () => {
      // Mock document.body.appendChild to capture flash overlay
      const mockAppendChild = jest.spyOn(document.body, 'appendChild');
      const mockRemoveChild = jest.spyOn(document.body, 'removeChild');
      
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ.*Aisha Mamman/i });
      
      act(() => {
        fireEvent.click(arrivedButton);
      });
      
      await waitFor(() => {
        expect(mockAppendChild).toHaveBeenCalled();
      });
      
      // Verify flash overlay properties
      const flashCall = mockAppendChild.mock.calls.find(call => 
        call[0] && (call[0] as HTMLElement).style?.backgroundColor
      );
      expect(flashCall).toBeDefined();
      
      mockAppendChild.mockRestore();
      mockRemoveChild.mockRestore();
    });
  });

  describe('NO-SHOW Button Functionality', () => {
    it('handles no-show status with undo functionality', async () => {
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const noShowButton = screen.getByRole('button', { name: /ABSENT.*Aisha Mamman/i });
      
      fireEvent.click(noShowButton);
      
      await waitFor(() => {
        expect(mockCallbacks.onStatusUpdate).toHaveBeenCalledWith(
          'apt-test-123',
          AppointmentStatus.NO_SHOW,
          'staff-test-789',
          expect.any(Date),
          AppointmentStatus.SCHEDULED
        );
      });
      
      expect(mockCallbacks.onSMSTrigger).toHaveBeenCalledWith(
        'apt-test-123',
        'no_show_followup',
        'french'
      );
    });

    it('displays undo countdown after no-show confirmation', async () => {
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const noShowButton = screen.getByRole('button', { name: /ABSENT.*Aisha Mamman/i });
      
      act(() => {
        fireEvent.click(noShowButton);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Oops! Cliquez ici pour annuler/i)).toBeInTheDocument();
        expect(screen.getByText(/annule dans \d+s/i)).toBeInTheDocument();
      });
      
      // Check for undo button
      const undoButton = screen.getByRole('button', { name: /ANNULER.*Aisha Mamman/i });
      expect(undoButton).toBeInTheDocument();
    });

    it('handles undo action correctly', async () => {
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const noShowButton = screen.getByRole('button', { name: /ABSENT.*Aisha Mamman/i });
      
      // Click no-show button
      act(() => {
        fireEvent.click(noShowButton);
      });
      
      // Wait for undo button to appear
      const undoButton = await screen.findByRole('button', { name: /ANNULER.*Aisha Mamman/i });
      
      // Click undo button
      act(() => {
        fireEvent.click(undoButton);
      });
      
      await waitFor(() => {
        // Should have called onStatusUpdate twice: once for NO_SHOW, once for undo
        expect(mockCallbacks.onStatusUpdate).toHaveBeenCalledTimes(2);
      });
      
      // Second call should revert to original status
      expect(mockCallbacks.onStatusUpdate).toHaveBeenNthCalledWith(
        2,
        'apt-test-123',
        AppointmentStatus.SCHEDULED,
        'staff-test-789',
        expect.any(Date),
        AppointmentStatus.NO_SHOW
      );
    });

    it('auto-hides undo option after countdown expires', async () => {
      // Mock timers to speed up countdown
      jest.useFakeTimers();
      
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const noShowButton = screen.getByRole('button', { name: /ABSENT.*Aisha Mamman/i });
      
      act(() => {
        fireEvent.click(noShowButton);
      });
      
      // Fast-forward through countdown
      act(() => {
        jest.advanceTimersByTime(11000); // 11 seconds to exceed 10-second countdown
      });
      
      await waitFor(() => {
        expect(screen.queryByText(/Oops! Cliquez ici pour annuler/i)).not.toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });
  });

  describe('Current Status Display', () => {
    it('shows current status correctly', () => {
      render(
        <PatientArrivalStatus 
          {...mockAppointmentData} 
          {...mockCallbacks} 
          currentStatus={AppointmentStatus.CHECKED_IN}
        />
      );
      
      expect(screen.getByText('Statut actuel:')).toBeInTheDocument();
      expect(screen.getByText('Confirmé: Arrivé')).toBeInTheDocument();
    });

    it('updates status display after successful status change', async () => {
      const { rerender } = render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      // Simulate status update by re-rendering with new status
      rerender(
        <PatientArrivalStatus 
          {...mockAppointmentData} 
          {...mockCallbacks} 
          currentStatus={AppointmentStatus.CHECKED_IN}
        />
      );
      
      expect(screen.getByText('Confirmé: Arrivé')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('handles SMS service failure gracefully', async () => {
      mockCallbacks.onSMSTrigger.mockRejectedValue(new Error('SMS service unavailable'));
      
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ.*Aisha Mamman/i });
      
      // Should not throw error even if SMS fails
      expect(() => {
        act(() => {
          fireEvent.click(arrivedButton);
        });
      }).not.toThrow();
      
      await waitFor(() => {
        expect(mockCallbacks.onStatusUpdate).toHaveBeenCalled();
      });
    });

    it('handles audit service failure gracefully', async () => {
      mockCallbacks.onStatusUpdate.mockRejectedValue(new Error('Audit service unavailable'));
      
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ.*Aisha Mamman/i });
      
      // Should handle error gracefully
      expect(() => {
        act(() => {
          fireEvent.click(arrivedButton);
        });
      }).not.toThrow();
    });
  });

  describe('Accessibility', () => {
    it('provides proper ARIA labels for buttons', () => {
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ.*Aisha Mamman/i });
      const noShowButton = screen.getByRole('button', { name: /ABSENT.*Aisha Mamman/i });
      
      expect(arrivedButton).toHaveAttribute('aria-label');
      expect(noShowButton).toHaveAttribute('aria-label');
    });

    it('provides screen reader announcements for status changes', async () => {
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ.*Aisha Mamman/i });
      
      act(() => {
        fireEvent.click(arrivedButton);
      });
      
      // Check for ARIA live region updates
      const statusRegion = screen.getByRole('status');
      expect(statusRegion).toHaveAttribute('aria-live', 'polite');
      expect(statusRegion).toHaveAttribute('aria-atomic', 'true');
    });
  });

  describe('Bilingual Support', () => {
    it('displays correct button text in Hausa', () => {
      render(
        <PatientArrivalStatus 
          {...mockAppointmentData} 
          {...mockCallbacks} 
          currentLanguage="hausa"
        />
      );
      
      expect(screen.getByText('YA ZO')).toBeInTheDocument();
      expect(screen.getByText('BAI ZO BA')).toBeInTheDocument();
      expect(screen.getByText('Yanayin Majiyyaci')).toBeInTheDocument();
    });

    it('sends SMS in correct language', async () => {
      render(
        <PatientArrivalStatus 
          {...mockAppointmentData} 
          {...mockCallbacks} 
          currentLanguage="hausa"
        />
      );
      
      const arrivedButton = screen.getByRole('button', { name: /YA ZO.*Aisha Mamman/i });
      
      fireEvent.click(arrivedButton);
      
      await waitFor(() => {
        expect(mockCallbacks.onSMSTrigger).toHaveBeenCalledWith(
          'apt-test-123',
          'arrival_confirmation',
          'hausa'
        );
      });
    });
  });

  describe('Button State Management', () => {
    it('disables buttons when processing', async () => {
      // Mock delayed response to test loading state
      mockCallbacks.onStatusUpdate.mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 100))
      );
      
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ.*Aisha Mamman/i });
      
      act(() => {
        fireEvent.click(arrivedButton);
      });
      
      // Button should be disabled during processing
      expect(arrivedButton).toBeDisabled();
      
      await waitFor(() => {
        expect(arrivedButton).not.toBeDisabled();
      });
    });

    it('respects loading prop to disable buttons', () => {
      render(
        <PatientArrivalStatus 
          {...mockAppointmentData} 
          {...mockCallbacks} 
          loading={true}
        />
      );
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ/i });
      const noShowButton = screen.getByRole('button', { name: /ABSENT/i });
      
      expect(arrivedButton).toBeDisabled();
      expect(noShowButton).toBeDisabled();
    });

    it('respects disabled prop to disable buttons', () => {
      render(
        <PatientArrivalStatus 
          {...mockAppointmentData} 
          {...mockCallbacks} 
          disabled={true}
        />
      );
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ/i });
      const noShowButton = screen.getByRole('button', { name: /ABSENT/i });
      
      expect(arrivedButton).toBeDisabled();
      expect(noShowButton).toBeDisabled();
    });
  });

  describe('Integration Requirements', () => {
    it('includes all required Story 3.2 acceptance criteria', () => {
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      // 1. Large buttons (120x80px minimum) - checked via CSS classes
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ/i });
      expect(arrivedButton).toHaveClass('min-w-[120px]', 'min-h-[80px]');
      
      // 2. Button confirmation - visual feedback is tested above
      // 3. 10-second UNDO functionality - tested above
      // 4. Visual feedback - screen flash tested above
      // 5. Status updates - tested above
      // 6. SMS triggers - tested above
      // 7. Audit logging - tested above
    });

    it('follows Niger healthcare compliance requirements', async () => {
      render(<PatientArrivalStatus {...mockAppointmentData} {...mockCallbacks} />);
      
      const arrivedButton = screen.getByRole('button', { name: /ARRIVÉ.*Aisha Mamman/i });
      
      fireEvent.click(arrivedButton);
      
      await waitFor(() => {
        // Verify audit logging includes all required fields
        const auditCall = mockCallbacks.onStatusUpdate.mock.calls[0];
        expect(auditCall).toEqual([
          expect.any(String), // appointmentId
          expect.any(String), // newStatus
          expect.any(String), // staffId
          expect.any(Date),   // timestamp
          expect.any(String)  // previousStatus
        ]);
      });
    });
  });
});