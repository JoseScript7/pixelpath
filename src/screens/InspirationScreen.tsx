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

const { width } = Dimensions.get('window');

// Saved style collections matching PRD inspiration_gallery
const styleCollections = [
  {
    id: '1',
    name: 'Bohemian Chic',
    count: 124,
    label: 'COLLECTION',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600&q=80',
  },
  {
    id: '2',
    name: 'Japandi',
    count: 89,
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=80',
  },
  {
    id: '3',
    name: 'Industrial Loft',
    count: 67,
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80',
  },
];

const featuredTrend = {
  name: 'Desert Modern',
  count: 124,
  image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80',
  swatches: [colors.primary, colors.primaryContainer, colors.surfaceHigh],
};

export default function InspirationScreen() {
  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.brand}>Studio</Text>
          <TouchableOpacity style={styles.headerBtn}>
            <MaterialIcons name="account-circle" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Saved Styles</Text>
        <Text style={styles.subtitle}>
          A curated sanctuary of your favorite aesthetics. Every mood, every texture,
          carefully preserved for your next project.
        </Text>

        {/* Style collection cards */}
        {styleCollections.map((collection) => (
          <TouchableOpacity key={collection.id} style={styles.collectionCard} activeOpacity={0.9}>
            <Image source={{ uri: collection.image }} style={styles.collectionImage} />
            {collection.label && (
              <View style={styles.collectionLabelBadge}>
                <Text style={styles.collectionLabelText}>{collection.label}</Text>
                <Text style={styles.collectionLabelName}>{collection.name}</Text>
              </View>
            )}
            <View style={styles.collectionFooter}>
              <View>
                <Text style={styles.collectionName}>{collection.name}</Text>
                <Text style={styles.collectionCount}>{collection.count} Designs</Text>
              </View>
              <View style={styles.arrowCircle}>
                <MaterialIcons name="chevron-right" size={20} color={colors.textPrimary} />
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* Featured trend card (Editorial Float) */}
        <View style={styles.featuredCard}>
          <Image source={{ uri: featuredTrend.image }} style={styles.featuredImage} />
          <View style={styles.featuredContent}>
            <Text style={styles.featuredLabel}>FEATURED TREND</Text>
            <Text style={styles.featuredName}>{featuredTrend.name}</Text>
            <Text style={styles.featuredCount}>{featuredTrend.count} Designs saved to board</Text>
            <View style={styles.swatchRow}>
              {featuredTrend.swatches.map((c, i) => (
                <View key={i} style={[styles.swatch, { backgroundColor: c }]} />
              ))}
            </View>
          </View>
        </View>

        {/* Browse more */}
        <View style={styles.browseBlock}>
          <Text style={styles.browseTitle}>
            Didn't find what you{'\n'}were looking for?
          </Text>
          <TouchableOpacity style={styles.browseBtn}>
            <Text style={styles.browseBtnText}>Browse New Categories</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingTop: spacing['3xl'] },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.xl, marginBottom: spacing.lg,
  },
  brand: {
    fontSize: 18, fontWeight: '600', fontStyle: 'italic',
    color: colors.primary,
  },
  headerBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.surfaceLowest,
    alignItems: 'center', justifyContent: 'center',
    ...shadows.soft,
  },
  title: {
    fontSize: 30, fontWeight: '700', fontStyle: 'italic',
    color: colors.textPrimary,
    paddingHorizontal: spacing.xl, marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body, color: colors.textSecondary,
    paddingHorizontal: spacing.xl, marginBottom: spacing.xl,
    lineHeight: 24,
  },
  collectionCard: {
    marginHorizontal: spacing.xl, marginBottom: spacing.lg,
    borderRadius: borderRadius.xl, overflow: 'hidden',
    ...shadows.soft,
  },
  collectionImage: {
    width: '100%', height: 180, resizeMode: 'cover',
  },
  collectionLabelBadge: {
    position: 'absolute', bottom: 60, left: spacing.base,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
  },
  collectionLabelText: {
    ...typography.tiny, color: 'rgba(255,255,255,0.7)',
  },
  collectionLabelName: {
    ...typography.bodyBold, color: '#fff',
  },
  collectionFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.surfaceLowest,
    padding: spacing.base,
  },
  collectionName: { ...typography.bodyBold, color: colors.textPrimary },
  collectionCount: { ...typography.caption, color: colors.textMuted },
  arrowCircle: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center', justifyContent: 'center',
  },
  featuredCard: {
    marginHorizontal: spacing.xl, marginBottom: spacing.xl,
    borderRadius: borderRadius.xl, overflow: 'hidden',
    backgroundColor: colors.surfaceLowest,
    ...shadows.soft,
  },
  featuredImage: { width: '100%', height: 160, resizeMode: 'cover' },
  featuredContent: { padding: spacing.lg },
  featuredLabel: { ...typography.overline, color: colors.primary, marginBottom: spacing.xs },
  featuredName: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.xs },
  featuredCount: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.md },
  swatchRow: { flexDirection: 'row', gap: spacing.sm },
  swatch: { width: 28, height: 28, borderRadius: 14 },
  browseBlock: {
    alignItems: 'center', paddingHorizontal: spacing['2xl'],
    marginTop: spacing.lg,
  },
  browseTitle: {
    fontSize: 24, fontWeight: '700', fontStyle: 'italic',
    color: colors.textPrimary, textAlign: 'center',
    lineHeight: 34, marginBottom: spacing.lg,
  },
  browseBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl, paddingVertical: spacing.base,
    borderRadius: borderRadius.full,
    ...shadows.glow,
  },
  browseBtnText: { ...typography.bodyBold, color: colors.onPrimary },
});
