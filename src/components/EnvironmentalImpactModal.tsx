import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows, typography } from '../theme/theme';

interface EnvironmentalImpactModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function EnvironmentalImpactModal({ visible, onClose }: EnvironmentalImpactModalProps) {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <View style={styles.header}>
            <Text style={styles.title}>Environmental Footprint</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialIcons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            <Text style={styles.description}>
              Based on your selected design choices, here is the estimated ecological impact of your room.
            </Text>

            {/* Impact Metric 1 */}
            <View style={styles.metricCard}>
              <View style={styles.metricIconBox}>
                <MaterialIcons name="co2" size={28} color={colors.primaryDark} />
              </View>
              <View style={styles.metricDetails}>
                <Text style={styles.metricTitle}>Carbon Footprint</Text>
                <Text style={styles.metricValue}>-45 kg CO₂e</Text>
                <Text style={styles.metricSub}>compared to standard retail choices</Text>
              </View>
            </View>

            {/* Impact Metric 2 */}
            <View style={styles.metricCard}>
              <View style={styles.metricIconBox}>
                <MaterialIcons name="recycling" size={28} color={colors.primaryDark} />
              </View>
              <View style={styles.metricDetails}>
                <Text style={styles.metricTitle}>Recycled Materials</Text>
                <Text style={styles.metricValue}>62%</Text>
                <Text style={styles.metricSub}>of selection uses circular materials</Text>
              </View>
            </View>

            {/* Impact Metric 3 */}
            <View style={styles.metricCard}>
              <View style={styles.metricIconBox}>
                <MaterialIcons name="local-shipping" size={28} color={colors.primaryDark} />
              </View>
              <View style={styles.metricDetails}>
                <Text style={styles.metricTitle}>Logistics Distance</Text>
                <Text style={styles.metricValue}>&lt; 500 mi radius</Text>
                <Text style={styles.metricSub}>Sourced from local & domestic warehouses</Text>
              </View>
            </View>

            {/* Certifications */}
            <View style={styles.certCard}>
              <Text style={styles.certTitle}>Recognized By</Text>
              <View style={styles.certTags}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>FSC Wood</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>OEKO-TEX Fabrics</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Climate Neutral</Text>
                </View>
              </View>
            </View>
          </ScrollView>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.backgroundLight,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    height: '70%',
    padding: spacing.xl,
    ...shadows.glow,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  closeBtn: {
    padding: spacing.xs,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.full,
  },
  content: {
    paddingBottom: spacing['2xl'],
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  metricCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  metricIconBox: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: `${colors.primaryDark}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  metricDetails: {
    flex: 1,
  },
  metricTitle: {
    ...typography.captionBold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  metricValue: {
    ...typography.h3,
    color: colors.primaryDark,
    marginVertical: 2,
  },
  metricSub: {
    ...typography.tiny,
    color: colors.textMuted,
  },
  certCard: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  certTitle: {
    ...typography.small,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  certTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: '#e6f4ea',
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: '#cce8d6',
  },
  badgeText: {
    ...typography.captionBold,
    color: '#137333',
  },
});
