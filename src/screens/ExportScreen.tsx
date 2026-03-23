import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Share,
  Alert,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows, typography } from '../theme/theme';
import { mockFurniture } from '../data/mockFurniture';
import { useStore } from '../store/store';
import { formatINR } from '../utils/currency';

export default function ExportScreen({ navigation }: any) {
  const store = useStore();
  const [activeTab, setActiveTab] = useState<'render' | 'panorama'>('render');

  const renderImage = store.renderUrl
    || 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=90&auto=format&fit=crop';

  // Budget from store or compute from default items
  const selectedItems = store.sceneItems.length > 0
    ? store.sceneItems.map((i) => ({
        id: i.id, name: i.name, priceInr: i.priceInr,
        retailer: i.retailer, image: i.imageUrl, productUrl: i.productUrl,
      }))
    : mockFurniture.slice(0, 3).map((f) => ({
        id: f.id, name: f.name, priceInr: f.priceInr,
        retailer: f.retailer, image: f.image, productUrl: f.productUrl,
      }));
  const budgetTotal = selectedItems.reduce((sum, item) => sum + item.priceInr, 0);

  const handleShare = async () => {
    try {
      const shareUrl = 'https://visiona.app/share/' + (store.uploadId || 'demo');
      await Share.share({
        message: `Check out my AI-designed room on VISIONA! ${shareUrl}`,
        url: shareUrl,
      });
    } catch (error) {
      Alert.alert('Share Error', 'Unable to share at this time');
    }
  };

  const handleBuyItem = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.title}>Your Design is Ready!</Text>

        {/* Render Preview Tabs */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'render' && styles.tabActive]}
            onPress={() => setActiveTab('render')}
          >
            <MaterialIcons name="photo" size={18} color={activeTab === 'render' ? '#fff' : colors.textMuted} />
            <Text style={[styles.tabText, activeTab === 'render' && styles.tabTextActive]}>Render</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'panorama' && styles.tabActive]}
            onPress={() => setActiveTab('panorama')}
          >
            <MaterialIcons name="360" size={18} color={activeTab === 'panorama' ? '#fff' : colors.textMuted} />
            <Text style={[styles.tabText, activeTab === 'panorama' && styles.tabTextActive]}>360° Walk-Through</Text>
          </TouchableOpacity>
        </View>

        {/* Render Image */}
        <View style={styles.renderContainer}>
          <Image source={{ uri: renderImage }} style={styles.renderImage} />
          <View style={styles.qualityBadge}>
            <MaterialIcons name="verified" size={14} color={colors.success} />
            <Text style={styles.qualityText}>Quality: 94%</Text>
          </View>
          {activeTab === 'panorama' && (
            <View style={styles.panoramaOverlay}>
              <MaterialIcons name="360" size={56} color="#fff" />
              <Text style={styles.panoramaText}>Tap to enter 360° view</Text>
              <Text style={styles.panoramaSubtext}>Gaussian Splatting powered</Text>
            </View>
          )}
        </View>

        {/* Share Actions */}
        <View style={styles.actionGrid}>
          <TouchableOpacity style={styles.actionCard} activeOpacity={0.8} onPress={handleShare}>
            <View style={[styles.actionIcon, { backgroundColor: `${colors.primary}15` }]}>
              <MaterialIcons name="share" size={24} color={colors.primary} />
            </View>
            <Text style={styles.actionLabel}>Share Link</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} activeOpacity={0.8}>
            <View style={[styles.actionIcon, { backgroundColor: `${colors.info}15` }]}>
              <MaterialIcons name="qr-code" size={24} color={colors.info} />
            </View>
            <Text style={styles.actionLabel}>QR Code</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} activeOpacity={0.8}>
            <View style={[styles.actionIcon, { backgroundColor: `${colors.success}15` }]}>
              <MaterialIcons name="download" size={24} color={colors.success} />
            </View>
            <Text style={styles.actionLabel}>Download 4K</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Checkout')}
          >
            <View style={[styles.actionIcon, { backgroundColor: `${colors.warning}15` }]}>
              <MaterialIcons name="shopping-cart" size={24} color={colors.warning} />
            </View>
            <Text style={styles.actionLabel}>Buy Items</Text>
          </TouchableOpacity>
        </View>

        {/* Budget Summary — ALL INR */}
        <View style={styles.budgetSummary}>
          <View style={styles.budgetHeader}>
            <Text style={styles.budgetTitle}>Budget Summary</Text>
            <Text style={styles.budgetTotal}>{formatINR(budgetTotal)}</Text>
          </View>
          <View style={styles.budgetDivider} />
          {selectedItems.map((item) => (
            <View key={item.id} style={styles.budgetRow}>
              <View style={styles.budgetItemRow}>
                <Image source={{ uri: item.image }} style={styles.budgetItemImage} />
                <View>
                  <Text style={styles.budgetItemName}>{item.name}</Text>
                  <Text style={styles.budgetItemRetailer}>{item.retailer}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.buyBtn}
                onPress={() => handleBuyItem(item.productUrl)}
              >
                <Text style={styles.buyBtnText}>{formatINR(item.priceInr)}</Text>
                <MaterialIcons name="open-in-new" size={12} color={colors.primary} />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Panorama CTA */}
        <TouchableOpacity style={styles.panoramaCta} activeOpacity={0.9}>
          <LinearGradient
            colors={['#1a1a2e', '#16213e']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.panoramaCtaGradient}
          >
            <MaterialIcons name="360" size={28} color="#fff" />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.panoramaCtaTitle}>Walk Through This Room</Text>
              <Text style={styles.panoramaCtaSubtitle}>Experience your design in 360° with Gaussian Splatting</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color="rgba(255,255,255,0.6)" />
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingTop: spacing['4xl'], paddingHorizontal: spacing.xl },
  backBtn: {
    width: 40, height: 40, borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLowest, alignItems: 'center', justifyContent: 'center',
    ...shadows.soft, marginBottom: spacing.lg,
  },
  title: { ...typography.h1, color: colors.textPrimary, marginBottom: spacing.lg },
  tabRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.base },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, paddingVertical: spacing.md, borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLow,
  },
  tabActive: { backgroundColor: colors.primary },
  tabText: { ...typography.captionBold, color: colors.textMuted },
  tabTextActive: { color: '#fff' },
  renderContainer: {
    height: 260, borderRadius: borderRadius.xl,
    overflow: 'hidden', ...shadows.soft, position: 'relative', marginBottom: spacing.xl,
  },
  renderImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  qualityBadge: {
    position: 'absolute', top: spacing.md, right: spacing.md,
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs, borderRadius: borderRadius.full,
  },
  qualityText: { ...typography.small, color: colors.success, fontWeight: '700' },
  panoramaOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center', justifyContent: 'center',
  },
  panoramaText: { ...typography.bodyBold, color: '#fff', marginTop: spacing.md },
  panoramaSubtext: { ...typography.caption, color: 'rgba(255,255,255,0.6)' },
  actionGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: spacing.md, marginBottom: spacing.xl,
  },
  actionCard: {
    width: '47%', backgroundColor: colors.surfaceLowest,
    borderRadius: borderRadius.lg, padding: spacing.base,
    alignItems: 'center', gap: spacing.sm, ...shadows.soft,
  },
  actionIcon: {
    width: 48, height: 48, borderRadius: borderRadius.base,
    alignItems: 'center', justifyContent: 'center',
  },
  actionLabel: { ...typography.captionBold, color: colors.textPrimary },
  budgetSummary: {
    backgroundColor: colors.surfaceLowest, borderRadius: borderRadius.xl,
    padding: spacing.lg, ...shadows.soft, marginBottom: spacing.xl,
  },
  budgetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  budgetTitle: { ...typography.h3, color: colors.textPrimary },
  budgetTotal: { ...typography.h2, color: colors.success },
  budgetDivider: { height: 1, backgroundColor: colors.surfaceHigh, marginVertical: spacing.md },
  budgetRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: spacing.sm,
  },
  budgetItemRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  budgetItemImage: {
    width: 40, height: 40, borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceLow,
  },
  budgetItemName: { ...typography.captionBold, color: colors.textPrimary },
  budgetItemRetailer: { ...typography.small, color: colors.textMuted },
  buyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    backgroundColor: `${colors.primary}10`, paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs, borderRadius: borderRadius.full,
  },
  buyBtnText: { ...typography.captionBold, color: colors.primary },
  panoramaCta: { borderRadius: borderRadius.xl, overflow: 'hidden', ...shadows.soft },
  panoramaCtaGradient: {
    flexDirection: 'row', alignItems: 'center', padding: spacing.lg,
  },
  panoramaCtaTitle: { ...typography.bodyBold, color: '#fff' },
  panoramaCtaSubtitle: { ...typography.small, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
});
