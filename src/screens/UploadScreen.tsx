import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ImageBackground,
  StyleSheet,
  ScrollView,
  Dimensions,
  Animated,
  Switch,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows, typography } from '../theme/theme';
import { sampleRooms } from '../data/mockProjects';
import { useStore } from '../store/store';
import { connectUploadPipeline } from '../services/websocket';

const { width } = Dimensions.get('window');
type CaptureMode = 'photo' | 'scan3d' | 'video';

export default function UploadScreen({ navigation }: any) {
  const store = useStore();
  const [mode, setMode] = useState<CaptureMode>('photo');
  const [isScanMode, setIsScanMode] = useState(false);
  const [declutterEnabled, setDeclutterEnabled] = useState(true);
  const [meshProgress, setMeshProgress] = useState(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isScanMode) {
      const interval = setInterval(() => {
        setMeshProgress((p) => (p >= 100 ? 100 : p + 2));
      }, 200);
      return () => clearInterval(interval);
    } else {
      setMeshProgress(0);
    }
  }, [isScanMode]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // ── Core upload handler — 0ms response ──
  const handleImageSelected = (imageUri: string) => {
    // Reset any previous pipeline state so Analysis screen starts fresh
    store.resetPipeline();

    // 0ms — set blob URL in store immediately, navigate instantly
    const uploadId = 'upload-' + Date.now();
    store.setUpload(uploadId, imageUri);
    store.setUploadStatus('uploading');

    // Navigate to processing screen IMMEDIATELY — no waiting for network
    navigation.navigate('Analysis', { imageUri });

    // ~200ms — background: start the real AI pipeline
    setTimeout(() => {
      store.setUploadStatus('processing');
      connectUploadPipeline(uploadId);
    }, 200);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      // On web: URL.createObjectURL gives instant local preview
      // On native: the file:// URI works the same
      handleImageSelected(uri);
    }
  };

  // AR Scan mode — full viewfinder
  if (isScanMode) {
    return (
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80' }}
        style={styles.scanContainer}
      >
        <View style={styles.scanTopBar}>
          <TouchableOpacity style={styles.scanBackBtn} onPress={() => setIsScanMode(false)}>
            <MaterialIcons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={styles.declutterPill}>
            <MaterialIcons name="auto-awesome" size={16} color={colors.primary} />
            <Text style={styles.declutterText}>AI De-clutter</Text>
            <Switch
              value={declutterEnabled}
              onValueChange={setDeclutterEnabled}
              trackColor={{ false: colors.surfaceHigh, true: colors.primaryContainer }}
              thumbColor={declutterEnabled ? colors.primary : colors.surfaceHighest}
              style={{ transform: [{ scale: 0.7 }] }}
            />
          </View>
          <TouchableOpacity style={styles.scanBackBtn}>
            <MaterialIcons name="account-circle" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.arGrid}>
          <View style={styles.meshBadge}>
            <Text style={styles.meshPercent}>{Math.min(meshProgress, 100)}%</Text>
            <Text style={styles.meshLabel}>MESH</Text>
          </View>
          <View style={[styles.cornerBracket, { top: 40, left: 40 }]} />
          <View style={[styles.cornerBracket, { top: 40, right: 40, transform: [{ rotate: '90deg' }] }]} />
          <View style={[styles.cornerBracket, { bottom: 100, left: 40, transform: [{ rotate: '-90deg' }] }]} />
          <View style={[styles.cornerBracket, { bottom: 100, right: 40, transform: [{ rotate: '180deg' }] }]} />
        </View>

        <View style={styles.instructionPill}>
          <Text style={styles.instructionText}>Pan slowly across the room</Text>
        </View>

        <View style={styles.modeTabBar}>
          {(['photo', 'scan3d', 'video'] as CaptureMode[]).map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.modeTab, mode === m && styles.modeTabActive]}
              onPress={() => setMode(m)}
            >
              <Text style={[styles.modeTabText, mode === m && styles.modeTabTextActive]}>
                {m === 'scan3d' ? 'SCAN 3D' : m.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.captureRow}>
          <Animated.View style={[styles.captureOuter, { transform: [{ scale: pulseAnim }] }]}>
            <TouchableOpacity
              style={styles.captureBtn}
              onPress={() => {
                setIsScanMode(false);
                handleImageSelected(
                  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80'
                );
              }}
            >
              <View style={styles.captureInnerBtn} />
            </TouchableOpacity>
          </Animated.View>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=100&q=80' }}
            style={styles.thumbnailPreview}
          />
        </View>
      </ImageBackground>
    );
  }

  // Default Upload view
  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.heroTitle}>Capture your{'\n'}<Text style={styles.heroAccent}>space.</Text></Text>
        <Text style={styles.heroSubtitle}>
          Use your camera to scan any room with AI-powered precision.
          Create the home you've always imagined.
        </Text>

        <TouchableOpacity style={styles.uploadZone} activeOpacity={0.8} onPress={pickImage}>
          <View style={styles.uploadIconCircle}>
            <MaterialIcons name="add-a-photo" size={28} color={colors.primary} />
          </View>
          <Text style={styles.uploadTitle}>Upload Room Photo</Text>
          <Text style={styles.uploadHint}>JPEG, PNG, or HEIC up to 20 MB</Text>
          <View style={styles.chooseBtn}>
            <Text style={styles.chooseBtnText}>Choose Photo</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionCard} activeOpacity={0.8}>
            <View style={[styles.actionIcon, { backgroundColor: `${colors.info}12` }]}>
              <MaterialIcons name="camera-alt" size={22} color={colors.info} />
            </View>
            <Text style={styles.actionLabel}>Take Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            activeOpacity={0.8}
            onPress={() => { setMode('scan3d'); setIsScanMode(true); }}
          >
            <View style={[styles.actionIcon, { backgroundColor: `${colors.success}12` }]}>
              <MaterialIcons name="sensors" size={22} color={colors.success} />
            </View>
            <Text style={styles.actionLabel}>Scan 3D</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} activeOpacity={0.8}>
            <View style={[styles.actionIcon, { backgroundColor: `${colors.warning}12` }]}>
              <MaterialIcons name="draw" size={22} color={colors.warning} />
            </View>
            <Text style={styles.actionLabel}>Draw Plan</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sampleDivider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or try a sample</Text>
          <View style={styles.dividerLine} />
        </View>

        <Text style={styles.sampleTitle}>Sample Rooms</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sampleRow}>
          {sampleRooms.map((room) => (
            <TouchableOpacity
              key={room.id}
              style={styles.sampleCard}
              activeOpacity={0.85}
              onPress={() => handleImageSelected(room.image)}
            >
              <Image source={{ uri: room.image }} style={styles.sampleImage} />
              <Text style={styles.sampleLabel}>{room.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingTop: spacing['4xl'] },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.surfaceLowest,
    alignItems: 'center', justifyContent: 'center',
    marginLeft: spacing.xl, marginBottom: spacing.lg,
    ...shadows.soft,
  },
  heroTitle: {
    fontSize: 34, fontWeight: '700', letterSpacing: -0.5,
    color: colors.textPrimary, paddingHorizontal: spacing.xl, lineHeight: 42,
  },
  heroAccent: { color: colors.primary, fontStyle: 'italic' },
  heroSubtitle: {
    ...typography.body, color: colors.textSecondary,
    paddingHorizontal: spacing.xl, marginTop: spacing.md, marginBottom: spacing.xl, lineHeight: 24,
  },
  uploadZone: {
    marginHorizontal: spacing.xl, backgroundColor: colors.surfaceLow,
    borderRadius: borderRadius.xl, padding: spacing['2xl'], alignItems: 'center',
    borderWidth: 2, borderStyle: 'dashed', borderColor: colors.primaryContainer, marginBottom: spacing.xl,
  },
  uploadIconCircle: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: `${colors.primary}12`,
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md,
  },
  uploadTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.xs },
  uploadHint: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.lg },
  chooseBtn: {
    backgroundColor: colors.primary, paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md, borderRadius: borderRadius.full,
  },
  chooseBtnText: { ...typography.captionBold, color: colors.onPrimary },
  actionRow: {
    flexDirection: 'row', paddingHorizontal: spacing.xl, gap: spacing.md, marginBottom: spacing.xl,
  },
  actionCard: {
    flex: 1, backgroundColor: colors.surfaceLowest,
    borderRadius: borderRadius.lg, padding: spacing.base,
    alignItems: 'center', gap: spacing.sm, ...shadows.soft,
  },
  actionIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { ...typography.captionBold, color: colors.textPrimary },
  sampleDivider: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.xl, marginBottom: spacing.lg,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.surfaceHigh },
  dividerText: { ...typography.caption, color: colors.textMuted, marginHorizontal: spacing.md },
  sampleTitle: { ...typography.h3, color: colors.textPrimary, paddingHorizontal: spacing.xl, marginBottom: spacing.md },
  sampleRow: { paddingHorizontal: spacing.xl, gap: spacing.md },
  sampleCard: { width: width * 0.55, borderRadius: borderRadius.lg, overflow: 'hidden', ...shadows.soft },
  sampleImage: { width: '100%', height: 130, resizeMode: 'cover' },
  sampleLabel: {
    ...typography.captionBold, color: colors.textPrimary,
    padding: spacing.md, backgroundColor: colors.surfaceLowest,
  },
  scanContainer: { flex: 1 },
  scanTopBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.lg, paddingTop: spacing['4xl'],
  },
  scanBackBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center',
  },
  declutterPill: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs, borderRadius: borderRadius.full,
  },
  declutterText: { ...typography.captionBold, color: colors.textPrimary },
  arGrid: { flex: 1, position: 'relative' },
  meshBadge: {
    position: 'absolute', top: spacing.lg, right: spacing.lg,
    width: 56, height: 56, borderRadius: 28,
    borderWidth: 3, borderColor: colors.primaryContainer,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  meshPercent: { ...typography.captionBold, color: colors.primary },
  meshLabel: { ...typography.tiny, color: colors.textMuted, fontSize: 8 },
  cornerBracket: {
    position: 'absolute', width: 40, height: 40,
    borderLeftWidth: 2, borderTopWidth: 2,
    borderColor: 'rgba(0, 210, 180, 0.6)',
  },
  instructionPill: {
    alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
    borderRadius: borderRadius.full, marginBottom: spacing.md,
  },
  instructionText: { ...typography.caption, color: '#fff' },
  modeTabBar: {
    flexDirection: 'row', alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: borderRadius.full, padding: spacing.xs,
    marginBottom: spacing.lg, gap: spacing.xs,
  },
  modeTab: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: borderRadius.full },
  modeTabActive: { backgroundColor: colors.primary },
  modeTabText: { ...typography.captionBold, color: 'rgba(255,255,255,0.6)' },
  modeTabTextActive: { color: '#fff' },
  captureRow: {
    alignItems: 'center', justifyContent: 'center',
    paddingBottom: spacing['3xl'], flexDirection: 'row', gap: spacing.lg,
  },
  captureOuter: {
    width: 72, height: 72, borderRadius: 36,
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center', justifyContent: 'center',
  },
  captureBtn: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center',
  },
  captureInnerBtn: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#fff' },
  thumbnailPreview: {
    width: 44, height: 44, borderRadius: borderRadius.md,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
  },
});
