# Voice Input Integration Guide

## Overview

The React Native Web port of the 20 Questions game now includes Web Speech API integration for voice input functionality. This allows users to speak their questions and guesses instead of typing them.

## Features

### ✅ Implemented Features

1. **Hold-to-Talk Functionality**
   - Press and hold the microphone button to start speech recognition
   - Release to stop recording and send the transcript
   - Visual feedback during recording with animated microphone icon

2. **Browser Compatibility Detection**
   - Automatically detects if Web Speech API is supported
   - Graceful fallback to text-only input when voice is unavailable
   - Clear error messages for unsupported browsers

3. **Visual Feedback**
   - Animated microphone button during listening
   - Real-time transcript preview
   - Confidence score display
   - Status messages for different states (listening, error, etc.)

4. **Error Handling**
   - Comprehensive error handling for different speech recognition errors
   - User-friendly error messages
   - Automatic timeout after 10 seconds of recording

5. **Integration with Game Logic**
   - Seamless integration with existing chat interface
   - Toggle between voice and text input modes
   - Voice input respects game state (disabled when game is over)

## Usage

### For Users

1. **Enable Voice Input**: Click the "🎤 Voice" button in the chat interface
2. **Record Your Question**: Press and hold the microphone button
3. **Speak Clearly**: Say your yes/no question or guess
4. **Release to Send**: Release the button to stop recording and send your message
5. **Switch Back**: Click "⌨️ Type" to return to text input

### For Developers

#### Basic Integration

```typescript
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import VoiceInput from '../components/VoiceInput';

const MyComponent = () => {
  const handleTranscript = (transcript: string) => {
    console.log('User said:', transcript);
    // Process the transcript
  };

  return (
    <VoiceInput
      onTranscript={handleTranscript}
      disabled={false}
      placeholder="Hold to speak"
    />
  );
};
```

#### Advanced Usage with Custom Hook

```typescript
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

const MyComponent = () => {
  const {
    state,
    startListening,
    stopListening,
    resetTranscript,
    isHolding,
    startHoldToTalk,
    stopHoldToTalk,
  } = useSpeechRecognition();

  // Custom implementation using the hook
  return (
    <div>
      <p>Supported: {state.isSupported ? 'Yes' : 'No'}</p>
      <p>Listening: {state.isListening ? 'Yes' : 'No'}</p>
      <p>Transcript: {state.transcript}</p>
      <p>Error: {state.error}</p>
      <button onMouseDown={startHoldToTalk} onMouseUp={stopHoldToTalk}>
        Hold to Talk
      </button>
    </div>
  );
};
```

## Browser Support

### Supported Browsers
- ✅ Chrome (desktop and mobile)
- ✅ Edge (Chromium-based)
- ✅ Safari (iOS 14.5+, macOS Big Sur+)
- ✅ Chrome for Android

### Unsupported Browsers
- ❌ Firefox (Web Speech API not implemented)
- ❌ Internet Explorer
- ❌ Older versions of Safari

### Fallback Behavior
When speech recognition is not supported:
- Voice input button is hidden or disabled
- Clear message displayed: "Voice input not supported in this browser"
- Full functionality available through text input

## Error Handling

The implementation handles various speech recognition errors:

| Error Type | User Message | Cause |
|------------|--------------|-------|
| `no-speech` | "No speech detected. Please try again." | User didn't speak or microphone didn't pick up audio |
| `audio-capture` | "Microphone not accessible. Please check permissions." | Microphone hardware issues |
| `not-allowed` | "Microphone access denied. Please allow microphone access." | User denied microphone permissions |
| `network` | "Network error occurred during speech recognition." | Internet connectivity issues |
| `service-not-allowed` | "Speech recognition service not allowed." | Browser policy restrictions |

## Security and Privacy

### Microphone Permissions
- Browser will request microphone permission on first use
- Users can deny permission and still use text input
- No audio data is stored or transmitted to external servers
- Speech recognition is processed locally by the browser

### Data Privacy
- Speech recognition uses browser's built-in Web Speech API
- Some browsers may send audio to cloud services (Google, Apple)
- No additional third-party speech services are used
- Transcripts are only used within the game and not stored

## Testing

### Manual Testing
1. Open the game in a supported browser
2. Click the voice input toggle button
3. Grant microphone permissions when prompted
4. Test hold-to-talk functionality
5. Verify error handling by denying permissions
6. Test in unsupported browsers (Firefox) to verify fallback

### Automated Testing
Run the speech recognition test:
```javascript
// In browser console
import { testSpeechRecognition } from './src/test-speech-recognition';
testSpeechRecognition();
```

## Performance Considerations

### Optimization
- Speech recognition is only initialized when voice input is enabled
- Recognition instances are properly cleaned up to prevent memory leaks
- Automatic timeout prevents indefinite listening sessions
- Minimal impact on bundle size (uses browser native APIs)

### Best Practices
- Always provide text input as fallback
- Clear visual feedback for all states
- Proper error handling and user messaging
- Respect user preferences (allow disabling voice input)

## Future Enhancements

### Potential Improvements
- [ ] Voice activity detection for automatic start/stop
- [ ] Custom wake words or phrases
- [ ] Multiple language support
- [ ] Voice commands for game controls (give up, new game, etc.)
- [ ] Offline speech recognition (when browser support improves)

## Troubleshooting

### Common Issues

**Voice input not working:**
1. Check browser compatibility
2. Verify microphone permissions
3. Test microphone with other applications
4. Check for HTTPS requirement (some browsers require secure context)

**Poor recognition accuracy:**
1. Speak clearly and at normal pace
2. Reduce background noise
3. Use a better microphone
4. Check browser language settings

**Button not responding:**
1. Ensure JavaScript is enabled
2. Check for console errors
3. Verify React Native Web compilation
4. Test with different input methods (mouse vs touch)

## API Reference

### useSpeechRecognition Hook

```typescript
interface SpeechRecognitionState {
  isListening: boolean;      // Currently recording
  isSupported: boolean;      // Browser supports speech recognition
  transcript: string;        // Current transcript text
  error: string | null;      // Error message if any
  confidence: number;        // Recognition confidence (0-1)
}

interface SpeechRecognitionHook {
  state: SpeechRecognitionState;
  startListening: () => void;        // Start continuous listening
  stopListening: () => void;         // Stop listening
  resetTranscript: () => void;       // Clear transcript
  isHolding: boolean;                // Currently in hold-to-talk mode
  startHoldToTalk: () => void;       // Start hold-to-talk
  stopHoldToTalk: () => void;        // Stop hold-to-talk
}
```

### VoiceInput Component Props

```typescript
interface VoiceInputProps {
  onTranscript: (transcript: string) => void;  // Callback when transcript is ready
  disabled?: boolean;                          // Disable voice input
  placeholder?: string;                        // Placeholder text
}
```