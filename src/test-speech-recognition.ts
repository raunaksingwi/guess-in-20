// Test script to verify speech recognition functionality
// This can be run in the browser console to test the Web Speech API integration

export const testSpeechRecognition = () => {
  console.log('Testing Speech Recognition API...');

  // Check if speech recognition is supported
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.error('❌ Speech Recognition not supported in this browser');
    return false;
  }

  console.log('✅ Speech Recognition API is available');

  try {
    // Create a test recognition instance
    const recognition = new SpeechRecognition();

    // Configure recognition
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    console.log('✅ Speech Recognition instance created successfully');

    // Test event handlers
    recognition.onstart = () => {
      console.log('🎤 Speech recognition started');
    };

    recognition.onresult = (event) => {
      console.log('📝 Speech recognition result received:', event);

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0].transcript;
        const confidence = result[0].confidence;

        console.log(`Transcript: "${transcript}" (confidence: ${confidence})`);

        if (result.isFinal) {
          console.log('✅ Final result received');
        }
      }
    };

    recognition.onerror = (event) => {
      console.error('❌ Speech recognition error:', event.error, event.message);
    };

    recognition.onend = () => {
      console.log('🔇 Speech recognition ended');
    };

    console.log('✅ Event handlers configured');
    console.log('🎯 Test completed successfully - Speech Recognition is ready to use');

    return true;

  } catch (error) {
    console.error('❌ Error creating Speech Recognition instance:', error);
    return false;
  }
};

// Auto-run test when this module is imported
if (typeof window !== 'undefined') {
  testSpeechRecognition();
}