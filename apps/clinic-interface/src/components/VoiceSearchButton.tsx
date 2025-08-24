import React, { useState, useCallback, useEffect } from 'react';

interface VoiceSearchButtonProps {
  onResult: (transcript: string) => void;
  currentLanguage: 'hausa' | 'french';
  isActive: boolean;
  onActiveChange: (active: boolean) => void;
}

const translations = {
  hausa: {
    startListening: 'Fara sauraren murya',
    stopListening: 'Tsai da sauraren murya',
    listening: 'Ina saurara...',
    noSpeech: 'Ba a ji kowa ba',
    error: 'Matsalar murya',
    notSupported: 'Binciken murya ba ya aiki'
  },
  french: {
    startListening: 'Commencer écoute vocale',
    stopListening: 'Arrêter écoute vocale',
    listening: 'Écoute en cours...',
    noSpeech: 'Aucun son détecté',
    error: 'Erreur vocale',
    notSupported: 'Recherche vocale non supportée'
  }
};

const VoiceSearchButton: React.FC<VoiceSearchButtonProps> = ({
  onResult,
  currentLanguage,
  isActive,
  onActiveChange
}) => {
  const [isSupported, setIsSupported] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [error, setError] = useState<string>('');
  
  const t = translations[currentLanguage];

  // Check for Speech Recognition support
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      
      // Set language based on current language
      recognition.lang = currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR';
      
      // Handle successful recognition
      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0][0].transcript;
        onResult(transcript.trim());
        onActiveChange(false);
        setError('');
      };
      
      // Handle errors
      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error:', event.error);
        let errorMessage = t.error;
        
        switch (event.error) {
          case 'no-speech':
            errorMessage = t.noSpeech;
            break;
          case 'network':
            errorMessage = currentLanguage === 'hausa' 
              ? 'Matsalar hanyar sadarwa' 
              : 'Problème de réseau';
            break;
          case 'not-allowed':
            errorMessage = currentLanguage === 'hausa'
              ? 'Ba a ba da izini ba'
              : 'Permission refusée';
            break;
        }
        
        setError(errorMessage);
        onActiveChange(false);
        
        // Clear error after 3 seconds
        setTimeout(() => setError(''), 3000);
      };
      
      // Handle recognition end
      recognition.onend = () => {
        onActiveChange(false);
      };
      
      setRecognition(recognition);
    } else {
      setIsSupported(false);
    }
  }, [currentLanguage, onResult, onActiveChange, t]);

  // Update recognition language when currentLanguage changes
  useEffect(() => {
    if (recognition) {
      recognition.lang = currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR';
    }
  }, [currentLanguage, recognition]);

  const startListening = useCallback(() => {
    if (!recognition || !isSupported) return;
    
    try {
      setError('');
      onActiveChange(true);
      recognition.start();
    } catch (error) {
      console.error('Failed to start speech recognition:', error);
      setError(t.error);
      onActiveChange(false);
    }
  }, [recognition, isSupported, onActiveChange, t.error]);

  const stopListening = useCallback(() => {
    if (!recognition) return;
    
    try {
      recognition.stop();
      onActiveChange(false);
    } catch (error) {
      console.error('Failed to stop speech recognition:', error);
    }
  }, [recognition, onActiveChange]);

  const handleClick = useCallback(() => {
    if (isActive) {
      stopListening();
    } else {
      startListening();
    }
  }, [isActive, startListening, stopListening]);

  if (!isSupported) {
    return (
      <button
        disabled
        className="min-w-[44px] min-h-[44px] px-4 py-3 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed"
        title={t.notSupported}
      >
        🎤❌
      </button>
    );
  }

  return (
    <div className="voice-search-container">
      <button
        onClick={handleClick}
        className={`min-w-[44px] min-h-[44px] px-4 py-3 rounded-lg transition-all duration-200 ${
          isActive
            ? 'bg-red-600 text-white animate-pulse hover:bg-red-700'
            : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg'
        }`}
        title={isActive ? t.stopListening : t.startListening}
        aria-label={isActive ? t.listening : t.startListening}
      >
        {isActive ? (
          <div className="flex items-center space-x-1">
            <span className="animate-pulse">🎤</span>
            <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
          </div>
        ) : (
          '🎤'
        )}
      </button>
      
      {/* Status Text */}
      {isActive && (
        <div className="absolute top-full mt-2 left-0 right-0 text-center">
          <div className="inline-block bg-blue-600 text-white px-3 py-1 rounded text-sm">
            {t.listening}
          </div>
        </div>
      )}
      
      {/* Error Display */}
      {error && (
        <div className="absolute top-full mt-2 left-0 right-0 text-center">
          <div className="inline-block bg-red-600 text-white px-3 py-1 rounded text-sm">
            {error}
          </div>
        </div>
      )}
      
      {/* Language Indicator */}
      <div className="absolute -bottom-1 -right-1 text-xs bg-gray-100 text-gray-700 px-1 rounded">
        {currentLanguage === 'hausa' ? 'HA' : 'FR'}
      </div>
    </div>
  );
};

export default VoiceSearchButton;