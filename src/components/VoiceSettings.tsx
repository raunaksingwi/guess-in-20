import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { VoiceSettings as VoiceSettingsType, TextToSpeechState } from '../hooks/useTextToSpeech';
import { theme, text, spacing } from '../styles';

interface VoiceSettingsProps {
  visible: boolean;
  onClose: () => void;
  settings: VoiceSettingsType;
  state: TextToSpeechState;
  availableVoices: SpeechSynthesisVoice[];
  onUpdateSettings: (settings: Partial<VoiceSettingsType>) => void;
  onTestVoice: () => void;
}

const VoiceSettings: React.FC<VoiceSettingsProps> = ({
  visible,
  onClose,
  settings,
  state,
  availableVoices,
  onUpdateSettings,
  onTestVoice,
}) => {
  const handleRateChange = (direction: 'up' | 'down') => {
    const step = 0.1;
    const newRate = direction === 'up'
      ? Math.min(2.0, settings.rate + step)
      : Math.max(0.1, settings.rate - step);
    onUpdateSettings({ rate: Math.round(newRate * 10) / 10 });
  };

  const handlePitchChange = (direction: 'up' | 'down') => {
    const step = 0.1;
    const newPitch = direction === 'up'
      ? Math.min(2.0, settings.pitch + step)
      : Math.max(0.1, settings.pitch - step);
    onUpdateSettings({ pitch: Math.round(newPitch * 10) / 10 });
  };

  const handleVolumeChange = (direction: 'up' | 'down') => {
    const step = 0.1;
    const newVolume = direction === 'up'
      ? Math.min(1.0, settings.volume + step)
      : Math.max(0.1, settings.volume - step);
    onUpdateSettings({ volume: Math.round(newVolume * 10) / 10 });
  };

  const handleVoiceSelect = (voiceURI: string) => {
    onUpdateSettings({ voiceURI });
  };

  const toggleAutoSpeak = () => {
    onUpdateSettings({ autoSpeak: !settings.autoSpeak });
  };

  const resetToDefaults = () => {
    onUpdateSettings({
      rate: 0.9,
      pitch: 1.0,
      volume: 1.0,
      autoSpeak: true,
    });
  };

  const renderSliderControl = (
    label: string,
    value: number,
    onIncrease: () => void,
    onDecrease: () => void,
    min: number,
    max: number,
    unit: string = ''
  ) => (
    <View style={styles.controlGroup}>
      <Text style={[text.sm, text.medium, styles.controlLabel]}>{label}</Text>
      <View style={styles.sliderContainer}>
        <TouchableOpacity
          style={[styles.sliderButton, value <= min && styles.sliderButtonDisabled]}
          onPress={onDecrease}
          disabled={value <= min}
          activeOpacity={0.7}
        >
          <Text style={[styles.sliderButtonText, value <= min && styles.sliderButtonTextDisabled]}>
            −
          </Text>
        </TouchableOpacity>

        <View style={styles.valueContainer}>
          <Text style={[text.base, text.medium, styles.valueText]}>
            {value.toFixed(1)}{unit}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.sliderButton, value >= max && styles.sliderButtonDisabled]}
          onPress={onIncrease}
          disabled={value >= max}
          activeOpacity={0.7}
        >
          <Text style={[styles.sliderButtonText, value >= max && styles.sliderButtonTextDisabled]}>
            +
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[text.xl, text.medium, styles.title]}>Voice Settings</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Text style={[text.lg, styles.closeButtonText]}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Support Status */}
          <View style={styles.statusContainer}>
            <View style={[
              styles.statusIndicator,
              { backgroundColor: state.isSupported ? theme.colors.success[500] : theme.colors.error[500] }
            ]} />
            <Text style={[text.sm, styles.statusText]}>
              Text-to-speech is {state.isSupported ? 'supported' : 'not supported'}
            </Text>
          </View>

          {state.error && (
            <View style={styles.errorContainer}>
              <Text style={[text.sm, styles.errorText]}>{state.error}</Text>
            </View>
          )}

          {state.isSupported && (
            <>
              {/* Auto-speak Toggle */}
              <View style={styles.section}>
                <Text style={[text.lg, text.medium, styles.sectionTitle]}>General</Text>

                <TouchableOpacity
                  style={styles.toggleContainer}
                  onPress={toggleAutoSpeak}
                  activeOpacity={0.7}
                >
                  <View style={styles.toggleInfo}>
                    <Text style={[text.base, text.medium, styles.toggleLabel]}>
                      Auto-speak AI responses
                    </Text>
                    <Text style={[text.sm, styles.toggleDescription]}>
                      Automatically read AI responses aloud
                    </Text>
                  </View>
                  <View style={[
                    styles.toggle,
                    settings.autoSpeak && styles.toggleActive
                  ]}>
                    <View style={[
                      styles.toggleThumb,
                      settings.autoSpeak && styles.toggleThumbActive
                    ]} />
                  </View>
                </TouchableOpacity>
              </View>

              {/* Voice Controls */}
              <View style={styles.section}>
                <Text style={[text.lg, text.medium, styles.sectionTitle]}>Voice Controls</Text>

                {renderSliderControl(
                  'Speed',
                  settings.rate,
                  () => handleRateChange('up'),
                  () => handleRateChange('down'),
                  0.1,
                  2.0,
                  'x'
                )}

                {renderSliderControl(
                  'Pitch',
                  settings.pitch,
                  () => handlePitchChange('up'),
                  () => handlePitchChange('down'),
                  0.1,
                  2.0,
                  'x'
                )}

                {renderSliderControl(
                  'Volume',
                  settings.volume,
                  () => handleVolumeChange('up'),
                  () => handleVolumeChange('down'),
                  0.1,
                  1.0,
                  ''
                )}
              </View>

              {/* Voice Selection */}
              {availableVoices.length > 0 && (
                <View style={styles.section}>
                  <Text style={[text.lg, text.medium, styles.sectionTitle]}>Voice Selection</Text>

                  <ScrollView style={styles.voiceList} nestedScrollEnabled>
                    {availableVoices.map((voice) => (
                      <TouchableOpacity
                        key={voice.voiceURI}
                        style={[
                          styles.voiceItem,
                          settings.voiceURI === voice.voiceURI && styles.voiceItemSelected
                        ]}
                        onPress={() => handleVoiceSelect(voice.voiceURI)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.voiceInfo}>
                          <Text style={[
                            text.base,
                            text.medium,
                            styles.voiceName,
                            settings.voiceURI === voice.voiceURI && styles.voiceNameSelected
                          ]}>
                            {voice.name}
                          </Text>
                          <Text style={[
                            text.sm,
                            styles.voiceDetails,
                            settings.voiceURI === voice.voiceURI && styles.voiceDetailsSelected
                          ]}>
                            {voice.lang} • {voice.localService ? 'Local' : 'Network'}
                          </Text>
                        </View>
                        {settings.voiceURI === voice.voiceURI && (
                          <View style={styles.selectedIndicator}>
                            <Text style={styles.selectedIndicatorText}>✓</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Test and Reset */}
              <View style={styles.section}>
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.testButton]}
                    onPress={onTestVoice}
                    disabled={state.isSpeaking}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      text.base,
                      text.medium,
                      styles.testButtonText,
                      state.isSpeaking && styles.testButtonTextDisabled
                    ]}>
                      {state.isSpeaking ? 'Speaking...' : 'Test Voice'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.resetButton]}
                    onPress={resetToDefaults}
                    activeOpacity={0.7}
                  >
                    <Text style={[text.base, text.medium, styles.resetButtonText]}>
                      Reset to Defaults
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    ...theme.shadows.sm,
  },
  title: {
    color: theme.colors.text.primary,
  },
  closeButton: {
    padding: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.neutral[100],
  },
  closeButtonText: {
    color: theme.colors.text.secondary,
  },

  // Content
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing[4],
  },

  // Status
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing[3],
    marginBottom: theme.spacing[2],
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: theme.spacing[2],
  },
  statusText: {
    color: theme.colors.text.secondary,
  },

  // Error
  errorContainer: {
    backgroundColor: theme.colors.error[50],
    borderColor: theme.colors.error[200],
    borderWidth: 1,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing[3],
    marginBottom: theme.spacing[4],
  },
  errorText: {
    color: theme.colors.error[700],
  },

  // Sections
  section: {
    marginBottom: theme.spacing[6],
  },
  sectionTitle: {
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[3],
  },

  // Toggle
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
  },
  toggleInfo: {
    flex: 1,
    marginRight: theme.spacing[3],
  },
  toggleLabel: {
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[1],
  },
  toggleDescription: {
    color: theme.colors.text.secondary,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.neutral[300],
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: theme.colors.primary[500],
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.background.primary,
    ...theme.shadows.sm,
  },
  toggleThumbActive: {
    transform: [{ translateX: 20 }],
  },

  // Controls
  controlGroup: {
    marginBottom: theme.spacing[4],
  },
  controlLabel: {
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[2],
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing[2],
  },
  sliderButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.sm,
  },
  sliderButtonDisabled: {
    backgroundColor: theme.colors.neutral[300],
  },
  sliderButtonText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.bold,
  },
  sliderButtonTextDisabled: {
    color: theme.colors.text.tertiary,
  },
  valueContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: theme.spacing[3],
  },
  valueText: {
    color: theme.colors.text.primary,
  },

  // Voice List
  voiceList: {
    maxHeight: 200,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
  },
  voiceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  voiceItemSelected: {
    backgroundColor: theme.colors.primary[50],
  },
  voiceInfo: {
    flex: 1,
  },
  voiceName: {
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[1],
  },
  voiceNameSelected: {
    color: theme.colors.primary[700],
  },
  voiceDetails: {
    color: theme.colors.text.secondary,
  },
  voiceDetailsSelected: {
    color: theme.colors.primary[600],
  },
  selectedIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedIndicatorText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.bold,
  },

  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    gap: theme.spacing[3],
  },
  actionButton: {
    flex: 1,
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  testButton: {
    backgroundColor: theme.colors.primary[600],
  },
  testButtonText: {
    color: theme.colors.text.inverse,
  },
  testButtonTextDisabled: {
    color: theme.colors.text.tertiary,
  },
  resetButton: {
    backgroundColor: theme.colors.neutral[100],
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
  },
  resetButtonText: {
    color: theme.colors.text.primary,
  },
});

export default VoiceSettings;