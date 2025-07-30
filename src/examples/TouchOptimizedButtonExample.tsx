import React from 'react';
import { View, StyleSheet } from 'react-native';
import { TouchOptimizedButton } from '../components';

const TouchOptimizedButtonExample: React.FC = () => {
  const handlePress = () => {
    console.log('Button pressed!');
  };

  const handleLongPress = () => {
    console.log('Button long pressed!');
  };

  return (
    <View style={styles.container}>
      {/* Basic touch-optimized button */}
      <TouchOptimizedButton
        title="Basic Button"
        onPress={handlePress}
        style={styles.button}
      />

      {/* Button with enhanced touch feedback */}
      <TouchOptimizedButton
        title="Heavy Feedback"
        onPress={handlePress}
        touchFeedback="heavy"
        hapticFeedback={true}
        style={styles.button}
      />

      {/* Button with long press support */}
      <TouchOptimizedButton
        title="Long Press Enabled"
        onPress={handlePress}
        onLongPress={handleLongPress}
        longPressEnabled={true}
        longPressDelay={500}
        touchFeedback="medium"
        style={styles.button}
      />

      {/* Button with double press prevention */}
      <TouchOptimizedButton
        title="Double Press Protected"
        onPress={handlePress}
        preventDoublePress={true}
        debounceMs={500}
        touchFeedback="light"
        style={styles.button}
      />

      {/* Different sizes demonstrating 44px minimum touch targets */}
      <TouchOptimizedButton
        title="Small (44px min)"
        onPress={handlePress}
        size="sm"
        variant="secondary"
        style={styles.button}
      />

      <TouchOptimizedButton
        title="Large Touch Target"
        onPress={handlePress}
        size="lg"
        variant="primary"
        style={styles.button}
      />

      {/* Disabled button */}
      <TouchOptimizedButton
        title="Disabled Button"
        onPress={handlePress}
        disabled={true}
        style={styles.button}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 16,
    justifyContent: 'center',
  },
  button: {
    marginVertical: 4,
  },
});

export default TouchOptimizedButtonExample;