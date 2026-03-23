import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows, typography } from '../theme/theme';
import { designStyles, timeOfDayOptions } from '../data/mockStyles';
import { useStore } from '../store/store';
import { connectRenderPipeline } from '../services/websocket';

const { width } = Dimensions.get('window');
const STYLE_CARD_WIDTH = width * 0.65;

export default function StyleSelectionScreen({ navigation, route }: any) {
  const store = useStore();
  const [selectedStyle, setSelectedStyle] = useState<string | null>(store.selectedStyle);
  const [selectedTime, setSelectedTime] = useState(store.selectedTimeOfDay);
  const [mixMode, setMixMode] = useState(false);
  const [mixRatio, setMixRatio] = useState(50);

  // Read dynamic recommendations from store (populated by WS stage:style_inference)
  // If not yet received, show skeleton cards
  const hasWSStyles = store.styleRecommendations.length > 0;

  // Merge WS recommendations with static design data for decisions/colors
  const styleCards = hasWSStyles
    ? store.styleRecommendations.map((r) => {
        const base = designStyles.find((d) => d.id === r.id) || designStyles[0];
        return {
          ...base,
          confidence: r.confidence,
          image: r.previewUrl || base.image,
          decisions: r.keyDecisions || base.decisions,
          colors: r.palette || base.colors,
        };
      })
    : designStyles;

  const handleApplyStyle = () => {
    if (!selectedStyle) return;

    // Store selections
    store.setSelectedStyle(selectedStyle);
    store.setSelectedTimeOfDay(selectedTime);
    store.setRenderJobStatus('loading');
    store.setRenderProgress(0);

    // Start the render pipeline via WS (mock emitter fires progress events)
    connectRenderPipeline(selectedStyle, selectedTime);

    // Navigate immediately — CanvasEditor shows live progress from WS
    navigation.navigate('CanvasEditor', {
      style: selectedStyle,
      timeOfDay: selectedTime,
      imageUri: route?.params?.imageUri,
    });
  };

  // Render skeleton card
  const renderSkeletonCard = (index: number) => (
    <View key={`skel-${index}`} style={[styleCards2Styles.styleCard, styleCards2Styles.skeletonCard]}>
      <View style={styleCards2Styles.skeletonImageBlock} />
      <View style={styleCards2Styles.skeletonContent}>
        <View style={styleCards2Styles.skeletonLine} />
        <View style={[styleCards2Styles.skeletonLine, { width: '60%' }]} />
        <View style={[styleCards2Styles.skeletonLine, { width: '80%' }]} />
      </View>
    </View>
  );

  return (
    <View style={styleCards2Styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styleCards2Styles.scrollContent}>
        <TouchableOpacity style={styleCards2Styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>

        <Text style={styleCards2Styles.title}>Choose Your Style</Text>
        <Text style={styleCards2Styles.subtitle}>
          {hasWSStyles
            ? 'AI has analyzed your room and recommends these styles. Tap to select.'
            : 'Analyzing your room for style recommendations...'}
        </Text>

        {/* Style Cards — from WS or skeleton */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styleCards2Styles.styleCarousel}
          snapToInterval={STYLE_CARD_WIDTH + spacing.base}
          decelerationRate="fast"
        >
          {!hasWSStyles
            ? [0, 1, 2].map(renderSkeletonCard)
            : styleCards.map((style) => (
              <TouchableOpacity
                key={style.id}
                style={[styleCards2Styles.styleCard, selectedStyle === style.id && styleCards2Styles.styleCardSelected]}
                activeOpacity={0.9}
                onPress={() => setSelectedStyle(style.id)}
              >
                <Image source={{ uri: style.image }} style={styleCards2Styles.styleImage} />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.8)']}
                  style={styleCards2Styles.styleGradient}
                >
                  <View style={styleCards2Styles.styleCardContent}>
                    <View style={styleCards2Styles.styleHeader}>
                      <Text style={styleCards2Styles.styleName}>{style.name}</Text>
                      {style.confidence > 0 && (
                        <View style={styleCards2Styles.confidenceBadge}>
                          <Text style={styleCards2Styles.confidenceText}>{style.confidence}%</Text>
                        </View>
                      )}
                    </View>
                    {style.decisions.map((decision: string, i: number) => (
                      <View key={i} style={styleCards2Styles.decisionRow}>
                        <MaterialIcons name="check-circle" size={14} color={colors.success} />
                        <Text style={styleCards2Styles.decisionText}>{decision}</Text>
                      </View>
                    ))}
                    <View style={styleCards2Styles.colorPalette}>
                      {style.colors.map((color: string, i: number) => (
                        <View key={i} style={[styleCards2Styles.colorDot, { backgroundColor: color }]} />
                      ))}
                    </View>
                  </View>
                </LinearGradient>
                {selectedStyle === style.id && (
                  <View style={styleCards2Styles.selectedBadge}>
                    <MaterialIcons name="check" size={20} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            ))
          }

          {/* Mix Styles Card */}
          {hasWSStyles && (
            <TouchableOpacity
              style={[styleCards2Styles.mixCard, mixMode && styleCards2Styles.styleCardSelected]}
              activeOpacity={0.8}
              onPress={() => setMixMode(!mixMode)}
            >
              <MaterialIcons name="tune" size={40} color={colors.primary} />
              <Text style={styleCards2Styles.mixTitle}>Mix Styles</Text>
              <Text style={styleCards2Styles.mixSubtitle}>Blend two styles with a custom ratio</Text>
              {mixMode && (
                <View style={styleCards2Styles.mixSlider}>
                  <Text style={styleCards2Styles.mixLabel}>{mixRatio}% / {100 - mixRatio}%</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* Time of Day */}
        <Text style={styleCards2Styles.sectionTitle}>Time of Day Lighting</Text>
        <Text style={styleCards2Styles.sectionSubtitle}>Choose the lighting mood for your render</Text>

        <View style={styleCards2Styles.timeRow}>
          {timeOfDayOptions.map((time) => (
            <TouchableOpacity
              key={time.id}
              style={[styleCards2Styles.timeCard, selectedTime === time.id && styleCards2Styles.timeCardSelected]}
              activeOpacity={0.8}
              onPress={() => setSelectedTime(time.id)}
            >
              <MaterialIcons
                name={time.icon}
                size={24}
                color={selectedTime === time.id ? colors.primary : colors.textMuted}
              />
              <Text style={[styleCards2Styles.timeLabel, selectedTime === time.id && styleCards2Styles.timeLabelSelected]}>
                {time.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Apply Button */}
        <TouchableOpacity
          style={[styleCards2Styles.applyButton, !selectedStyle && styleCards2Styles.applyButtonDisabled]}
          activeOpacity={0.9}
          onPress={handleApplyStyle}
          disabled={!selectedStyle}
        >
          <LinearGradient
            colors={selectedStyle ? [colors.primary, colors.primaryDark] : [colors.surfaceHigh, colors.surfaceHigh]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styleCards2Styles.applyGradient}
          >
            <MaterialIcons name="brush" size={20} color="#fff" />
            <Text style={styleCards2Styles.applyText}>Apply Style & Render</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styleCards2Styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingTop: spacing['4xl'] },
  backBtn: {
    width: 40, height: 40, borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLowest, alignItems: 'center', justifyContent: 'center',
    ...shadows.soft, marginLeft: spacing.xl, marginBottom: spacing.lg,
  },
  title: { ...typography.h1, color: colors.textPrimary, paddingHorizontal: spacing.xl },
  subtitle: {
    ...typography.body, color: colors.textSecondary,
    paddingHorizontal: spacing.xl, marginTop: spacing.sm, marginBottom: spacing.xl, lineHeight: 22,
  },
  styleCarousel: { paddingHorizontal: spacing.xl, gap: spacing.base, paddingBottom: spacing.xl },
  styleCard: {
    width: STYLE_CARD_WIDTH, height: 340,
    borderRadius: borderRadius.xl, overflow: 'hidden',
    position: 'relative', ...shadows.soft,
  },
  styleCardSelected: { borderWidth: 3, borderColor: colors.primary },
  styleImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  styleGradient: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: spacing.base, paddingBottom: spacing.base, paddingTop: spacing['3xl'],
  },
  styleCardContent: { gap: spacing.sm },
  styleHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  styleName: { ...typography.h3, color: '#fff' },
  confidenceBadge: {
    backgroundColor: `${colors.success}cc`, paddingHorizontal: spacing.sm,
    paddingVertical: 2, borderRadius: borderRadius.full,
  },
  confidenceText: { ...typography.small, color: '#fff', fontWeight: '700' },
  decisionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  decisionText: { ...typography.small, color: 'rgba(255,255,255,0.9)', flex: 1 },
  colorPalette: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  colorDot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)' },
  selectedBadge: {
    position: 'absolute', top: spacing.md, right: spacing.md,
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  // Skeleton
  skeletonCard: { backgroundColor: colors.surfaceLow },
  skeletonImageBlock: { width: '100%', height: '60%', backgroundColor: colors.surfaceHigh },
  skeletonContent: { padding: spacing.lg, gap: spacing.sm },
  skeletonLine: { height: 12, backgroundColor: colors.surfaceHigh, borderRadius: 6, width: '100%' },
  // Mix card
  mixCard: {
    width: STYLE_CARD_WIDTH, height: 340, borderRadius: borderRadius.xl,
    backgroundColor: `${colors.primary}08`, borderWidth: 2, borderStyle: 'dashed',
    borderColor: `${colors.primary}30`, alignItems: 'center', justifyContent: 'center',
    gap: spacing.md, padding: spacing.xl,
  },
  mixTitle: { ...typography.h3, color: colors.primary },
  mixSubtitle: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
  mixSlider: {
    marginTop: spacing.md, backgroundColor: colors.surfaceLowest,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: borderRadius.full,
  },
  mixLabel: { ...typography.captionBold, color: colors.primary },
  // Time of Day
  sectionTitle: { ...typography.h3, color: colors.textPrimary, paddingHorizontal: spacing.xl, marginTop: spacing.sm },
  sectionSubtitle: {
    ...typography.caption, color: colors.textMuted,
    paddingHorizontal: spacing.xl, marginTop: spacing.xs, marginBottom: spacing.base,
  },
  timeRow: { flexDirection: 'row', paddingHorizontal: spacing.xl, gap: spacing.sm },
  timeCard: {
    flex: 1, backgroundColor: colors.surfaceLowest,
    borderRadius: borderRadius.base, padding: spacing.md,
    alignItems: 'center', gap: spacing.xs, ...shadows.soft,
  },
  timeCardSelected: { backgroundColor: `${colors.primary}15`, borderWidth: 2, borderColor: colors.primary },
  timeLabel: { ...typography.small, color: colors.textSecondary },
  timeLabelSelected: { color: colors.primary, fontWeight: '700' },
  // Apply
  applyButton: {
    marginHorizontal: spacing.xl, marginTop: spacing.xl,
    borderRadius: borderRadius.full, overflow: 'hidden', ...shadows.glow,
  },
  applyButtonDisabled: { opacity: 0.5 },
  applyGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: spacing.base, gap: spacing.sm,
  },
  applyText: { ...typography.bodyBold, color: '#fff' },
});
