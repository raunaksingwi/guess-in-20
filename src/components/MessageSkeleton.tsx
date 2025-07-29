import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface MessageSkeletonProps {
  isVisible?: boolean;
  numberOfLines?: number;
}

const MessageSkeleton: React.FC<MessageSkeletonProps> = ({ 
  isVisible = true,
  numberOfLines = 2 
}) => {
  const { theme } = useTheme();
  const shimmerAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isVisible) {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(shimmerAnimation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(shimmerAnimation, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
      return () => animation.stop();
    }
  }, [isVisible, shimmerAnimation]);

  const shimmerOpacity = shimmerAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  if (!isVisible) return null;

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      {/* AI Avatar */}
      <View style={styles.avatarContainer}>
        <Animated.View style={[styles.avatar, { opacity: shimmerOpacity }]} />
      </View>

      {/* Message Content */}
      <View style={styles.messageContent}>
        {/* Message Header */}
        <View style={styles.messageHeader}>
          <Animated.View style={[styles.labelSkeleton, { opacity: shimmerOpacity }]} />
        </View>

        {/* Message Lines */}
        <View style={styles.messageLines}>
          {Array.from({ length: numberOfLines }).map((_, index) => (
            <Animated.View
              key={index}
              style={[
                styles.lineSkeleton,
                index === numberOfLines - 1 && styles.lastLineSkeleton,
                { opacity: shimmerOpacity }
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    gap: theme.spacing[3],
  },

  avatarContainer: {
    alignItems: 'center',
    paddingTop: theme.spacing[1],
  },

  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.neutral[200],
  },

  messageContent: {
    flex: 1,
    gap: theme.spacing[2],
  },

  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  labelSkeleton: {
    width: 80,
    height: 14,
    backgroundColor: theme.colors.neutral[200],
    borderRadius: theme.borderRadius.sm,
  },

  messageLines: {
    backgroundColor: theme.colors.background.elevated,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    padding: theme.spacing[4],
    gap: theme.spacing[2],
  },

  lineSkeleton: {
    height: 16,
    backgroundColor: theme.colors.neutral[200],
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing[1],
  },

  lastLineSkeleton: {
    width: '75%', // Last line is typically shorter
    marginBottom: 0,
  },
});

export default MessageSkeleton;