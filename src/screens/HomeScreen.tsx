import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows, typography } from '../theme/theme';
import { mockProjects } from '../data/mockProjects';
import { useStore } from '../store/store';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.72;

// Curated style cards with HD images
const curatedStyles = [
  {
    id: '1',
    label: 'AESTHETIC',
    name: 'Warm Minimalism',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600&q=80',
  },
  {
    id: '2',
    label: 'TRENDING',
    name: 'Scandinavian',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=80',
  },
  {
    id: '3',
    label: 'COLLECTION',
    name: 'Japandi Fusion',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80',
  },
];

export default function HomeScreen({ navigation }: any) {
  const userName = useStore((s) => s.userName);
  const avatarUrl = useStore((s) => s.avatarUrl);
  const initials = userName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.initialsAvatar]}>
                <Text style={styles.initialsText}>{initials}</Text>
              </View>
            )}
            <View>
              <Text style={styles.greeting}>VISIONA</Text>
              <Text style={styles.userName}>Hello, {userName}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.notifBtn}>
            <MaterialIcons name="notifications-none" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Curated for you */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionSerif}>Curated for you</Text>
          <TouchableOpacity>
            <Text style={styles.viewAll}>VIEW ALL</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.curatedRow}
          snapToInterval={CARD_WIDTH + spacing.base}
          decelerationRate="fast"
        >
          {curatedStyles.map((style) => (
            <TouchableOpacity
              key={style.id}
              style={styles.curatedCard}
              activeOpacity={0.9}
              onPress={() => navigation.navigate('Upload')}
            >
              <Image source={{ uri: style.image }} style={styles.curatedImage} />
              <View style={styles.curatedOverlay}>
                <Text style={styles.curatedLabel}>{style.label}</Text>
                <Text style={styles.curatedName}>{style.name}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Your Spaces */}
        <Text style={styles.sectionTitle}>Your Spaces</Text>

        {mockProjects.slice(0, 2).map((project) => (
          <TouchableOpacity
            key={project.id}
            style={styles.spaceCard}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('Upload')}
          >
            <Image source={{ uri: project.image }} style={styles.spaceImage} />
            <View style={styles.spaceInfo}>
              <Text style={styles.spaceLabel}>MASTER PROJECT</Text>
              <Text style={styles.spaceName}>{project.name}</Text>
              <Text style={styles.spaceMeta}>
                <MaterialIcons name="grid-view" size={12} color={colors.textMuted} /> {project.items || 6} items curated
              </Text>
              <TouchableOpacity
                style={styles.viewCanvasBtn}
                onPress={() => navigation.navigate('CanvasEditor', { style: 'scandinavian' })}
              >
                <Text style={styles.viewCanvasText}>View Canvas →</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}

        {/* AI Tip */}
        <View style={styles.tipCard}>
          <MaterialIcons name="auto-awesome" size={20} color={colors.primary} />
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={styles.tipTitle}>Design Insight</Text>
            <Text style={styles.tipBody}>
              Natural light is the most important 'material' in a room. South-facing windows pair
              beautifully with cooler terracotta tones.
            </Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB — Scan New Space */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Upload')}
      >
        <MaterialIcons name="center-focus-strong" size={20} color={colors.onPrimary} />
        <Text style={styles.fabText}>Scan New Space</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingTop: spacing['4xl'],
    paddingBottom: spacing['2xl'],
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceLow,
  },
  initialsAvatar: {
    backgroundColor: colors.primaryContainer,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  initialsText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: colors.primary,
  },
  greeting: {
    ...typography.captionBold,
    color: colors.primary,
  },
  userName: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceLowest,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  // Section headers
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.base,
  },
  sectionSerif: {
    fontSize: 22,
    fontWeight: '600',
    fontStyle: 'italic',
    color: colors.textPrimary,
  },
  viewAll: {
    ...typography.overline,
    color: colors.primary,
  },
  sectionTitle: {
    ...typography.h1,
    color: colors.textPrimary,
    paddingHorizontal: spacing.xl,
    marginTop: spacing['2xl'],
    marginBottom: spacing.lg,
  },
  // Curated carousel
  curatedRow: {
    paddingHorizontal: spacing.xl,
    gap: spacing.base,
  },
  curatedCard: {
    width: CARD_WIDTH,
    height: 200,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadows.soft,
  },
  curatedImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  curatedOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.base,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  curatedLabel: {
    ...typography.overline,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 2,
  },
  curatedName: {
    ...typography.h3,
    color: '#fff',
  },
  // Space cards (Editorial Float)
  spaceCard: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.surfaceLowest,
    overflow: 'hidden',
    ...shadows.soft,
  },
  spaceImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
  },
  spaceInfo: {
    padding: spacing.lg,
  },
  spaceLabel: {
    ...typography.overline,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  spaceName: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  spaceMeta: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  viewCanvasBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  viewCanvasText: {
    ...typography.captionBold,
    color: colors.onPrimary,
  },
  // AI Tip
  tipCard: {
    flexDirection: 'row',
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.surfaceLow,
    borderRadius: borderRadius.lg,
  },
  tipTitle: {
    ...typography.overline,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  tipBody: {
    ...typography.body,
    color: colors.textSecondary,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  // FAB
  fab: {
    position: 'absolute',
    bottom: 90,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    borderRadius: borderRadius.full,
    ...shadows.glow,
  },
  fabText: {
    ...typography.captionBold,
    color: colors.onPrimary,
  },
});
