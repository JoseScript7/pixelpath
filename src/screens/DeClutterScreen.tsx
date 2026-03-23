import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Animated,
  Dimensions,
  PanResponder,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows, typography } from '../theme/theme';
import { useStore } from '../store/store';

const { width } = Dimensions.get('window');
const IMAGE_HEIGHT = 300;

export default function DeClutterScreen({ navigation, route }: any) {
  const [sliderPosition, setSliderPosition] = useState(0.5);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  // Read from Zustand store — not hardcoded
  const store = useStore();
  const declutterStats = store.declutterStats;
  const declutterJobStatus = store.declutterJobStatus;

  // Original = ALWAYS user's upload (from route or store). NEVER a stock photo.
  const originalImage = route?.params?.imageUri || store.originalImageUrl;

  // Decluttered = ONLY from AI pipeline result. No fallback to stock images.
  const declutteredImage = store.declutteredImageUrl;

  // Whether de-clutter result is available
  const hasResult = declutterJobStatus === 'complete' && declutteredImage;
  const isProcessing = declutterJobStatus === 'loading' || declutterJobStatus === 'idle';
  const hasError = declutterJobStatus === 'error';

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();
  }, []);

  // Pulse animation for skeleton
  useEffect(() => {
    if (isProcessing) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 0.4, duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [isProcessing]);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gestureState) => {
      const containerWidth = width - spacing.xl * 2;
      const newPos = Math.max(0, Math.min(1, (gestureState.moveX - spacing.xl) / containerWidth));
      setSliderPosition(newPos);
    },
  });

  const handleChooseStyle = () => {
    // Store context before navigating — style screen reads from store
    if (store.originalImageUrl === null && originalImage) {
      store.setUpload('upload-' + Date.now(), originalImage);
    }
    navigation.navigate('StyleSelection', { imageUri: declutteredImage || originalImage });
  };

  const handleRetry = () => {
    store.setDeclutterJobStatus('loading');
    // The pipeline should re-trigger; for now navigate back to re-upload
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
      </TouchableOpacity>

      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.header}>
          <View style={styles.sparkleContainer}>
            <MaterialIcons name="auto-awesome" size={24} color={colors.primary} />
          </View>
          <Text style={styles.title}>
            {hasResult ? 'Room De-Cluttered!' : isProcessing ? 'Emptying Your Room...' : 'De-Clutter Failed'}
          </Text>
          <Text style={styles.subtitle}>
            {hasResult
              ? 'AI Inpainting removed existing furniture. Slide to compare.'
              : isProcessing
                ? 'AI is removing furniture from your photo. This takes a moment.'
                : 'Something went wrong. Please try again.'}
          </Text>
        </View>

        {/* Before/After Comparison */}
        <View style={styles.comparisonContainer} {...(hasResult ? panResponder.panHandlers : {})}>
          {/* After (De-cluttered) — from store, never a stock photo */}
          {isProcessing ? (
            <Animated.View style={[styles.comparisonImage, styles.skeleton, { opacity: pulseAnim }]}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.skeletonText}>Emptying your room...</Text>
              <Text style={styles.skeletonSubtext}>Removing furniture with AI inpainting</Text>
            </Animated.View>
          ) : hasError ? (
            <View style={[styles.comparisonImage, styles.errorState]}>
              <MaterialIcons name="error-outline" size={40} color={colors.error} />
              <Text style={styles.errorText}>De-clutter failed</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={handleRetry}>
                <MaterialIcons name="refresh" size={16} color={colors.onPrimary} />
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Image source={{ uri: declutteredImage! }} style={styles.comparisonImage} />
          )}

          {/* Before (Original) — user's uploaded image */}
          {originalImage && hasResult && (
            <View style={[styles.beforeOverlay, { width: `${sliderPosition * 100}%` }]}>
              <Image source={{ uri: originalImage }} style={[styles.comparisonImage, { width: width - spacing.xl * 2 }]} />
            </View>
          )}

          {/* Slider Handle — only when comparison is ready */}
          {hasResult && (
            <>
              <View style={[styles.sliderHandle, { left: `${sliderPosition * 100}%` }]}>
                <View style={styles.sliderLine} />
                <View style={styles.sliderThumb}>
                  <MaterialIcons name="swap-horiz" size={20} color="#fff" />
                </View>
                <View style={styles.sliderLine} />
              </View>

              <View style={styles.labelBefore}><Text style={styles.labelText}>Original</Text></View>
              <View style={styles.labelAfter}><Text style={styles.labelText}>De-Cluttered</Text></View>
            </>
          )}
        </View>

        {/* Pipeline Stats — FROM STORE, not hardcoded */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {hasResult ? declutterStats.objectsMasked : '...'}
            </Text>
            <Text style={styles.statLabel}>Objects Masked</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {hasResult
                ? `${(declutterStats.confidence * 100).toFixed(1)}%`
                : '...'}
            </Text>
            <Text style={styles.statLabel}>SAM Confidence</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {hasResult
                ? `${(declutterStats.inpaintMs / 1000).toFixed(1)}s`
                : '...'}
            </Text>
            <Text style={styles.statLabel}>Inpaint Time</Text>
          </View>
        </View>

        {/* CTA */}
        <TouchableOpacity
          style={[styles.ctaButton, !hasResult && styles.ctaDisabled]}
          activeOpacity={0.9}
          onPress={handleChooseStyle}
          disabled={!hasResult}
        >
          <LinearGradient
            colors={hasResult ? [colors.primary, colors.primaryDark] : [colors.surfaceHigh, colors.surfaceHigh]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaText}>Choose Your Style</Text>
            <MaterialIcons name="arrow-forward" size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.skipBtn}
          onPress={() => navigation.navigate('StyleSelection', { imageUri: originalImage })}
        >
          <Text style={styles.skipText}>Keep existing furniture</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backBtn: {
    width: 40, height: 40, borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLowest, alignItems: 'center', justifyContent: 'center',
    ...shadows.soft, marginLeft: spacing.xl, marginTop: spacing['4xl'],
  },
  content: { flex: 1, paddingHorizontal: spacing.xl },
  header: { alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.xl },
  sparkleContainer: {
    width: 48, height: 48, borderRadius: borderRadius.full,
    backgroundColor: `${colors.primary}15`, alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { ...typography.h1, color: colors.textPrimary, textAlign: 'center' },
  subtitle: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm, lineHeight: 22 },
  comparisonContainer: {
    height: IMAGE_HEIGHT, borderRadius: borderRadius.lg,
    overflow: 'hidden', position: 'relative', ...shadows.soft,
  },
  comparisonImage: { width: '100%', height: IMAGE_HEIGHT, resizeMode: 'cover' },
  skeleton: {
    backgroundColor: colors.surfaceLow, alignItems: 'center', justifyContent: 'center',
  },
  skeletonText: { ...typography.captionBold, color: colors.textPrimary, marginTop: spacing.sm },
  skeletonSubtext: { ...typography.caption, color: colors.textMuted, marginTop: spacing.xs },
  errorState: {
    backgroundColor: colors.surfaceLow, alignItems: 'center' as const, justifyContent: 'center' as const,
  },
  errorText: { ...typography.bodyBold, color: colors.error, marginTop: spacing.sm },
  retryBtn: {
    flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs,
    backgroundColor: colors.primary, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
    borderRadius: borderRadius.full, marginTop: spacing.md,
  },
  retryText: { ...typography.captionBold, color: colors.onPrimary },
  beforeOverlay: { position: 'absolute', top: 0, left: 0, height: IMAGE_HEIGHT, overflow: 'hidden' },
  sliderHandle: {
    position: 'absolute', top: 0, bottom: 0,
    alignItems: 'center', justifyContent: 'center', marginLeft: -16,
  },
  sliderLine: { flex: 1, width: 3, backgroundColor: '#fff' },
  sliderThumb: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', ...shadows.float,
  },
  labelBefore: {
    position: 'absolute', top: spacing.md, left: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs, borderRadius: borderRadius.full,
  },
  labelAfter: {
    position: 'absolute', top: spacing.md, right: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs, borderRadius: borderRadius.full,
  },
  labelText: { ...typography.small, color: '#fff', fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl },
  statCard: {
    flex: 1, backgroundColor: colors.surfaceLowest,
    borderRadius: borderRadius.base, padding: spacing.base,
    alignItems: 'center', ...shadows.soft,
  },
  statValue: { ...typography.h2, color: colors.primary },
  statLabel: { ...typography.small, color: colors.textMuted, marginTop: spacing.xs },
  ctaButton: { marginTop: spacing.xl, borderRadius: borderRadius.full, overflow: 'hidden', ...shadows.glow },
  ctaDisabled: { opacity: 0.5 },
  ctaGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: spacing.base, gap: spacing.sm,
  },
  ctaText: { ...typography.bodyBold, color: '#fff' },
  skipBtn: { alignItems: 'center', marginTop: spacing.base, paddingVertical: spacing.sm },
  skipText: { ...typography.caption, color: colors.textMuted, textDecorationLine: 'underline' },
});
