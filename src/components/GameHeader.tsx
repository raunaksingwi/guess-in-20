import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { theme, text, spacing, flex } from '../styles';
import { useAudioEffects } from '../hooks/useAudioEffects';
import { useResponsive } from '../hooks/useResponsive';
import { useTheme } from '../contexts/ThemeContext';
import { useSafeArea } from '../contexts/SafeAreaContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { SpeakerIcon, SpeakerOffIcon, ChevronRightIcon } from './icons';
import TouchOptimizedButton from './TouchOptimizedButton';
import { touchableStyles, accessibilityHelpers } from '../utils/touchUtils';
import { MobileLayoutUtils, touchTargets } from '../utils/mobileLayout';
import { mobileStyles, mobileTypography } from '../styles/mobileFirst';
import {
  createProgressAnimation,
  createButtonPressAnimation,
  createFadeAnimation,
  createScaleAnimation,
  AnimationPresets
} from '../utils/animations';

interface GameHeaderProps {
  questionsUsed: number;
  maxQuestions: number;
  onGiveUp: () => void;
  disabled?: boolean;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  // Mobile-first enhancements
  autoCollapse?: boolean; // Auto-collapse on small screens
  showProgressPercentage?: boolean; // Show/hide percentage
  compactMode?: boolean; // Force compact mode
}

