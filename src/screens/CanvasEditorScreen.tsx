import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { MaterialIcons, Ionicons, Feather } from '@expo/vector-icons';
import { SvgXml } from 'react-native-svg';
import { colors, spacing, borderRadius, shadows, typography } from '../theme/theme';
import { useStore } from '../store/store';
import { formatINR } from '../utils/currency';
import { connectRenderPipeline } from '../services/websocket';
import { mockFurniture } from '../data/mockFurniture';
import { translateDesignInstruction } from '../services/geminiVision';

const { width, height } = Dimensions.get('window');
type ViewMode = '2D' | '3D' | 'Walkthrough';
type CatalogCategory = 'All' | 'Seating' | 'Tables' | 'Lighting' | 'Decor';

export default function CanvasEditorScreen({ navigation, route }: any) {
  const store = useStore();
  
  // HomeByMe-like State
  const [viewMode, setViewMode] = useState<ViewMode>('3D');
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CatalogCategory>('All');
  const [isRenderingHD, setIsRenderingHD] = useState(false);

  const style = route?.params?.style || store.selectedStyle || 'scandinavian';
  const timeOfDay = route?.params?.timeOfDay || store.selectedTimeOfDay || 'afternoon';

  // WS-driven state
  const renderUrl = useStore((s) => s.renderUrl);
  const renderProgress = useStore((s) => s.renderProgress);
  const renderJobStatus = useStore((s) => s.renderJobStatus);
  const budgetInr = useStore((s) => s.budgetInr);
  const sceneGraph = useStore((s) => s.sceneGraph);
  const splatViewerUrl = useStore((s) => s.splatViewerUrl);
  const activeQuickAction = useStore((s) => s.activeQuickAction);
  const segmentation = useStore((s) => s.segmentation);
  const nlpTranslated = useStore((s) => s.nlpTranslated);
  const nlpStatus = useStore((s) => s.nlpStatus);

  // NLP Design Bar state
  const [designInput, setDesignInput] = useState('');

  const QUICK_ACTIONS = [
    { label: 'Add Area Rug', instruction: 'add a large area rug under the furniture' },
    { label: 'Change to Walnut', instruction: 'change all wood furniture to dark walnut' },
    { label: 'Swap Lamp', instruction: 'replace the lamp with a modern arc floor lamp' },
    { label: 'Remove Table', instruction: 'remove the coffee table' },
    { label: 'Add Plants', instruction: 'add indoor plants and greenery throughout the room' },
  ];

  const isRendering = renderJobStatus === 'loading';
  const isRenderComplete = renderJobStatus === 'complete';

  // Room image: render result from WS, or fallback
  const roomImage = renderUrl
    || route?.params?.imageUri
    || 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=90&auto=format&fit=crop';

  // Filter Catalog
  const filteredCatalog = selectedCategory === 'All' 
    ? mockFurniture 
    : mockFurniture.filter(item => {
        if (selectedCategory === 'Seating') return item.name.toLowerCase().includes('sofa') || item.name.toLowerCase().includes('chair');
        if (selectedCategory === 'Tables') return item.name.toLowerCase().includes('table') || item.name.toLowerCase().includes('desk');
        if (selectedCategory === 'Lighting') return item.name.toLowerCase().includes('lamp') || item.name.toLowerCase().includes('light');
        if (selectedCategory === 'Decor') return item.name.toLowerCase().includes('rug') || item.name.toLowerCase().includes('plant') || item.name.toLowerCase().includes('art');
        return true;
      });

  // Action: Add Furniture
  const handleAddFurniture = (item: typeof mockFurniture[0]) => {
    setIsCatalogOpen(false);
    store.setActiveQuickAction(`Add ${item.name}`);
    store.setQuickActionStatus('loading');
    store.setRenderJobStatus('loading');
    store.setRenderProgress(0);

    // Start a new render pipeline to "add" the item
    connectRenderPipeline(style, timeOfDay);
  };

  // Action: Generate HD Render
  const handleGenerateHD = () => {
    setIsRenderingHD(true);
    store.setRenderJobStatus('loading');
    store.setRenderProgress(0);
    connectRenderPipeline(style, timeOfDay);
  };

  // Action: NLP Design Instruction
  const handleDesignInstruction = async (instruction: string) => {
    if (!instruction.trim()) return;
    store.setNlpStatus('loading');
    store.setActiveQuickAction(instruction);

    try {
      const translated = await translateDesignInstruction(instruction);
      store.setNlpTranslated(translated);
      store.setNlpStatus('complete');

      // Trigger re-render with the translated prompt
      store.setRenderJobStatus('loading');
      store.setRenderProgress(0);
      connectRenderPipeline(style, timeOfDay);
    } catch {
      store.setNlpStatus('error');
    }

    setDesignInput('');
    setTimeout(() => {
      store.setActiveQuickAction(null);
    }, 3000);
  };

  // Mock SVG if real backend parsing failed
  const baseSvg = segmentation?.svg || `
    <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="512" height="512" fill="#f8f6f0" />
      <line x1="50" y1="50" x2="462" y2="50" stroke="#2d2d2d" stroke-width="8" />
      <line x1="462" y1="50" x2="462" y2="462" stroke="#2d2d2d" stroke-width="8" />
      <line x1="462" y1="462" x2="50" y2="462" stroke="#2d2d2d" stroke-width="8" />
      <line x1="50" y1="462" x2="50" y2="50" stroke="#2d2d2d" stroke-width="8" />
      <line x1="150" y1="462" x2="250" y2="462" stroke="#4A90D9" stroke-width="12" />
      <text x="256" y="256" font-family="sans-serif" font-size="24" fill="#a0a0a0" text-anchor="middle">Processing floor plan...</text>
    </svg>
  `;

  return (
    <View style={styles.container}>
      
      {/* ── HEADER (HomeByMe Style) ── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        
        <View style={styles.titleContainer}>
          <Text style={styles.projectTitle}>My {segmentation?.roomType || 'Living Room'}</Text>
          <Text style={styles.projectSubtitle}>
            {segmentation?.dimensions ? `${segmentation.dimensions.width_ft} x ${segmentation.dimensions.depth_ft} ft` : 'Dimensions auto-calculating'}
          </Text>
        </View>

        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Export')}>
          <Feather name="shopping-bag" size={20} color={colors.textPrimary} />
          {budgetInr > 0 && <View style={styles.badge} />}
        </TouchableOpacity>
      </View>

      {/* ── MAIN VIEWPORT ── */}
      <View style={styles.viewport}>
        
        {/* VIEW: 2D Blueprint SVG */}
        {viewMode === '2D' && (
          <View style={styles.svgContainer}>
            <SvgXml xml={baseSvg} width="100%" height="100%" style={styles.svgElement} />
            <View style={styles.blueprintOverlay}>
              <MaterialIcons name="straighten" size={20} color={colors.textMuted} />
              <Text style={styles.blueprintText}>Scale: 1px = 1inch</Text>
            </View>
          </View>
        )}

        {/* VIEW: 3D Rendered Scene */}
        {viewMode === '3D' && (
          <>
            {isRendering ? (
              <View style={[styles.viewportImage, styles.renderLoading]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.renderLoadingText}>Generating HQ Render...</Text>
                <Text style={styles.renderLoadingSub}>{renderProgress}%</Text>
              </View>
            ) : (
              <Image source={{ uri: roomImage }} style={styles.viewportImage} />
            )}
            
            {/* Quick action toast */}
            {activeQuickAction && (
              <View style={styles.actionToast}>
                <ActivityIndicator size="small" color="#fff" style={{marginRight: 8}}/>
                <Text style={styles.actionToastText}>Applying: {activeQuickAction}</Text>
              </View>
            )}
          </>
        )}

        {/* VIEW: Walkthrough (Luma Splat) */}
        {viewMode === 'Walkthrough' && (
          <View style={[styles.viewportImage, styles.renderLoading]}>
             <MaterialIcons name="360" size={40} color={colors.primary} />
             <Text style={styles.renderLoadingText}>360° Panorama Ready</Text>
             <Text style={styles.renderLoadingSub}>Powered by Gaussian Splatting</Text>
          </View>
        )}

        {/* ── VIEWPORT CONTROLS ── */}
        <View style={styles.viewportControls}>
          <View style={styles.modeToggle}>
            {(['2D', '3D', 'Walkthrough'] as ViewMode[]).map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[styles.modeBtn, viewMode === mode && styles.modeBtnActive]}
                onPress={() => setViewMode(mode)}
              >
                <Text style={[styles.modeText, viewMode === mode && styles.modeTextActive]}>
                  {mode}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Action buttons on the right */}
          <View style={styles.rightActions}>
            <TouchableOpacity style={styles.floatingBtn}>
              <MaterialIcons name="layers" size={20} color={colors.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.floatingBtn} onPress={handleGenerateHD}>
              <MaterialIcons name="camera" size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* ── NLP DESIGN BAR ── */}
      <View style={styles.nlpBar}>
        {/* Quick Action Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickChipsRow}
        >
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.label}
              style={[
                styles.quickChip,
                activeQuickAction === action.instruction && styles.quickChipActive,
              ]}
              onPress={() => handleDesignInstruction(action.instruction)}
              disabled={nlpStatus === 'loading'}
            >
              {activeQuickAction === action.instruction && nlpStatus === 'loading' ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={[
                  styles.quickChipText,
                  activeQuickAction === action.instruction && styles.quickChipTextActive,
                ]}>{action.label}</Text>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Translated prompt label */}
        {nlpTranslated && (
          <View style={styles.translatedRow}>
            <MaterialIcons name="auto-awesome" size={12} color={colors.primary} />
            <Text style={styles.translatedText} numberOfLines={1}>
              AI understood: {nlpTranslated}
            </Text>
          </View>
        )}

        {/* Text Input */}
        <View style={styles.nlpInputRow}>
          <TextInput
            style={styles.nlpInput}
            placeholder="Describe a change... e.g. 'make it warmer'"
            placeholderTextColor={colors.textMuted}
            value={designInput}
            onChangeText={setDesignInput}
            onSubmitEditing={() => handleDesignInstruction(designInput)}
            returnKeyType="send"
          />
          <TouchableOpacity
            style={[
              styles.nlpSendBtn,
              !designInput.trim() && styles.nlpSendBtnDisabled,
            ]}
            onPress={() => handleDesignInstruction(designInput)}
            disabled={!designInput.trim() || nlpStatus === 'loading'}
          >
            {nlpStatus === 'loading' ? (
              <ActivityIndicator size="small" color={colors.onPrimary} />
            ) : (
              <MaterialIcons name="send" size={18} color={colors.onPrimary} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* ── BOTTOM TOOLBAR (HomeByMe Style) ── */}
      <View style={styles.bottomToolbar}>
        <TouchableOpacity style={styles.toolbarBtn} onPress={() => setIsCatalogOpen(true)}>
          <Feather name="plus-circle" size={24} color={colors.primary} />
          <Text style={styles.toolbarBtnTextActive}>Add Product</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.toolbarBtn} onPress={handleGenerateHD}>
          <Feather name="image" size={24} color={colors.textSecondary} />
          <Text style={styles.toolbarBtnText}>HD Render</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.toolbarBtn} onPress={() => navigation.navigate('Export')}>
          <Feather name="list" size={24} color={colors.textSecondary} />
          <Text style={styles.toolbarBtnText}>Summary</Text>
        </TouchableOpacity>
      </View>

      {/* ── CATALOG BOTTOM SHEET ── */}
      {isCatalogOpen && (
        <View style={styles.catalogSheet}>
          <View style={styles.catalogHeader}>
            <Text style={styles.catalogTitle}>Furniture Catalog</Text>
            <TouchableOpacity onPress={() => setIsCatalogOpen(false)}>
              <MaterialIcons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Categories */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {(['All', 'Seating', 'Tables', 'Lighting', 'Decor'] as CatalogCategory[]).map(cat => (
              <TouchableOpacity 
                key={cat} 
                style={[styles.categoryPill, selectedCategory === cat && styles.categoryPillActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Product Grid */}
          <ScrollView contentContainerStyle={styles.catalogGrid}>
            {filteredCatalog.map(item => (
              <TouchableOpacity 
                key={item.id} 
                style={styles.productCard}
                onPress={() => handleAddFurniture(item)}
              >
                <Image source={{ uri: item.image }} style={styles.productImg} />
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.productBrand}>{item.retailer}</Text>
                  <Text style={styles.productPrice}>{formatINR(item.priceInr)}</Text>
                </View>
                <View style={styles.addIcon}>
                  <MaterialIcons name="add" size={16} color="#fff" />
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  
  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: spacing.xl * 1.5, paddingBottom: spacing.md, paddingHorizontal: spacing.lg,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: colors.surfaceHigh,
    zIndex: 10,
  },
  iconBtn: { padding: spacing.xs, position: 'relative' },
  badge: {
    position: 'absolute', top: 4, right: 4, width: 8, height: 8, 
    borderRadius: 4, backgroundColor: colors.error,
  },
  titleContainer: { alignItems: 'center' },
  projectTitle: { ...typography.bodyBold, color: colors.textPrimary },
  projectSubtitle: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  
  // Viewport
  viewport: { flex: 1, backgroundColor: '#f0f0f0', position: 'relative' },
  viewportImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  
  // SVG 2D Floor Plan
  svgContainer: { flex: 1, backgroundColor: '#f8f6f0', alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  svgElement: { width: '100%', height: '100%' },
  blueprintOverlay: {
    position: 'absolute', bottom: spacing.lg, left: spacing.lg,
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.8)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20
  },
  blueprintText: { ...typography.caption, color: colors.textMuted },
  
  // Render loading
  renderLoading: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceLow },
  renderLoadingText: { ...typography.h3, color: colors.primary, marginTop: spacing.md },
  renderLoadingSub: { ...typography.body, color: colors.textMuted, marginTop: 4 },
  
  // Active Action Toast
  actionToast: {
    position: 'absolute', top: spacing.xl, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
  },
  actionToastText: { ...typography.captionBold, color: '#fff' },

  // Viewport Controls (Overlay)
  viewportControls: {
    position: 'absolute', bottom: spacing.lg, left: spacing.lg, right: spacing.lg,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
  },
  modeToggle: {
    backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: borderRadius.full,
    flexDirection: 'row', padding: 4, ...shadows.soft,
  },
  modeBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: borderRadius.full },
  modeBtnActive: { backgroundColor: '#fff', ...shadows.soft },
  modeText: { ...typography.captionBold, color: colors.textMuted },
  modeTextActive: { color: colors.primary },
  
  rightActions: { gap: spacing.sm },
  floatingBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center', justifyContent: 'center', ...shadows.soft,
  },

  // NLP Design Bar
  nlpBar: {
    backgroundColor: colors.surfaceLowest,
    borderTopWidth: 1, borderTopColor: colors.surfaceLow,
    paddingBottom: spacing.xs,
  },
  quickChipsRow: {
    flexDirection: 'row', gap: spacing.sm,
    paddingHorizontal: spacing.base, paddingVertical: spacing.sm,
  },
  quickChip: {
    paddingHorizontal: spacing.base, paddingVertical: spacing.xs,
    borderRadius: borderRadius.full, backgroundColor: colors.surfaceLow,
    minWidth: 50, alignItems: 'center',
  },
  quickChipActive: {
    backgroundColor: colors.primaryContainer,
    borderWidth: 1, borderColor: colors.primary,
  },
  quickChipText: { ...typography.caption, color: colors.textSecondary },
  quickChipTextActive: { color: colors.primary, fontWeight: '600' },
  translatedRow: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: spacing.base, paddingBottom: spacing.xs,
  },
  translatedText: { ...typography.small, color: colors.textMuted, flex: 1 },
  nlpInputRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.sm, gap: spacing.xs,
  },
  nlpInput: {
    flex: 1, height: 40, borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLow, paddingHorizontal: spacing.base,
    ...typography.body, color: colors.textPrimary,
  },
  nlpSendBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  nlpSendBtnDisabled: { backgroundColor: colors.surfaceHigh },

  // Bottom Toolbar
  bottomToolbar: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center',
    backgroundColor: '#fff', paddingVertical: spacing.md, paddingBottom: spacing.xl,
    borderTopWidth: 1, borderTopColor: colors.surfaceHigh, zIndex: 10,
  },
  toolbarBtn: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  toolbarBtnText: { ...typography.small, color: colors.textSecondary },
  toolbarBtnTextActive: { ...typography.small, color: colors.primary, fontWeight: '600' },

  // Catalog Sheet
  catalogSheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: height * 0.7,
    backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    ...shadows.glow, zIndex: 100, elevation: 10,
  },
  catalogHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.surfaceHigh,
  },
  catalogTitle: { ...typography.h3, color: colors.textPrimary },
  categoryScroll: { flexGrow: 0, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  categoryPill: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: colors.surfaceLow, marginRight: 8, height: 36,
  },
  categoryPillActive: { backgroundColor: colors.textPrimary },
  categoryText: { ...typography.captionBold, color: colors.textSecondary },
  categoryTextActive: { color: '#fff' },
  
  // Grid
  catalogGrid: {
    flexDirection: 'row', flexWrap: 'wrap', padding: spacing.md, justifyContent: 'space-between',
    paddingBottom: spacing['3xl'],
  },
  productCard: {
    width: '48%', backgroundColor: '#fff', borderRadius: 12, marginBottom: spacing.md,
    ...shadows.soft, overflow: 'hidden', position: 'relative',
  },
  productImg: { width: '100%', height: 120, resizeMode: 'cover' },
  productInfo: { padding: 12 },
  productName: { ...typography.captionBold, color: colors.textPrimary },
  productBrand: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  productPrice: { ...typography.bodyBold, color: colors.primary, marginTop: 4 },
  addIcon: {
    position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center'
  }
});
