import { useState, useEffect, useCallback } from 'react';

interface USSDSession {
  sessionId: string;
  currentScreen: string;
  history: string[];
  startTime: Date;
  lastActivity: Date;
  expired: boolean;
}

interface USSDNavigation {
  currentSession: USSDSession | null;
  handleNavigation: (action: string, data?: any) => void;
  sessionExpired: boolean;
  resetSession: () => void;
}

const SESSION_TIMEOUT = 90; // seconds (Niger USSD standard)
const WARNING_THRESHOLD = 30; // seconds

export const useUSSDNavigation = (): USSDNavigation => {
  const [currentSession, setCurrentSession] = useState<USSDSession | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  // Initialize session
  const initializeSession = useCallback(() => {
    const sessionId = `ussd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newSession: USSDSession = {
      sessionId,
      currentScreen: 'language-selection',
      history: [],
      startTime: new Date(),
      lastActivity: new Date(),
      expired: false
    };
    
    setCurrentSession(newSession);
    setSessionExpired(false);
    
    // Store in localStorage for persistence
    localStorage.setItem('ussd_session', JSON.stringify(newSession));
  }, []);

  // Reset session
  const resetSession = useCallback(() => {
    setCurrentSession(null);
    setSessionExpired(false);
    localStorage.removeItem('ussd_session');
  }, []);

  // Handle navigation actions
  const handleNavigation = useCallback((action: string, data?: any) => {
    if (!currentSession || sessionExpired) {
      return;
    }

    setCurrentSession(prevSession => {
      if (!prevSession) return null;
      
      const updatedSession = {
        ...prevSession,
        lastActivity: new Date(),
        history: [...prevSession.history, prevSession.currentScreen]
      };

      // Handle different navigation actions
      switch (action) {
        case 'back':
          if (updatedSession.history.length > 0) {
            updatedSession.currentScreen = updatedSession.history.pop() || 'main-menu';
          }
          break;
          
        case 'cancel':
          updatedSession.expired = true;
          setSessionExpired(true);
          break;
          
        case 'navigate':
          updatedSession.currentScreen = data;
          break;
          
        case 'submit':
          // Handle form submission or menu selection
          console.log('USSD Submit:', data);
          break;
          
        default:
          break;
      }

      // Update localStorage
      localStorage.setItem('ussd_session', JSON.stringify(updatedSession));
      
      return updatedSession;
    });
  }, [currentSession, sessionExpired]);

  // Session timeout management
  useEffect(() => {
    if (!currentSession || sessionExpired) return;

    const checkSessionTimeout = () => {
      const now = new Date();
      const timeSinceLastActivity = (now.getTime() - currentSession.lastActivity.getTime()) / 1000;
      
      if (timeSinceLastActivity >= SESSION_TIMEOUT) {
        setSessionExpired(true);
        setCurrentSession(prev => prev ? { ...prev, expired: true } : null);
        localStorage.removeItem('ussd_session');
      }
    };

    // Check every second
    const interval = setInterval(checkSessionTimeout, 1000);
    
    return () => clearInterval(interval);
  }, [currentSession, sessionExpired]);

  // Restore session from localStorage on mount
  useEffect(() => {
    const savedSession = localStorage.getItem('ussd_session');
    if (savedSession) {
      try {
        const parsedSession = JSON.parse(savedSession);
        const now = new Date();
        const sessionAge = (now.getTime() - new Date(parsedSession.lastActivity).getTime()) / 1000;
        
        if (sessionAge < SESSION_TIMEOUT) {
          setCurrentSession({
            ...parsedSession,
            startTime: new Date(parsedSession.startTime),
            lastActivity: new Date(parsedSession.lastActivity)
          });
        } else {
          localStorage.removeItem('ussd_session');
        }
      } catch (error) {
        console.error('Failed to restore USSD session:', error);
        localStorage.removeItem('ussd_session');
      }
    }
  }, []);

  // Initialize session if none exists
  useEffect(() => {
    if (!currentSession && !sessionExpired) {
      initializeSession();
    }
  }, [currentSession, sessionExpired, initializeSession]);

  return {
    currentSession,
    handleNavigation,
    sessionExpired,
    resetSession
  };
};