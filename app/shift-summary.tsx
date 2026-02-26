import React from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  formatCurrency,
  formatDurationHuman,
  formatHourlyRate,
} from '../utils/format';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../utils/theme';

export default function ShiftSummaryScreen(): React.JSX.Element {
  const params = useLocalSearchParams<{
    hourlyRate: string;
    duration: string;
    tips: string;
    tipOuts: string;
    netTips: string;
    baseWage: string;
  }>();

  const hourlyRate = parseFloat(params.hourlyRate ?? '0');
  const duration = parseFloat(params.duration ?? '0');
  const tips = parseFloat(params.tips ?? '0');
  const tipOuts = parseFloat(params.tipOuts ?? '0');
  const netTips = parseFloat(params.netTips ?? '0');
  const baseWage = parseFloat(params.baseWage ?? '2.13');
  const hours = duration / 60;
  const baseEarnings = baseWage * hours;
  const totalEarnings = baseEarnings + netTips;

  // Determine motivational message based on hourly rate
  const getMessage = (): string => {
    if (hourlyRate >= 25) return 'Excellent shift! 🔥';
    if (hourlyRate >= 18) return 'Great shift! 💪';
    if (hourlyRate >= 12) return 'Solid work today.';
    return 'Every shift counts.';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        {/* Message */}
        <Text style={styles.message}>{getMessage()}</Text>

        {/* Hero Rate */}
        <View style={styles.heroContainer}>
          <Text style={styles.heroLabel}>YOUR REAL HOURLY RATE</Text>
          <Text style={styles.heroRate}>{formatHourlyRate(hourlyRate)}</Text>
        </View>

        {/* Breakdown Card */}
        <View style={styles.breakdownCard}>
          <Text style={styles.cardTitle}>SHIFT BREAKDOWN</Text>

          <BreakdownRow
            label={`Base wage (${formatDurationHuman(duration)})`}
            value={formatCurrency(baseEarnings)}
          />
          <BreakdownRow
            label="Gross tips"
            value={formatCurrency(tips)}
            accent
          />
          {tipOuts > 0 && (
            <BreakdownRow
              label="Tip-outs paid"
              value={`−${formatCurrency(tipOuts)}`}
              muted
            />
          )}

          <View style={styles.divider} />

          <BreakdownRow
            label="Total earned"
            value={formatCurrency(totalEarnings)}
            large
            accent
          />
          <BreakdownRow
            label="Effective hourly rate"
            value={formatHourlyRate(hourlyRate)}
            large
          />
        </View>

        {/* TODO: RevenueCat gate — earnings trend graph for Pro users */}

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => router.replace('/(tabs)/dashboard')}
            activeOpacity={0.85}
            accessibilityLabel="View earnings dashboard"
            accessibilityRole="button"
          >
            <Text style={styles.primaryBtnText}>View Dashboard →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => router.replace('/(tabs)/')}
            activeOpacity={0.85}
            accessibilityLabel="Start new shift"
            accessibilityRole="button"
          >
            <Text style={styles.secondaryBtnText}>Start New Shift</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

interface BreakdownRowProps {
  label: string;
  value: string;
  accent?: boolean;
  muted?: boolean;
  large?: boolean;
}

function BreakdownRow({ label, value, accent, muted, large }: BreakdownRowProps): React.JSX.Element {
  return (
    <View style={styles.breakdownRow}>
      <Text
        style={[
          styles.breakdownLabel,
          muted && { color: Colors.textMuted },
          large && { color: Colors.textPrimary, fontWeight: '600' },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          styles.breakdownValue,
          accent && { color: Colors.gold },
          muted && { color: Colors.textMuted },
          large && styles.breakdownValueLarge,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  inner: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl,
    justifyContent: 'space-between',
  },
  message: {
    fontSize: FontSize.title,
    fontWeight: '700',
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },

  // Hero
  heroContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  heroLabel: {
    fontSize: FontSize.tiny,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  heroRate: {
    fontSize: FontSize.hero,
    fontWeight: '800',
    color: Colors.gold,
    letterSpacing: -1,
  },

  // Breakdown Card
  breakdownCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    ...Shadows.card,
  },
  cardTitle: {
    fontSize: FontSize.tiny,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginBottom: Spacing.md,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs + 2,
  },
  breakdownLabel: {
    fontSize: FontSize.small,
    color: Colors.textSecondary,
    flex: 1,
  },
  breakdownValue: {
    fontSize: FontSize.small,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  breakdownValueLarge: {
    fontSize: FontSize.body,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },

  // Actions
  actions: {
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  primaryBtn: {
    backgroundColor: Colors.gold,
    borderRadius: BorderRadius.xl,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: FontSize.title,
    fontWeight: '800',
    color: Colors.background,
    letterSpacing: 0.5,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.xl,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: FontSize.body,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
});
