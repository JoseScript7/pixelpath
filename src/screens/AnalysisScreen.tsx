import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '../theme/theme';
import { useStore } from '../store/store';

const { width } = Dimensions.get('window');

const DESIGN_INSIGHTS = [
  '"Natural light is the most important \'material\' in a room. South-facing windows pair beautifully with cooler terracotta tones."',
  '"Empty space is never wasted — it gives meaning to every object it surrounds."',
  '"The best room designs are built layer by layer: floor, walls, furniture, light."',
];

export default function AnalysisScreen({ navigation, route }: any) {
  const imageUri = route?.params?.imageUri;
  const [insightIndex, setInsightIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Read pipeline stages from Zustand — updated by WebSocket events
  const pipelineStages = useStore((s) => s.pipelineStages);
  const declutterJobStatus = useStore((s) => s.declutterJobStatus);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1, duration: 800, useNativeDriver: true,
    }).start();
  }, []);

  // Rotate insights
  useEffect(() => {
    const insightInterval = setInterval(() => {
      setInsightIndex((i) => (i + 1) % DESIGN_INSIGHTS.length);
    }, 4000);
    return () => clearInterval(insightInterval);
  }, []);

  // Auto-navigate when de-clutter completes (WS fires job.complete stage:declutter)
  useEffect(() => {
    if (declutterJobStatus === 'complete') {
      const timer = setTimeout(() => {
        navigation.navigate('DeClutter', { imageUri });
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [declutterJobStatus]);

  // Calculate overall progress from stage completions
  const completedStages = pipelineStages.filter((s) => s.status === 'complete').length;
  const totalStages = pipelineStages.length;
  const overallProgress = Math.round(
    pipelineStages.reduce((sum, s) => sum + s.progress, 0) / totalStages
  );

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Drafting icon */}
      <View style={styles.iconContainer}>
        <View style={styles.iconBg}>
          <View style={styles.iconBlobPink} />
          <View style={styles.iconBlobGrey} />
          <MaterialIcons name="architecture" size={28} color={colors.primary} style={{ zIndex: 1 }} />
        </View>
      </View>

      {/* Title */}
      <Text style={styles.title}>
        Analysing your{'\n'}
        <Text style={styles.titleAccent}>room...</Text>
      </Text>
      <Text style={styles.subtitle}>
        Our AI is detecting boundaries, removing furniture,{'\n'}and curating styles for your space.
      </Text>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${overallProgress}%` }]} />
      </View>

      {/* Pipeline Stages — driven by WS events */}
      <View style={styles.stagesContainer}>
        {pipelineStages.map((stage) => (
          <View key={stage.stage} style={styles.stageRow}>
            {/* Status icon */}
            {stage.status === 'complete' ? (
              <View style={[styles.stageIcon, styles.stageIconComplete]}>
                <MaterialIcons name="check" size={14} color="#fff" />
              </View>
            ) : stage.status === 'loading' ? (
              <View style={[styles.stageIcon, styles.stageIconLoading]}>
                <Animated.View style={styles.spinner} />
              </View>
            ) : (
              <View style={[styles.stageIcon, styles.stageIconPending]}>
                <View style={styles.pendingDot} />
              </View>
            )}
            {/* Stage info */}
            <View style={styles.stageInfo}>
              <Text style={[
                styles.stageLabel,
                stage.status === 'complete' && styles.stageLabelComplete,
                stage.status === 'loading' && styles.stageLabelActive,
              ]}>
                {stage.message}
              </Text>
              {stage.status === 'loading' && (
                <View style={styles.miniProgress}>
                  <View style={[styles.miniProgressFill, { width: `${stage.progress}%` }]} />
                </View>
              )}
            </View>
          </View>
        ))}
      </View>

      {/* Design Insight card */}
      <View style={styles.insightCard}>
        <View style={styles.insightHeader}>
          <MaterialIcons name="lightbulb-outline" size={16} color={colors.primary} />
          <Text style={styles.insightLabel}>DESIGN INSIGHT</Text>
        </View>
        <Text style={styles.insightText}>{DESIGN_INSIGHTS[insightIndex]}</Text>
        <View style={styles.insightDots}>
          {DESIGN_INSIGHTS.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, { backgroundColor: i === insightIndex ? colors.primary : colors.surfaceHigh }]}
            />
          ))}
        </View>
      </View>

      {/* Brand */}
      <Text style={styles.brandText}>VISIONA</Text>
      <Text style={styles.brandSub}>AI INTERIOR DESIGN</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: colors.background,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: spacing['2xl'],
  },
  iconContainer: { marginBottom: spacing.xl },
  iconBg: {
    width: 120, height: 100, borderRadius: borderRadius.xl,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', position: 'relative',
  },
  iconBlobPink: {
    position: 'absolute', top: 10, left: 20,
    width: 70, height: 50, borderRadius: 25,
    backgroundColor: colors.primaryFixed, opacity: 0.6,
  },
  iconBlobGrey: {
    position: 'absolute', bottom: 15, right: 15,
    width: 80, height: 30, borderRadius: 15,
    backgroundColor: colors.surfaceHigh, opacity: 0.8,
  },
  title: {
    fontSize: 28, fontWeight: '600', fontStyle: 'italic',
    color: colors.textPrimary, textAlign: 'center', lineHeight: 36, letterSpacing: -0.5,
  },
  titleAccent: { color: colors.primary, fontStyle: 'italic' },
  subtitle: {
    ...typography.body, color: colors.textSecondary,
    textAlign: 'center', marginTop: spacing.md, marginBottom: spacing.xl, lineHeight: 22,
  },
  progressTrack: {
    width: '100%', height: 6,
    backgroundColor: colors.surfaceLow, borderRadius: 3,
    overflow: 'hidden', marginBottom: spacing.xl,
  },
  progressFill: {
    height: '100%', backgroundColor: colors.primary, borderRadius: 3,
  },
  // Pipeline Stages
  stagesContainer: {
    width: '100%', gap: spacing.md, marginBottom: spacing.xl,
  },
  stageRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
  },
  stageIcon: {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  stageIconComplete: { backgroundColor: colors.success },
  stageIconLoading: {
    backgroundColor: `${colors.primary}20`,
    borderWidth: 2, borderColor: colors.primary,
  },
  stageIconPending: { backgroundColor: colors.surfaceLow },
  pendingDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: colors.surfaceHigh,
  },
  spinner: {
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: colors.primary, opacity: 0.6,
  },
  stageInfo: { flex: 1 },
  stageLabel: {
    ...typography.captionBold, color: colors.textMuted,
  },
  stageLabelComplete: { color: colors.success },
  stageLabelActive: { color: colors.primary },
  miniProgress: {
    height: 3, backgroundColor: colors.surfaceLow,
    borderRadius: 1.5, marginTop: spacing.xs, overflow: 'hidden',
  },
  miniProgressFill: {
    height: '100%', backgroundColor: colors.primary, borderRadius: 1.5,
  },
  // Insight card
  insightCard: {
    width: '100%', backgroundColor: colors.surfaceLow,
    borderRadius: borderRadius.xl, padding: spacing.xl,
    alignItems: 'center', marginBottom: spacing.xl,
  },
  insightHeader: {
    flexDirection: 'row', alignItems: 'center',
    gap: spacing.sm, marginBottom: spacing.md,
  },
  insightLabel: { ...typography.overline, color: colors.primary },
  insightText: {
    ...typography.body, color: colors.textSecondary,
    fontStyle: 'italic', textAlign: 'center', lineHeight: 24, marginBottom: spacing.lg,
  },
  insightDots: { flexDirection: 'row', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4 },
  brandText: {
    fontSize: 16, fontWeight: '700', color: colors.textPrimary, letterSpacing: 1,
  },
  brandSub: { ...typography.overline, color: colors.textMuted, marginTop: spacing.xs },
});