const GameHeader: React.FC<GameHeaderProps> = ({
  questionsUsed,
  maxQuestions,
  onGiveUp,
  disabled = false,
  isCollapsed = false,
  onToggleCollapse,
  autoCollapse = true,
  showProgressPercentage = true,
  compactMode = false,
}) => {
  const { playEffect } = useAudioEffects();
  const { deviceType, responsiveSpacing, wp } = useResponsive();
  const { theme: currentTheme } = useTheme();
  const { settings: audioSettings, toggleEnabled: toggleAudio } = useAudioEffects();
  const { insets, isMobile, isKeyboardVisible } = useSafeArea();
  const { settings: accessibilitySettings, getAccessibilityProps, announceToScreenReader } = useAccessibility();

  const progressPercentage = (questionsUsed / maxQuestions) * 100;
  const questionsRemaining = maxQuestions - questionsUsed;

  // Enhanced mobile detection and screen size awareness
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const isVerySmallScreen = screenWidth < 360; // iPhone SE and similar
  const isLandscape = screenWidth > screenHeight;
  const shouldAutoCollapse = autoCollapse && (isKeyboardVisible || isVerySmallScreen || isLandscape);
  const effectiveIsCollapsed = compactMode || shouldAutoCollapse || isCollapsed;

  // Animation values
  const progressWidth = useRef(new Animated.Value(0)).current;
  const giveUpButtonScale = useRef(new Animated.Value(1)).current;
  const counterPulse = useRef(new Animated.Value(1)).current;
  const collapseAnimation = useRef(new Animated.Value(isCollapsed ? 0 : 1)).current;
  const chevronRotation = useRef(new Animated.Value(isCollapsed ? 0 : 1)).current;

  // Animate progress bar when questionsUsed changes
  useEffect(() => {
    createProgressAnimation(progressWidth, progressPercentage, AnimationPresets.timing.slow).start();
  }, [questionsUsed, progressPercentage, progressWidth]);

  // Animate collapse/expand
  useEffect(() => {
    Animated.parallel([
      Animated.timing(collapseAnimation, {
        toValue: isCollapsed ? 0 : 1,
        duration: 300,
        useNativeDriver: false,
      }),
      Animated.timing(chevronRotation, {
        toValue: isCollapsed ? 0 : 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isCollapsed, collapseAnimation, chevronRotation]);

  // Pulse animation for counter when questions are running low
  useEffect(() => {
    if (questionsRemaining <= 5 && questionsRemaining > 0) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(counterPulse, {
            toValue: 1.1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(counterPulse, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();
      return () => pulseAnimation.stop();
    } else {
      counterPulse.setValue(1);
    }
  }, [questionsRemaining, counterPulse]);

  const handleGiveUpPress = () => {
    createButtonPressAnimation(giveUpButtonScale).start();
    playEffect('button_click');
    
    // Announce action to screen reader
    if (accessibilitySettings.announceChanges) {
      announceToScreenReader('Giving up game, revealing answer', 'assertive');
    }
    
    onGiveUp();
  };

  const handleAudioToggle = () => {
    playEffect('button_click');
    
    // Announce audio state change
    if (accessibilitySettings.announceChanges) {
      const newState = audioSettings.enabled ? 'disabled' : 'enabled';
      announceToScreenReader(`Audio ${newState}`, 'polite');
    }
    
    toggleAudio();
  };

  const handleToggleCollapse = () => {
    if (onToggleCollapse) {
      playEffect('button_click');
      
      // Announce collapse state change
      if (accessibilitySettings.announceChanges) {
        const newState = effectiveIsCollapsed ? 'expanded' : 'collapsed';
        announceToScreenReader(`Header ${newState}`, 'polite');
      }
      
      onToggleCollapse();
    }
  };

  // Enhanced mobile-first responsive styles
  const headerPadding = isMobile 
    ? (isVerySmallScreen ? MobileLayoutUtils.getMobileSpacing('xs') : MobileLayoutUtils.getMobileSpacing('sm'))
    : responsiveSpacing({
        xs: theme.spacing[3],
        sm: theme.spacing[4],
        md: theme.spacing[5],
      });

  // Dynamic header heights based on screen size and context
  const getHeaderHeight = () => {
    if (compactMode) return 40;
    if (isVerySmallScreen) return 48;
    if (isMobile) return 56;
    return 64;
  };

  const getCollapsedHeight = () => {
    if (compactMode) return 32;
    if (isVerySmallScreen) return 36;
    if (isMobile) return 44;
    return 48;
  };

  const headerHeight = getHeaderHeight();
  const collapsedHeight = getCollapsedHeight();

  // Dynamic styles using current theme with enhanced mobile detection
  const styles = createStyles(currentTheme, isMobile, isKeyboardVisible, isVerySmallScreen);

  return (
    <View style={[
      styles.container,
      {
        paddingTop: insets.top,
        paddingHorizontal: headerPadding,
        height: effectiveIsCollapsed ? collapsedHeight + insets.top : headerHeight + insets.top,
      }
    ]}>
      {/* Always visible compact header row */}
      <View style={styles.compactHeader}>
        {/* Left side - Question counter and progress */}
        <View style={styles.compactLeft}>
          <Animated.View style={[
            styles.compactCounter,
            { transform: [{ scale: counterPulse }] }
          ]}>
            <Text style={[
              styles.compactCounterText,
              questionsRemaining <= 3 && { color: currentTheme.colors.error[600] }
            ]}>
              {isVerySmallScreen ? `${questionsUsed}/${maxQuestions}` : `${questionsUsed} / ${maxQuestions}`}
            </Text>
          </Animated.View>
          
          {/* Compact progress bar - enhanced for mobile */}
          <View style={styles.compactProgressContainer}>
            <View style={styles.compactProgressTrack}>
              <Animated.View
                style={[
                  styles.compactProgressBar,
                  {
                    width: progressWidth.interpolate({
                      inputRange: [0, 100],
                      outputRange: ['0%', '100%'],
                      extrapolate: 'clamp',
                    }),
                    backgroundColor: progressPercentage >= 90
                      ? currentTheme.colors.error[500]
                      : progressPercentage >= 70
                      ? currentTheme.colors.warning[500]
                      : progressPercentage >= 40
                      ? currentTheme.colors.primary[500]
                      : currentTheme.colors.accent[500],
                  }
                ]}
              />
            </View>
            {/* Show percentage only if not collapsed and enabled */}
            {!effectiveIsCollapsed && showProgressPercentage && !isVerySmallScreen && (
              <Text style={styles.compactProgressText}>
                {Math.round(progressPercentage)}%
              </Text>
            )}
          </View>
        </View>

        {/* Right side - Action buttons with enhanced mobile optimization */}
        <View style={styles.compactRight}>
          {/* Audio Toggle Button - Enhanced for mobile */}
          <TouchableOpacity
            style={[
              styles.compactAudioButton,
              isVerySmallScreen && styles.compactAudioButtonSmall
            ]}
            onPress={handleAudioToggle}
            activeOpacity={0.7}
            {...getAccessibilityProps('button', {
              label: 'Toggle audio',
              hint: `Turn ${audioSettings.enabled ? 'off' : 'on'} audio effects`,
              state: {
                selected: audioSettings.enabled,
              },
            })}
          >
            {audioSettings.enabled ? (
              <SpeakerIcon 
                size={isVerySmallScreen ? 16 : isMobile ? 18 : 20} 
                color={currentTheme.colors.text.secondary} 
              />
            ) : (
              <SpeakerOffIcon 
                size={isVerySmallScreen ? 16 : isMobile ? 18 : 20} 
                color={currentTheme.colors.text.secondary} 
              />
            )}
          </TouchableOpacity>

          {/* Give Up Button - Enhanced mobile optimization */}
          {isMobile ? (
            <TouchOptimizedButton
              title={isVerySmallScreen ? "Quit" : "Give Up"}
              onPress={handleGiveUpPress}
              variant="danger"
              size={isVerySmallScreen ? "sm" : "md"}
              disabled={disabled}
              style={isVerySmallScreen 
                ? { ...styles.mobileGiveUpButton, ...styles.mobileGiveUpButtonSmall }
                : styles.mobileGiveUpButton
              }
              textStyle={isVerySmallScreen 
                ? { ...styles.mobileGiveUpButtonText, ...styles.mobileGiveUpButtonTextSmall }
                : styles.mobileGiveUpButtonText
              }
              accessibilityLabel="Give up"
              accessibilityHint="End the current game and reveal the answer"
              touchFeedback="medium"
              debounceMs={300}
            />
          ) : (
            <Animated.View style={{ transform: [{ scale: giveUpButtonScale }] }}>
              <TouchableOpacity
                style={[
                  styles.giveUpButton,
                  disabled && styles.giveUpButtonDisabled,
                ]}
                onPress={handleGiveUpPress}
                disabled={disabled}
                activeOpacity={0.8}
                {...getAccessibilityProps('button', {
                  label: 'Give up',
                  hint: 'End the current game and reveal the answer',
                  state: {
                    disabled: disabled,
                  },
                })}
              >
                <Text style={[
                  styles.giveUpButtonText,
                  disabled && styles.giveUpButtonTextDisabled,
                ]}>
                  Give Up
                </Text>
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Collapse toggle button - Enhanced for mobile with auto-collapse awareness */}
          {isMobile && onToggleCollapse && !shouldAutoCollapse && (
            <TouchableOpacity
              style={[
                styles.collapseButton,
                isVerySmallScreen && styles.collapseButtonSmall
              ]}
              onPress={handleToggleCollapse}
              activeOpacity={0.7}
              {...getAccessibilityProps('button', {
                label: effectiveIsCollapsed ? 'Expand header' : 'Collapse header',
                hint: effectiveIsCollapsed ? 'Show detailed progress information' : 'Hide detailed progress information',
                state: {
                  expanded: !effectiveIsCollapsed,
                },
              })}
            >
              <Animated.View
                style={{
                  transform: [{
                    rotate: chevronRotation.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['90deg', '270deg'],
                    })
                  }]
                }}
              >
                <ChevronRightIcon 
                  size={isVerySmallScreen ? 14 : 16} 
                  color={currentTheme.colors.text.secondary} 
                />
              </Animated.View>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Expandable detailed section - Enhanced with better mobile handling */}
      {!effectiveIsCollapsed && (
        <Animated.View
          style={[
            styles.expandedContent,
            {
              opacity: collapseAnimation,
              height: collapseAnimation.interpolate({
                inputRange: [0, 1],
                outputRange: [0, isVerySmallScreen ? 32 : isMobile ? 40 : 48],
              }),
            }
          ]}
        >
          <View style={styles.expandedRow}>
            <Text style={[
              styles.progressLabel,
              questionsRemaining <= 3 && { color: currentTheme.colors.error[600] },
              isVerySmallScreen && styles.progressLabelSmall
            ]}>
              {questionsRemaining === 0 ? 'No questions left' : 
               questionsRemaining === 1 ? '1 question left' : 
               `${questionsRemaining} questions left`}
            </Text>
            
            {/* Additional mobile-friendly progress info */}
            {!isVerySmallScreen && showProgressPercentage && (
              <Text style={[
                styles.progressPercentage,
                questionsRemaining <= 3 && { color: currentTheme.colors.error[600] }
              ]}>
                {Math.round(progressPercentage)}% used
              </Text>
            )}
          </View>
        </Animated.View>
      )}
    </View>
  );
};

const createStyles = (theme: any, isMobile: boolean, isKeyboardVisible: boolean, isVerySmallScreen?: boolean) => StyleSheet.create({
  container: {
    // Glass morphism effect for modern native feel  
    backgroundColor: isMobile 
      ? 'rgba(255, 255, 255, 0.85)' // Semi-transparent for glass effect
      : theme.colors.background.elevated,
    backdropFilter: isMobile ? 'blur(20px)' : 'none',
    borderBottomWidth: 0, // Remove border for cleaner look
    position: 'sticky',
    top: 0,
    zIndex: theme.zIndex.sticky,
    // Enhanced shadow for floating effect
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isMobile ? 0.08 : 0.06,
    shadowRadius: 12,
    elevation: isMobile ? 8 : 4,
  },

  // Compact header row (always visible) - Enhanced for mobile-first
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: isVerySmallScreen ? 36 : isMobile ? 44 : 48,
    paddingVertical: isVerySmallScreen 
      ? MobileLayoutUtils.getMobileSpacing('xs') / 2 
      : MobileLayoutUtils.getMobileSpacing('xs'),
  },

  compactLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: isVerySmallScreen 
      ? MobileLayoutUtils.getMobileSpacing('xs') 
      : isMobile ? MobileLayoutUtils.getMobileSpacing('sm') : theme.spacing[3],
  },

  compactRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: isVerySmallScreen 
      ? MobileLayoutUtils.getMobileSpacing('xs') / 2
      : isMobile ? MobileLayoutUtils.getMobileSpacing('xs') : theme.spacing[3],
  },

  // Compact counter - Enhanced for mobile-first
  compactCounter: {
    minWidth: isVerySmallScreen ? 32 : isMobile ? 40 : 48,
  },

  compactCounterText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: isVerySmallScreen 
      ? MobileLayoutUtils.getMobileFontSize('sm')
      : isMobile ? MobileLayoutUtils.getMobileFontSize('base') : theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    textAlign: 'left',
  },

  // Compact progress bar - Enhanced for mobile-first
  compactProgressContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: isVerySmallScreen 
      ? MobileLayoutUtils.getMobileSpacing('xs') / 2
      : isMobile ? MobileLayoutUtils.getMobileSpacing('xs') : theme.spacing[2],
    maxWidth: isVerySmallScreen ? 80 : isMobile ? 120 : 160,
  },

  compactProgressTrack: {
    flex: 1,
    height: isVerySmallScreen ? 3 : isMobile ? 4 : 6,
    backgroundColor: theme.colors.neutral[200],
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    // Enhanced visual feedback for mobile
    ...(isMobile && {
      borderWidth: 0.5,
      borderColor: theme.colors.neutral[300],
    }),
  },

  compactProgressBar: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
  },

  compactProgressText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: isVerySmallScreen 
      ? MobileLayoutUtils.getMobileFontSize('xs') - 1
      : isMobile ? MobileLayoutUtils.getMobileFontSize('xs') : theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.tertiary,
    minWidth: isVerySmallScreen ? 20 : isMobile ? 24 : 32,
    textAlign: 'right',
  },

  // Compact audio button - Enhanced for mobile-first
  compactAudioButton: {
    width: touchTargets.minimum,
    height: touchTargets.minimum,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.background.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    alignItems: 'center',
    justifyContent: 'center',
    ...(isMobile ? theme.shadows.xs : theme.shadows.sm),
  },

  compactAudioButtonSmall: {
    width: touchTargets.minimum - 8,
    height: touchTargets.minimum - 8,
    borderRadius: theme.borderRadius.md,
  },

  // Mobile give up button styles - Enhanced for mobile-first
  mobileGiveUpButton: {
    minHeight: touchTargets.minimum,
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('sm'),
  },

  mobileGiveUpButtonSmall: {
    minHeight: touchTargets.minimum - 8,
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('xs'),
  },

  mobileGiveUpButtonText: {
    fontSize: MobileLayoutUtils.getMobileFontSize('sm'),
  },

  mobileGiveUpButtonTextSmall: {
    fontSize: MobileLayoutUtils.getMobileFontSize('xs'),
  },

  // Desktop give up button (fallback)
  giveUpButton: {
    backgroundColor: theme.colors.error[500],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
    minHeight: touchTargets.minimum,
    ...theme.shadows.sm,
  },

  giveUpButtonDisabled: {
    backgroundColor: theme.colors.neutral[300],
    opacity: 0.6,
  },

  giveUpButtonText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.inverse,
  },

  giveUpButtonTextDisabled: {
    color: theme.colors.text.tertiary,
  },

  // Collapse button - Enhanced for mobile-first
  collapseButton: {
    width: touchTargets.minimum,
    height: touchTargets.minimum,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },

  collapseButtonSmall: {
    width: touchTargets.minimum - 8,
    height: touchTargets.minimum - 8,
    borderRadius: theme.borderRadius.md,
  },

  // Expandable content - Enhanced for mobile-first
  expandedContent: {
    overflow: 'hidden',
    justifyContent: 'center',
    paddingHorizontal: isVerySmallScreen 
      ? MobileLayoutUtils.getMobileSpacing('xs') / 2
      : isMobile ? MobileLayoutUtils.getMobileSpacing('xs') : theme.spacing[2],
  },

  expandedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  progressLabel: {
    fontFamily: theme.typography.fontFamily,
    fontSize: isVerySmallScreen 
      ? MobileLayoutUtils.getMobileFontSize('xs')
      : isMobile ? MobileLayoutUtils.getMobileFontSize('sm') : theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.secondary,
    textAlign: 'left',
    flex: 1,
  },

  progressLabelSmall: {
    fontSize: MobileLayoutUtils.getMobileFontSize('xs') - 1,
  },

  progressPercentage: {
    fontFamily: theme.typography.fontFamily,
    fontSize: MobileLayoutUtils.getMobileFontSize('xs'),
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.text.tertiary,
    textAlign: 'right',
  },
});

export default GameHeader;