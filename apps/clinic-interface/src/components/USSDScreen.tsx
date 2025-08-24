import React, { useState, useEffect, useCallback } from 'react';
import { useUSSDNavigation } from '../hooks/useUSSDNavigation';

interface USSDScreenProps {
  screenType: 'menu' | 'input' | 'confirmation' | 'error' | 'loading';
  title: string;
  content: string;
  menuOptions?: Array<{
    number: number;
    text: string;
    action: () => void;
  }>;
  inputConfig?: {
    placeholder: string;
    maxLength: number;
    validation?: (input: string) => boolean;
  };
  onBack?: () => void;
  onCancel?: () => void;
  sessionTimeRemaining: number;
  currentLanguage: 'hausa' | 'french';
  networkDelay?: number;
}

const ussdMessages = {
  hausa: {
    back: 'Komawa',
    cancel: 'Dakatar',
    loading: 'Ana aiki...',
    sessionTimeout: 'Lokacin session ya kare',
    networkError: 'Matsalar hanyar sadarwa',
    enterChoice: 'Shigar da zaɓin ku',
    invalidInput: 'Shigarwar ba daidai ba ce',
    timeRemaining: 'Lokaci da ya rage'
  },
  french: {
    back: 'Retour',
    cancel: 'Annuler',
    loading: 'Chargement...',
    sessionTimeout: 'Session expirée',
    networkError: 'Erreur réseau',
    enterChoice: 'Entrez votre choix',
    invalidInput: 'Saisie invalide',
    timeRemaining: 'Temps restant'
  }
};

// USSD screen dimensions (feature phone simulation)
const SCREEN_WIDTH = 20; // characters
const SCREEN_HEIGHT = 8; // lines
const MAX_CONTENT_LENGTH = 160; // SMS character limit

