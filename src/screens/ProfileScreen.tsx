import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows, typography } from '../theme/theme';
import { useStore } from '../store/store';

const menuItems = [
  { icon: 'history' as const, label: 'Design History' },
  { icon: 'auto-awesome' as const, label: 'Saved Styles' },
  { icon: 'account-balance-wallet' as const, label: 'Budget Settings' },
  { icon: 'eco' as const, label: 'Sustainability Preferences' },
];

export default function ProfileScreen({ navigation }: any) {
  const userName = useStore((s) => s.userName);
  const avatarUrl = useStore((s) => s.avatarUrl);
  const projectCount = useStore((s) => s.projectCount);
  const itemsCurated = useStore((s) => s.itemsCurated);
  const initials = userName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerBrand}>VISIONA</Text>
          <TouchableOpacity style={styles.backBtn}>
            <MaterialIcons name="account-circle" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.initialsAvatar]}>
                <Text style={styles.initialsAvatarText}>{initials}</Text>
              </View>
            )}
            <TouchableOpacity style={styles.editBadge}>
              <MaterialIcons name="edit" size={12} color={colors.onPrimary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.welcomeLabel}>WELCOME BACK</Text>
          <Text style={styles.userName}>{userName}</Text>
        </View>

        {/* Stat cards — from store, not hardcoded */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.surfaceLow }]}>
            <MaterialIcons name="architecture" size={22} color={colors.primary} />
            <Text style={styles.statValue}>{projectCount}</Text>
            <Text style={styles.statLabel}>PROJECTS SAVED</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.primaryContainer }]}>
            <MaterialIcons name="widgets" size={22} color={colors.primary} />
            <Text style={styles.statValue}>{itemsCurated}</Text>
            <Text style={styles.statLabel}>ITEMS CURATED</Text>
          </View>
        </View>

        {/* Menu */}
        <Text style={styles.sectionTitle}>Account & Studio Settings</Text>
        {menuItems.map((item) => (
          <TouchableOpacity key={item.label} style={styles.menuItem} activeOpacity={0.7}>
            <View style={styles.menuIcon}>
              <MaterialIcons name={item.icon} size={20} color={colors.primary} />
            </View>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <MaterialIcons name="chevron-right" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        ))}

        {/* Quote */}
        <View style={styles.quoteCard}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=300&q=80' }}
            style={styles.quoteImage}
          />
          <Text style={styles.quoteText}>
            "The home should be the treasure chest of living."
          </Text>
          <View style={styles.quoteDivider} />
          <Text style={styles.quoteAuthor}>LE CORBUSIER</Text>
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
    paddingHorizontal: spacing.xl, marginBottom: spacing.xl,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.surfaceLowest,
    alignItems: 'center', justifyContent: 'center',
    ...shadows.soft,
  },
  headerBrand: {
    fontSize: 18, fontWeight: '600', fontStyle: 'italic',
    color: colors.primary,
  },
  avatarSection: { alignItems: 'center', marginBottom: spacing['2xl'] },
  avatarRing: {
    marginBottom: spacing.md, position: 'relative',
  },
  avatar: {
    width: 100, height: 100, borderRadius: 50,
    borderWidth: 3, borderColor: colors.primaryContainer,
  },
  initialsAvatar: {
    backgroundColor: colors.primaryContainer,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  initialsAvatarText: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: colors.primary,
  },
  editBadge: {
    position: 'absolute', bottom: 4, right: 4,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.background,
  },
  welcomeLabel: {
    ...typography.overline, color: colors.primary,
    marginBottom: spacing.xs,
  },
  userName: {
    fontSize: 28, fontWeight: '700', fontStyle: 'italic',
    color: colors.textPrimary,
  },
  statsRow: {
    flexDirection: 'row', gap: spacing.md,
    paddingHorizontal: spacing.xl, marginBottom: spacing['2xl'],
  },
  statCard: {
    flex: 1, borderRadius: borderRadius.xl,
    padding: spacing.xl,
  },
  statValue: {
    fontSize: 30, fontWeight: '700', fontStyle: 'italic',
    color: colors.textPrimary, marginTop: spacing.sm,
  },
  statLabel: { ...typography.overline, color: colors.textMuted, marginTop: spacing.xs },
  sectionTitle: {
    fontSize: 20, fontWeight: '600', fontStyle: 'italic',
    color: colors.textPrimary,
    paddingHorizontal: spacing.xl, marginBottom: spacing.lg,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: spacing.xl, marginBottom: spacing.md,
    backgroundColor: colors.surfaceLowest,
    padding: spacing.base, borderRadius: borderRadius.lg,
    ...shadows.soft,
  },
  menuIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center', justifyContent: 'center',
    marginRight: spacing.md,
  },
  menuLabel: { flex: 1, ...typography.bodyBold, color: colors.textPrimary },
  quoteCard: {
    marginHorizontal: spacing.xl, marginTop: spacing.xl,
    backgroundColor: colors.surfaceLow,
    borderRadius: borderRadius.xl, padding: spacing.xl,
    alignItems: 'center',
  },
  quoteImage: {
    width: 140, height: 180, borderRadius: borderRadius.lg,
    marginBottom: spacing.xl, resizeMode: 'cover',
  },
  quoteText: {
    fontSize: 20, fontWeight: '600', fontStyle: 'italic',
    color: colors.textPrimary, textAlign: 'center',
    lineHeight: 30,
  },
  quoteDivider: {
    width: 40, height: 2, backgroundColor: colors.primary,
    marginVertical: spacing.md,
  },
  quoteAuthor: { ...typography.overline, color: colors.textMuted },
});
