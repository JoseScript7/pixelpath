import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  TextInput,
  FlatList,
  Linking,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows, typography } from '../theme/theme';
import { mockFurniture, furnitureCategories } from '../data/mockFurniture';
import { formatINR } from '../utils/currency';

export default function CatalogScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered = mockFurniture.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Furniture Catalog</Text>
        <Text style={styles.subtitle}>10,000+ items from Pepperfry, Urban Ladder & more</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={22} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search furniture..."
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <MaterialIcons name="close" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryRow}
      >
        {furnitureCategories.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Product Grid — ALL INR */}
      <FlatList
        data={filtered}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.gridRow}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.productCard}
            activeOpacity={0.9}
            onPress={() => Linking.openURL(item.productUrl).catch(() => {})}
          >
            <View style={styles.productImageContainer}>
              <Image source={{ uri: item.image }} style={styles.productImage} />
              {item.sustainable && (
                <View style={styles.ecoBadge}>
                  <MaterialIcons name="eco" size={12} color={colors.success} />
                  <Text style={styles.ecoText}>Eco</Text>
                </View>
              )}
              <View style={styles.matchBadge}>
                <Text style={styles.matchText}>{Math.round(item.matchScore * 100)}% match</Text>
              </View>
            </View>
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.productMaterial}>{item.material}</Text>
              <View style={styles.productFooter}>
                <Text style={styles.productPrice}>{formatINR(item.priceInr)}</Text>
                <View style={styles.retailerBadge}>
                  <Text style={styles.retailerText}>{item.retailer}</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialIcons name="search-off" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>No items found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing['4xl'], paddingBottom: spacing.md },
  title: { ...typography.h1, color: colors.textPrimary },
  subtitle: { ...typography.caption, color: colors.textMuted, marginTop: spacing.xs },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: spacing.xl, paddingHorizontal: spacing.base,
    height: 48, backgroundColor: colors.surfaceLowest,
    borderRadius: borderRadius.full, gap: spacing.sm,
    ...shadows.soft, marginBottom: spacing.md,
  },
  searchInput: { flex: 1, ...typography.body, color: colors.textPrimary },
  categoryRow: { paddingHorizontal: spacing.xl, gap: spacing.sm, paddingBottom: spacing.base },
  categoryChip: {
    paddingHorizontal: spacing.base, paddingVertical: spacing.sm,
    borderRadius: borderRadius.full, backgroundColor: colors.surfaceLowest, ...shadows.soft,
  },
  categoryChipActive: { backgroundColor: colors.primary },
  categoryText: { ...typography.captionBold, color: colors.textSecondary },
  categoryTextActive: { color: '#fff' },
  grid: { paddingHorizontal: spacing.xl, paddingBottom: 100 },
  gridRow: { gap: spacing.md, marginBottom: spacing.md },
  productCard: {
    flex: 1, backgroundColor: colors.surfaceLowest,
    borderRadius: borderRadius.lg, overflow: 'hidden', ...shadows.soft,
  },
  productImageContainer: { height: 140, position: 'relative' },
  productImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  ecoBadge: {
    position: 'absolute', top: spacing.sm, left: spacing.sm,
    flexDirection: 'row', alignItems: 'center', gap: 2,
    backgroundColor: `${colors.success}20`, paddingHorizontal: spacing.sm,
    paddingVertical: 2, borderRadius: borderRadius.full,
  },
  ecoText: { ...typography.tiny, color: colors.success },
  matchBadge: {
    position: 'absolute', bottom: spacing.sm, right: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: spacing.sm,
    paddingVertical: 2, borderRadius: borderRadius.full,
  },
  matchText: { ...typography.tiny, color: '#fff' },
  productInfo: { padding: spacing.md },
  productName: { ...typography.captionBold, color: colors.textPrimary },
  productMaterial: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  productFooter: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: spacing.sm,
  },
  productPrice: { ...typography.bodyBold, color: colors.primary },
  retailerBadge: {
    backgroundColor: colors.surfaceLow, paddingHorizontal: spacing.sm,
    paddingVertical: 2, borderRadius: borderRadius.sm,
  },
  retailerText: { ...typography.tiny, color: colors.textSecondary },
  emptyState: {
    alignItems: 'center', justifyContent: 'center',
    paddingVertical: spacing['4xl'], gap: spacing.md,
  },
  emptyText: { ...typography.body, color: colors.textMuted },
});
