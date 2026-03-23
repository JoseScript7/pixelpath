import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows, typography } from '../theme/theme';
import { HERO } from '../data/images';
import { useStore } from '../store/store';

const { width, height } = Dimensions.get('window');

export default function AuthScreen({ navigation }: any) {
  const resetPipeline = useStore((s) => s.resetPipeline);

  const handleLogin = () => {
    resetPipeline();
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  return (
    <ImageBackground
      source={{ uri: HERO.auth }}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.card}>
        <Text style={styles.brand}>VISIONA</Text>
        <Text style={styles.tagline}>Design your sanctuary.</Text>

        <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.85} onPress={handleLogin}>
          <MaterialIcons name="phone-android" size={20} color={colors.onPrimary} />
          <Text style={styles.primaryBtnText}>Continue with Phone</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn} activeOpacity={0.85} onPress={handleLogin}>
          <Text style={styles.googleIcon}>G</Text>
          <Text style={styles.secondaryBtnText}>Continue with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tertiaryBtn} activeOpacity={0.85} onPress={handleLogin}>
          <MaterialIcons name="mail-outline" size={18} color={colors.textSecondary} />
          <Text style={styles.tertiaryBtnText}>Continue with Email</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Already have an account? <Text style={styles.signInLink}>Sign In</Text>
          </Text>
          <Text style={styles.legalText}>
            BY CONTINUING, YOU AGREE TO OUR TERMS OF SERVICE & PRIVACY POLICY.
          </Text>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'flex-end' },
  card: {
    backgroundColor: colors.background,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingHorizontal: spacing['2xl'],
    paddingTop: spacing['3xl'],
    paddingBottom: spacing['3xl'],
    ...shadows.soft,
  },
  brand: {
    fontSize: 36, fontWeight: '700', color: colors.primary,
    letterSpacing: -0.5, textAlign: 'center', marginBottom: spacing.sm,
  },
  tagline: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing['2xl'] },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md,
    backgroundColor: colors.primary, paddingVertical: spacing.base,
    borderRadius: borderRadius.full, marginBottom: spacing.md, ...shadows.glow,
  },
  primaryBtnText: { ...typography.bodyBold, color: colors.onPrimary },
  secondaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md,
    backgroundColor: colors.surfaceLow, paddingVertical: spacing.base,
    borderRadius: borderRadius.full, marginBottom: spacing.md,
  },
  googleIcon: { fontSize: 18, fontWeight: '700', color: colors.primary },
  secondaryBtnText: { ...typography.bodyBold, color: colors.textPrimary },
  tertiaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, paddingVertical: spacing.md, marginBottom: spacing.lg,
  },
  tertiaryBtnText: { ...typography.body, color: colors.textSecondary, textDecorationLine: 'underline' },
  footer: { alignItems: 'center', gap: spacing.md },
  footerText: { ...typography.caption, color: colors.textMuted },
  signInLink: { fontWeight: '700', color: colors.primary },
  legalText: { ...typography.tiny, color: colors.textMuted, textAlign: 'center', lineHeight: 16 },
});
