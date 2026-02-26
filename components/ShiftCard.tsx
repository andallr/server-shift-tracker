import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Shift } from '../utils/storage';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../utils/theme';
import {
  formatDate,
  formatTime,
  formatCurrency,
  formatDurationHuman,
  formatHourlyRate,
} from '../utils/format';

type PerformanceTier = 'great' | 'normal' | 'below';

interface ShiftCardProps {
  shift: Shift;
  performanceTier: PerformanceTier;
  onDelete: (id: string) => void;
}

const TIER_COLORS: Record<PerformanceTier, string> = {
  great: Colors.success,
  normal: Colors.textMuted,
  below: Colors.warning,
};

const TIER_LABELS: Record<PerformanceTier, string> = {
  great: '▲ Great shift',
  normal: '— Average',
  below: '▼ Below avg',
};

export function ShiftCard({ shift, performanceTier, onDelete }: ShiftCardProps): React.JSX.Element {
  const tierColor = TIER_COLORS[performanceTier];
  const tierLabel = TIER_LABELS[performanceTier];

  return (
    <View style={[styles.card, { borderLeftColor: tierColor }]}>
      {/* Header Row */}
      <View style={styles.header}>
        <View>
          <Text style={styles.date}>{formatDate(shift.startTime)}</Text>
          <Text style={styles.time}>
            {formatTime(shift.startTime)} – {formatTime(shift.endTime)}
          </Text>
        </View>
        <View style={styles.rateBlock}>
          <Text style={[styles.hourlyRate, { color: tierColor }]}>
            {formatHourlyRate(shift.hourlyRate)}
          </Text>
          <Text style={[styles.tierLabel, { color: tierColor }]}>{tierLabel}</Text>
        </View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <StatItem label="Duration" value={formatDurationHuman(shift.duration)} />
        <StatItem label="Tips" value={formatCurrency(shift.tips)} />
        {shift.tipOuts > 0 && (
          <StatItem label="Tip-out" value={`−${formatCurrency(shift.tipOuts)}`} dimmed />
        )}
        <StatItem label="Net Tips" value={formatCurrency(shift.netTips)} accent />
      </View>

      {/* Delete Button */}
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => onDelete(shift.id)}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        accessibilityLabel="Delete shift"
        accessibilityRole="button"
      >
        <Ionicons name="trash-outline" size={18} color={Colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

interface StatItemProps {
  label: string;
  value: string;
  accent?: boolean;
  dimmed?: boolean;
}

function StatItem({ label, value, accent, dimmed }: StatItemProps): React.JSX.Element {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text
        style={[
          styles.statValue,
          accent && { color: Colors.gold },
          dimmed && { color: Colors.textMuted },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 3,
    ...Shadows.card,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  date: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  time: {
    fontSize: FontSize.small,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  rateBlock: {
    alignItems: 'flex-end',
  },
  hourlyRate: {
    fontSize: FontSize.title,
    fontWeight: '700',
  },
  tierLabel: {
    fontSize: FontSize.tiny,
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    flexWrap: 'wrap',
  },
  statItem: {
    minWidth: 60,
  },
  statLabel: {
    fontSize: FontSize.tiny,
    color: Colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  statValue: {
    fontSize: FontSize.small,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  deleteBtn: {
    position: 'absolute',
    bottom: Spacing.md,
    right: Spacing.md,
    padding: 4,
  },
});
