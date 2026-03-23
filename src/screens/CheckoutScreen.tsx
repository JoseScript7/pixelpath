import React, { useState } from 'react';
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
import { mockFurniture } from '../data/mockFurniture';
import { useStore } from '../store/store';
import { formatINR } from '../utils/currency';

export default function CheckoutScreen({ navigation }: any) {
  const store = useStore();

  // Load from store or fallback
  const itemsSource = store.sceneItems.length > 0 
    ? store.sceneItems 
    : mockFurniture.slice(0, 3);

  // Map to checkout items with shipping info + categories
  const checkoutItems = itemsSource.map((item, index) => ({
    ...item,
    image: 'image' in item ? item.image : item.imageUrl,
    category: index === 0 ? 'FURNITURE' : index === 1 ? 'TEXTILES' : 'LIGHTING',
    shipsIn: '3–5 business days',
  }));

  const [selectedIds, setSelectedIds] = useState<string[]>(checkoutItems.map((i) => i.id));

  const selectedTotal = checkoutItems
    .filter((i) => selectedIds.includes(i.id))
    .reduce((sum, i) => sum + i.priceInr, 0);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const roomImage = store.renderUrl 
    || 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80';

  const styleName = store.selectedStyle 
    ? store.selectedStyle.charAt(0).toUpperCase() + store.selectedStyle.slice(1)
    : 'Scandinavian';

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerBrand}>Studio</Text>
          <TouchableOpacity style={styles.backBtn}>
            <MaterialIcons name="account-circle" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.reviewLabel}>REVIEW DESIGN</Text>
        <Text style={styles.title}>Living Room –{'\n'}{styleName}</Text>

        {/* Hero image */}
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: roomImage }}
            style={styles.heroImage}
          />
        </View>

        {/* Curated Selection */}
        <View style={styles.curationHeader}>
          <Text style={styles.curationTitle}>Curated Selection</Text>
          <Text style={styles.curationCount}>{selectedIds.length} Items Selected</Text>
        </View>

        {/* Product cards */}
        {checkoutItems.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <View key={item.id} style={styles.productCard}>
              <TouchableOpacity
                style={[styles.checkbox, isSelected && styles.checkboxActive]}
                onPress={() => toggleItem(item.id)}
              >
                {isSelected && <MaterialIcons name="check" size={14} color="#fff" />}
              </TouchableOpacity>
              <Image source={{ uri: item.image }} style={styles.productImage} />
              <View style={styles.productInfo}>
                <Text style={styles.productCategory}>{item.category}</Text>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.productShip}>Ships in {item.shipsIn}</Text>
              </View>
              <Text style={styles.productPrice}>{formatINR(item.priceInr)}</Text>
            </View>
          );
        })}

        {/* Order Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formatINR(selectedTotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Shipping</Text>
            <Text style={[styles.summaryValue, { color: colors.success }]}>Free</Text>
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>{formatINR(selectedTotal)}</Text>
          </View>

          {/* Eco badge */}
          <View style={styles.ecoBadge}>
            <View style={styles.ecoIcon}>
              <MaterialIcons name="eco" size={18} color={colors.success} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.ecoBadgeTitle}>Eco-Friendly Shipping selected</Text>
              <Text style={styles.ecoBadgeSubtitle}>
                Carbon-neutral delivery using recycled packaging materials.
              </Text>
            </View>
          </View>
        </View>

        {/* Place Order CTA */}
        <TouchableOpacity style={styles.orderBtn} activeOpacity={0.85}>
          <Text style={styles.orderBtnText}>Place Order</Text>
        </TouchableOpacity>

        <Text style={styles.legalText}>
          By placing your order, you agree to our Terms of Service.
        </Text>

        <View style={styles.trustRow}>
          <View style={styles.trustItem}>
            <MaterialIcons name="verified-user" size={14} color={colors.textMuted} />
            <Text style={styles.trustText}>SECURE CHECKOUT</Text>
          </View>
          <View style={styles.trustItem}>
            <MaterialIcons name="local-shipping" size={14} color={colors.textMuted} />
            <Text style={styles.trustText}>INSURED DELIVERY</Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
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
  reviewLabel: {
    ...typography.overline, color: colors.primary,
    paddingHorizontal: spacing.xl, marginBottom: spacing.sm,
  },
  title: {
    fontSize: 30, fontWeight: '700', letterSpacing: -0.5,
    color: colors.textPrimary,
    paddingHorizontal: spacing.xl, marginBottom: spacing.xl,
    lineHeight: 38,
  },
  heroContainer: {
    marginHorizontal: spacing.xl, borderRadius: borderRadius.xl,
    overflow: 'hidden', ...shadows.soft, marginBottom: spacing.xl,
  },
  heroImage: { width: '100%', height: 200, resizeMode: 'cover' },
  curationHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.xl, marginBottom: spacing.lg,
  },
  curationTitle: {
    fontSize: 20, fontWeight: '600', fontStyle: 'italic',
    color: colors.textPrimary,
  },
  curationCount: { ...typography.caption, color: colors.textMuted },
  productCard: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: spacing.xl, marginBottom: spacing.md,
    backgroundColor: colors.surfaceLowest,
    padding: spacing.base, borderRadius: borderRadius.lg,
    ...shadows.soft,
  },
  checkbox: {
    width: 22, height: 22, borderRadius: borderRadius.sm,
    borderWidth: 2, borderColor: colors.surfaceHigh,
    alignItems: 'center', justifyContent: 'center',
    marginRight: spacing.md,
  },
  checkboxActive: {
    backgroundColor: colors.primary, borderColor: colors.primary,
  },
  productImage: {
    width: 64, height: 64, borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceLow, marginRight: spacing.md,
  },
  productInfo: { flex: 1 },
  productCategory: { ...typography.overline, color: colors.primary, marginBottom: 2 },
  productName: { ...typography.bodyBold, color: colors.textPrimary },
  productShip: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  productPrice: {
    ...typography.h3, color: colors.primary,
  },
  summaryCard: {
    marginHorizontal: spacing.xl, marginTop: spacing.lg,
    backgroundColor: colors.surfaceLowest,
    borderRadius: borderRadius.xl, padding: spacing.xl,
    ...shadows.soft,
  },
  summaryTitle: {
    fontSize: 20, fontWeight: '700', fontStyle: 'italic',
    color: colors.textPrimary, marginBottom: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  summaryLabel: { ...typography.body, color: colors.textSecondary },
  summaryValue: { ...typography.bodyBold, color: colors.textPrimary },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: spacing.md, paddingTop: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.surfaceHigh,
  },
  totalLabel: { ...typography.h3, color: colors.textPrimary },
  totalAmount: {
    fontSize: 24, fontWeight: '700',
    color: colors.primary,
  },
  ecoBadge: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    marginTop: spacing.lg, padding: spacing.md,
    backgroundColor: `${colors.success}10`,
    borderRadius: borderRadius.lg,
  },
  ecoIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: `${colors.success}15`,
    alignItems: 'center', justifyContent: 'center',
  },
  ecoBadgeTitle: { ...typography.captionBold, color: colors.success },
  ecoBadgeSubtitle: { ...typography.small, color: colors.textSecondary },
  orderBtn: {
    marginHorizontal: spacing.xl, marginTop: spacing.xl,
    backgroundColor: colors.primary,
    paddingVertical: spacing.base,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    ...shadows.glow,
  },
  orderBtnText: { ...typography.bodyBold, color: colors.onPrimary },
  legalText: {
    ...typography.small, color: colors.textMuted,
    textAlign: 'center', marginTop: spacing.md,
  },
  trustRow: {
    flexDirection: 'row', justifyContent: 'center',
    gap: spacing.xl, marginTop: spacing.lg,
  },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  trustText: { ...typography.tiny, color: colors.textMuted },
});
