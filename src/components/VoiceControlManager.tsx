import React, { useEffect, useRef, useState } from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { voiceControl, screenReaderAnnouncements } from '../utils/accessibilityUtils';

interface VoiceControlManagerProps {
  onVoiceCommand?: (command: string, action: string) => void;
  children: React.ReactNode;
}

interface VoiceCommand {
  command: string;
  action: string;
  confidence: number;
  category: string;
}

const VoiceControlManager: React.FC<VoiceControlManagerProps> = ({
  onVoiceCommand,
  children,
}) => {
  const { settings: accessibilitySettings, announceToScreenReader } = useAccessibility();
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<VoiceCommand | null>(null);
  const recognitionRef = useRef<any>(null);
  const commandTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize voice recognition
  useEffect(() => {
    if (!accessibilitySettings.voiceControlEnabled || !voiceControl.isSupported()) {
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn('Speech recognition not supported');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 3;

    recognition.onstart = () => {
      setIsListening(true);
      if (accessibilitySettings.announceChanges) {
        announceToScreenReader('Voice control listening', 'polite');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      // Restart recognition if voice control is still enabled
      if (accessibilitySettings.voiceControlEnabled) {
        setTimeout(() => {
          try {
            recognition.start();
          } catch (error) {
            console.warn('Failed to restart voice recognition:', error);
          }
        }, 1000);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('Voice recognition error:', event.error);
      setIsListening(false);
      
      if (event.error === 'not-allowed') {
        if (accessibilitySettings.announceChanges) {
          announceToScreenReader('Voice control permission denied', 'assertive');
        }
      }
    };

    recognition.onresult = (event: any) => {
      const results = event.results;
      const lastResult = results[results.length - 1];
      
      if (lastResult.isFinal) {
        const transcript = lastResult[0].transcript.toLowerCase().trim();
        const confidence = lastResult[0].confidence;
        
        // Process the voice command
        const processedCommand = voiceControl.processCommand(transcript);
        
        if (processedCommand && confidence > 0.7) {
          const command: VoiceCommand = {
            command: processedCommand.command,
            action: processedCommand.action,
            confidence: confidence,
            category: processedCommand.category,
          };
          
          setLastCommand(command);
          
          // Execute the command
          executeVoiceCommand(command);
          
          // Clear command after timeout
          if (commandTimeoutRef.current) {
            clearTimeout(commandTimeoutRef.current);
          }
          commandTimeoutRef.current = setTimeout(() => {
            setLastCommand(null);
          }, 3000);
        } else {
          // Command not recognized
          if (accessibilitySettings.announceChanges) {
            announceToScreenReader('Voice command not recognized', 'polite');
          }
        }
      }
    };

    recognitionRef.current = recognition;

    // Start recognition
    try {
      recognition.start();
    } catch (error) {
      console.warn('Failed to start voice recognition:', error);
    }

    return () => {
      if (recognition) {
        recognition.stop();
      }
      if (commandTimeoutRef.current) {
        clearTimeout(commandTimeoutRef.current);
      }
    };
  }, [accessibilitySettings.voiceControlEnabled, accessibilitySettings.announceChanges, announceToScreenReader]);

  // Execute voice command
  const executeVoiceCommand = (command: VoiceCommand) => {
    if (accessibilitySettings.announceChanges) {
      announceToScreenReader(`Executing command: ${command.command}`, 'polite');
    }

    // Handle built-in commands
    switch (command.action) {
      case 'focus_input':
        focusMainInput();
        break;
      case 'give_up':
        triggerGiveUp();
        break;
      case 'new_game':
        triggerNewGame();
        break;
      case 'toggle_audio':
        triggerAudioToggle();
        break;
      case 'enable_high_contrast':
        enableHighContrast();
        break;
      case 'disable_high_contrast':
        disableHighContrast();
        break;
      case 'enable_large_text':
        enableLargeText();
        break;
      case 'disable_large_text':
        disableLargeText();
        break;
      case 'navigate_back':
        navigateBack();
        break;
      default:
        // Pass to parent component
        if (onVoiceCommand) {
          onVoiceCommand(command.command, command.action);
        }
    }
  };

  // Built-in command handlers
  const focusMainInput = () => {
    const input = document.querySelector('input[type="text"], textarea') as HTMLElement;
    if (input) {
      input.focus();
      if (accessibilitySettings.announceChanges) {
        announceToScreenReader('Input focused', 'polite');
      }
    }
  };

  const triggerGiveUp = () => {
    const giveUpButton = document.querySelector('[data-testid="give-up-button"], button[aria-label*="give up" i]') as HTMLElement;
    if (giveUpButton) {
      giveUpButton.click();
    }
  };

  const triggerNewGame = () => {
    const newGameButton = document.querySelector('[data-testid="new-game-button"], button[aria-label*="new game" i], button[aria-label*="play again" i]') as HTMLElement;
    if (newGameButton) {
      newGameButton.click();
    }
  };

  const triggerAudioToggle = () => {
    const audioButton = document.querySelector('[data-testid="audio-toggle"], button[aria-label*="audio" i]') as HTMLElement;
    if (audioButton) {
      audioButton.click();
    }
  };

  const enableHighContrast = () => {
    document.documentElement.setAttribute('data-high-contrast', 'true');
    if (accessibilitySettings.announceChanges) {
      announceToScreenReader('High contrast mode enabled', 'polite');
    }
  };

  const disableHighContrast = () => {
    document.documentElement.removeAttribute('data-high-contrast');
    if (accessibilitySettings.announceChanges) {
      announceToScreenReader('High contrast mode disabled', 'polite');
    }
  };

  const enableLargeText = () => {
    document.documentElement.setAttribute('data-large-text', 'true');
    if (accessibilitySettings.announceChanges) {
      announceToScreenReader('Large text enabled', 'polite');
    }
  };

  const disableLargeText = () => {
    document.documentElement.removeAttribute('data-large-text');
    if (accessibilitySettings.announceChanges) {
      announceToScreenReader('Large text disabled', 'polite');
    }
  };

  const navigateBack = () => {
    window.history.back();
  };

  // Render voice control status (for debugging/development)
  const renderVoiceControlStatus = () => {
    if (!accessibilitySettings.voiceControlEnabled || process.env.NODE_ENV === 'production') {
      return null;
    }

    return (
      <div
        style={{
          position: 'fixed',
          top: 10,
          right: 10,
          background: 'rgba(0, 0, 0, 0.8)',
          color: 'white',
          padding: '8px 12px',
          borderRadius: '4px',
          fontSize: '12px',
          zIndex: 9999,
          fontFamily: 'monospace',
        }}
      >
        <div>Voice Control: {isListening ? '🎤 Listening' : '⏸️ Paused'}</div>
        {lastCommand && (
          <div>
            Last: {lastCommand.command} ({Math.round(lastCommand.confidence * 100)}%)
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {children}
      {renderVoiceControlStatus()}
    </>
  );
};

export default VoiceControlManager;