const USSDScreen: React.FC<USSDScreenProps> = ({
  screenType,
  title,
  content,
  menuOptions = [],
  inputConfig,
  onBack,
  onCancel,
  sessionTimeRemaining,
  currentLanguage,
  networkDelay = 0
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showTimeoutWarning, setShowTimeoutWarning] = useState(false);
  const [isLoading, setIsLoading] = useState(screenType === 'loading');
  const { handleNavigation, sessionExpired } = useUSSDNavigation();
  const messages = ussdMessages[currentLanguage];

  // Handle session timeout warning
  useEffect(() => {
    if (sessionTimeRemaining <= 30 && sessionTimeRemaining > 0) {
      setShowTimeoutWarning(true);
    } else {
      setShowTimeoutWarning(false);
    }
  }, [sessionTimeRemaining]);

  // Simulate network delay for realistic 2G experience
  useEffect(() => {
    if (networkDelay > 0) {
      setIsLoading(true);
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, networkDelay);
      return () => clearTimeout(timer);
    }
  }, [networkDelay]);

  // Truncate content to USSD limits
  const truncateContent = useCallback((text: string, maxLength: number = MAX_CONTENT_LENGTH): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }, []);

  // Format content for feature phone display
  const formatUSSDContent = useCallback((): string => {
    let formattedContent = '';
    
    // Header with title (always uppercase for USSD convention)
    formattedContent += title.toUpperCase() + '\n';
    formattedContent += '='.repeat(Math.min(title.length, SCREEN_WIDTH)) + '\n';
    
    // Main content
    formattedContent += truncateContent(content) + '\n\n';
    
    // Menu options
    if (screenType === 'menu' && menuOptions.length > 0) {
      menuOptions.forEach(option => {
        if (option.number <= 9) { // USSD limitation
          const optionText = truncateContent(option.text, 15);
          formattedContent += `${option.number}. ${optionText}\n`;
        }
      });
      formattedContent += '\n';
    }
    
    // Input prompt
    if (screenType === 'input') {
      formattedContent += messages.enterChoice + ': ';
    }
    
    // Footer with navigation options
    const footer = [];
    if (onBack) footer.push(`0:${messages.back}`);
    if (onCancel) footer.push(`00:${messages.cancel}`);
    
    if (footer.length > 0) {
      formattedContent += footer.join(' ') + '\n';
    }
    
    // Session timeout warning
    if (showTimeoutWarning) {
      const timeText = `${messages.timeRemaining}: ${sessionTimeRemaining}s`;
      formattedContent += timeText;
    }
    
    return formattedContent;
  }, [title, content, screenType, menuOptions, messages, onBack, onCancel, showTimeoutWarning, sessionTimeRemaining, truncateContent]);

  // Handle keyboard input for USSD simulation
  const handleKeyPress = useCallback((key: string) => {
    if (sessionExpired) return;
    
    // Handle navigation
    if (key === '0' && onBack) {
      onBack();
      return;
    }
    if (key === '00' && onCancel) {
      onCancel();
      return;
    }
    
    // Handle menu selection
    if (screenType === 'menu') {
      const optionNumber = parseInt(key);
      const selectedOption = menuOptions.find(option => option.number === optionNumber);
      if (selectedOption) {
        selectedOption.action();
        return;
      }
    }
    
    // Handle input
    if (screenType === 'input' && inputConfig) {
      if (key === 'Enter') {
        if (inputConfig.validation && !inputConfig.validation(inputValue)) {
          // Show error for invalid input
          return;
        }
        handleNavigation('submit', inputValue);
        return;
      }
      
      // Add character to input
      if (inputValue.length < inputConfig.maxLength) {
        setInputValue(prev => prev + key);
      }
    }
  }, [screenType, menuOptions, inputConfig, inputValue, onBack, onCancel, sessionExpired, handleNavigation]);

  // Format session time for display
  const formatSessionTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="ussd-screen">
        <div className="ussd-container">
          <pre className="ussd-content">
            {`SAHACARE *99#\n${'='.repeat(15)}\n\n${messages.loading}\n\n${'•'.repeat(3)}`}
          </pre>
        </div>
      </div>
    );
  }

  if (sessionExpired) {
    return (
      <div className="ussd-screen">
        <div className="ussd-container">
          <pre className="ussd-content">
            {`SAHACARE *99#\n${'='.repeat(15)}\n\n${messages.sessionTimeout}\n\nSession terminée`}
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div className="ussd-screen bg-black text-green-400 p-4 font-mono text-sm">
      <div className="ussd-container max-w-md mx-auto bg-gray-900 border border-gray-600 rounded-lg p-4">
        {/* USSD Header */}
        <div className="ussd-header mb-2 text-center text-yellow-400">
          *99# USSD Session
        </div>
        
        {/* Main Content Area */}
        <pre className="ussd-content whitespace-pre-wrap text-green-400 leading-relaxed">
          {formatUSSDContent()}
        </pre>
        
        {/* Input Area (for input screens) */}
        {screenType === 'input' && inputConfig && (
          <div className="mt-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleKeyPress('Enter');
                }
              }}
              maxLength={inputConfig.maxLength}
              placeholder={inputConfig.placeholder}
              className="w-full p-2 bg-black text-green-400 border border-gray-600 rounded font-mono"
              autoFocus
            />
          </div>
        )}
        
        {/* Virtual Keypad for USSD Simulation */}
        <div className="ussd-keypad mt-4 grid grid-cols-3 gap-2">
          {Array.from({length: 9}, (_, i) => i + 1).map(num => (
            <button
              key={num}
              onClick={() => handleKeyPress(num.toString())}
              className="ussd-key bg-gray-800 hover:bg-gray-700 text-green-400 py-2 px-4 rounded border border-gray-600 font-mono transition-colors"
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => handleKeyPress('0')}
            className="ussd-key bg-gray-800 hover:bg-gray-700 text-green-400 py-2 px-4 rounded border border-gray-600 font-mono transition-colors"
          >
            0
          </button>
          <button
            onClick={() => handleKeyPress('00')}
            className="ussd-key bg-red-800 hover:bg-red-700 text-white py-2 px-4 rounded border border-red-600 font-mono transition-colors"
            disabled={!onCancel}
          >
            00
          </button>
        </div>
        
        {/* Session Timer */}
        <div className="ussd-timer mt-4 text-center text-yellow-400 text-xs">
          {messages.timeRemaining}: {formatSessionTime(sessionTimeRemaining)}
          {showTimeoutWarning && (
            <span className="text-red-400 ml-2 animate-pulse">⚠️</span>
          )}
        </div>
      </div>
      
      {/* Cultural Context Note */}
      <div className="mt-4 text-center text-gray-500 text-xs">
        Niger Feature Phone Simulation - {currentLanguage === 'hausa' ? 'Hausa' : 'Français'}
      </div>
    </div>
  );
};

export default USSDScreen;