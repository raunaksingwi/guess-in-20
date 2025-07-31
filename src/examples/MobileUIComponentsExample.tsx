import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useResponsive } from '../hooks/useResponsive';
import {
  MobileButton,
  MobileModal,
  MobileLoadingState,
  MobileErrorMessage,
  MobileTextInput,
} from '../components';
import { AppError, ErrorType, ErrorSeverity } from '../utils/errorHandling';

const MobileUIComponentsExample: React.FC = () => {
  const { theme } = useTheme();
  const { deviceType } = useResponsive();
  
  // State for examples
  const [showModal, setShowModal] = useState(false);
  const [showLoading, setShowLoading] = useState(false);
  const [showError, setShowError] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState('');

  const styles = createStyles(theme);

  // Example error
  const exampleError = new AppError(
    'Example error message',
    'This is an example error for demonstration purposes',
    ErrorType.COMPONENT,
    ErrorSeverity.MEDIUM,
    true,
    { component: 'MobileUIComponentsExample' }
  );

  const handleInputValidation = (text: string) => {
    setInputValue(text);
    if (text.length < 3 && text.length > 0) {
      setInputError('Input must be at least 3 characters');
    } else {
      setInputError('');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Mobile UI Components</Text>
      
      {/* Button Examples */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mobile Buttons</Text>
        <View style={styles.buttonGrid}>
          <MobileButton
            title="Primary"
            onPress={() => console.log('Primary pressed')}
            variant="primary"
            size="md"
          />
          <MobileButton
            title="Secondary"
            onPress={() => console.log('Secondary pressed')}
            variant="secondary"
            size="md"
          />
          <MobileButton
            title="Outline"
            onPress={() => console.log('Outline pressed')}
            variant="outline"
            size="md"
          />
          <MobileButton
            title="Danger"
            onPress={() => console.log('Danger pressed')}
            variant="danger"
            size="md"
          />
          <MobileButton
            title="Success"
            onPress={() => console.log('Success pressed')}
            variant="success"
            size="md"
          />
          <MobileButton
            title="Floating"
            onPress={() => console.log('Floating pressed')}
            variant="floating"
            size="lg"
            shape="circle"
            icon={<Text style={{ color: 'white', fontSize: 20 }}>+</Text>}
          />
        </View>
        
        <View style={styles.buttonRow}>
          <MobileButton
            title="Show Modal"
            onPress={() => setShowModal(true)}
            variant="primary"
            fullWidth
          />
        </View>
        
        <View style={styles.buttonRow}>
          <MobileButton
            title="Show Loading"
            onPress={() => {
              setShowLoading(true);
              setTimeout(() => setShowLoading(false), 3000);
            }}
            variant="secondary"
            fullWidth
          />
        </View>
        
        <View style={styles.buttonRow}>
          <MobileButton
            title="Show Error"
            onPress={() => setShowError(true)}
            variant="outline"
            fullWidth
          />
        </View>
      </View>

      {/* Input Examples */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mobile Text Input</Text>
        <MobileTextInput
          label="Example Input"
          placeholder="Enter some text..."
          value={inputValue}
          onChangeText={handleInputValidation}
          helperText="This is helper text"
          errorText={inputError}
          variant="outlined"
          size="md"
          showCharacterCount
          maxLength={50}
          clearButtonMode="while-editing"
        />
        
        <MobileTextInput
          label="Email Input"
          placeholder="Enter your email"
          value=""
          onChangeText={() => {}}
          keyboardType="email-address"
          variant="filled"
          size="md"
          leftIcon={<Text>📧</Text>}
        />
      </View>

      {/* Loading Examples */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Loading States</Text>
        <View style={styles.loadingGrid}>
          <View style={styles.loadingItem}>
            <Text style={styles.loadingLabel}>Dots</Text>
            <MobileLoadingState variant="dots" size="md" />
          </View>
          <View style={styles.loadingItem}>
            <Text style={styles.loadingLabel}>Spinner</Text>
            <MobileLoadingState variant="spinner" size="md" />
          </View>
          <View style={styles.loadingItem}>
            <Text style={styles.loadingLabel}>Pulse</Text>
            <MobileLoadingState variant="pulse" size="md" />
          </View>
          <View style={styles.loadingItem}>
            <Text style={styles.loadingLabel}>Inline</Text>
            <MobileLoadingState variant="inline" size="sm" message="Loading..." />
          </View>
        </View>
      </View>

      {/* Modal */}
      <MobileModal
        visible={showModal}
        title="Example Modal"
        message="This is an example of a mobile-optimized modal component."
        subMessage="It adapts to different screen sizes and provides native-like interactions."
        confirmText="Got it"
        cancelText="Cancel"
        onConfirm={() => setShowModal(false)}
        onCancel={() => setShowModal(false)}
        variant={deviceType.isPhone ? 'bottom-sheet' : 'center'}
      />

      {/* Loading Overlay */}
      {showLoading && (
        <MobileLoadingState
          variant="dots"
          size="lg"
          message="Loading example..."
          subMessage="Please wait while we demonstrate the loading state"
          fullScreen
          overlay
        />
      )}

      {/* Error Message */}
      {showError && (
        <MobileErrorMessage
          error={exampleError}
          variant="toast"
          position="top"
          onRetry={() => console.log('Retry pressed')}
          onDismiss={() => setShowError(false)}
          autoHide
          autoHideDelay={5000}
        />
      )}
    </ScrollView>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  content: {
    padding: theme.spacing[4],
    paddingBottom: theme.spacing[8],
  },
  title: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: theme.spacing[6],
  },
  section: {
    marginBottom: theme.spacing[8],
  },
  sectionTitle: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[4],
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[3],
    marginBottom: theme.spacing[4],
  },
  buttonRow: {
    marginBottom: theme.spacing[3],
  },
  loadingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[4],
  },
  loadingItem: {
    alignItems: 'center',
    minWidth: 80,
  },
  loadingLabel: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[2],
  },
});

export default MobileUIComponentsExample;