import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { loadShifts, type Shift } from '../../utils/storage';
import {
  summarizeShifts,
  getShiftsThisWeek,
  getShiftsThisMonth,
} from '../../utils/calculations';
import {
  formatCurrency,
  formatHourlyRate,
  formatHours,
  formatDurationHuman,
} from '../../utils/format';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../../utils/theme';

interface PeriodSummary {
  totalHours: number;
  totalTips: number;
  totalEarnings: number;
  avgHourlyRate: number;
  shiftCount: number;
}

export default function DashboardScreen(): React.JSX.Element {
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [allShifts, setAllShifts] = useState<Shift[]>([]);

  const fetchData = useCallback(async (): Promise<void> => {
    try {
      const shifts = await loadShifts();
      setAllShifts(shifts);
    } catch (err) {
      console.error('[Dashboard] fetchData error:', err);
    }
  }, []);

  useEffect(() => {
    fetchData().finally(() => setIsLoading(false));
  }, [fetchData]);

  // Refresh when user navigates to this tab
  useFocusEffect(
    useCallback(() => {
      void fetchData();
    }, [fetchData])
  );

  const handleRefresh = useCallback(async (): Promise<void> => {
    setIsRefreshing(true);
    await fetchData();
    setIsRefreshing(false);
  }, [fetchData]);

  const weekShifts = getShiftsThisWeek(allShifts);
  const monthShifts = getShiftsThisMonth(allShifts);
  const weekSummary = summarizeShifts(weekShifts);
  const monthSummary = summarizeShifts(monthShifts);
  const allTimeSummary = summarizeShifts(allShifts);

  // Most recent shift for the hero number
  const lastShift = allShifts[0] ?? null;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.gold} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.gold}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.screenTitle}>EARNINGS</Text>
        </View>

        {allShifts.length === 0 ? (
          <EmptyDashboard />
        ) : (
          <>
            {/* Hero: Last Shift Rate */}
            {lastShift && (
              <View style={styles.heroCard}>
                <Text style={styles.heroLabel}>YOUR REAL HOURLY RATE</Text>
                <Text style={styles.heroRate}>
                  {formatHourlyRate(lastShift.hourlyRate)}
                </Text>
                <Text style={styles.heroSubtext}>Last shift</Text>
                <View style={styles.heroBreakdown}>
                  <Text style={styles.heroBreakdownText}>
                    {formatDurationHuman(lastShift.duration)} + {formatCurrency(lastShift.netTips)} tips
                    {' = '}
                    <Text style={{ color: Colors.gold }}>
                      {formatCurrency(
                        lastShift.baseWage * (lastShift.duration / 60) + lastShift.netTips
                      )}
                    </Text>
                    {' total'}
                  </Text>
                </View>
              </View>
            )}

            {/* This Week */}
            <SummaryCard title="THIS WEEK" summary={weekSummary} />

            {/* This Month */}
            <SummaryCard title="THIS MONTH" summary={monthSummary} />

            {/* All Time */}
            <SummaryCard title="ALL TIME" summary={allTimeSummary} accent />
          </>
        )}

        {/* Start New Shift CTA */}
        <TouchableOpacity
          style={styles.newShiftBtn}
          onPress={() => router.push('/')}
          activeOpacity={0.85}
          accessibilityLabel="Start new shift"
          accessibilityRole="button"
        >
          <Text style={styles.newShiftBtnText}>+ Start New Shift</Text>
        </TouchableOpacity>

        {/* TODO: RevenueCat gate — unlock detailed analytics for premium subscribers */}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

interface SummaryCardProps {
  title: string;
  summary: PeriodSummary;
  accent?: boolean;
}

function SummaryCard({ title, summary, accent }: SummaryCardProps): React.JSX.Element {
  const hasData = summary.shiftCount > 0;

  return (
    <View style={[styles.summaryCard, accent && styles.accentCard]}>
      <Text style={styles.summaryTitle}>{title}</Text>
      {!hasData ? (
        <Text style={styles.noDataText}>No shifts yet</Text>
      ) : (
        <View style={styles.summaryGrid}>
          <GridStat
            label="Avg Hourly"
            value={formatHourlyRate(summary.avgHourlyRate)}
            large
            accent={accent}
          />
          <GridStat label="Total Earned" value={formatCurrency(summary.totalEarnings)} />
          <GridStat label="Hours" value={formatHours(summary.totalHours)} />
          <GridStat label="Net Tips" value={formatCurrency(summary.totalTips)} />
          <GridStat label="Shifts" value={String(summary.shiftCount)} />
        </View>
      )}
    </View>
  );
}

interface GridStatProps {
  label: string;
  value: string;
  large?: boolean;
  accent?: boolean;
}

function GridStat({ label, value, large, accent }: GridStatProps): React.JSX.Element {
  return (
    <View style={[styles.gridStat, large && styles.gridStatFull]}>
      <Text style={styles.gridLabel}>{label}</Text>
      <Text
        style={[
          styles.gridValue,
          large && styles.gridValueLarge,
          accent && { color: Colors.gold },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

function EmptyDashboard(): React.JSX.Element {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>💰</Text>
      <Text style={styles.emptyTitle}>No earnings yet</Text>
      <Text style={styles.emptyText}>
        Clock in for your first shift to see your real hourly rate here.
      </Text>
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  header: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    alignItems: 'center',
  },
  screenTitle: {
    fontSize: FontSize.small,
    fontWeight: '800',
    color: Colors.gold,
    letterSpacing: 4,
  },

  // Hero Card
  heroCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.goldDim,
    ...Shadows.card,
  },
  heroLabel: {
    fontSize: FontSize.tiny,
    fontWeight: '700',
    color: Colors.goldDim,
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  heroRate: {
    fontSize: FontSize.hero,
    fontWeight: '800',
    color: Colors.gold,
    letterSpacing: -1,
  },
  heroSubtext: {
    fontSize: FontSize.small,
    color: Colors.textMuted,
    marginTop: 4,
  },
  heroBreakdown: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    width: '100%',
    alignItems: 'center',
  },
  heroBreakdownText: {
    fontSize: FontSize.small,
    color: Colors.textSecondary,
    textAlign: 'center',
  },

  // Summary Card
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  accentCard: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  summaryTitle: {
    fontSize: FontSize.tiny,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginBottom: Spacing.md,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  gridStat: {
    minWidth: '28%',
    flex: 1,
  },
  gridStatFull: {
    width: '100%',
    flex: 0,
    marginBottom: Spacing.sm,
  },
  gridLabel: {
    fontSize: FontSize.tiny,
    color: Colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  gridValue: {
    fontSize: FontSize.body,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  gridValueLarge: {
    fontSize: FontSize.headline,
    fontWeight: '700',
  },
  noDataText: {
    fontSize: FontSize.small,
    color: Colors.textMuted,
    fontStyle: 'italic',
  },

  // Empty state
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: FontSize.title,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: FontSize.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },

  // CTA
  newShiftBtn: {
    borderWidth: 1,
    borderColor: Colors.gold,
    borderRadius: BorderRadius.xl,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.md,
  },
  newShiftBtnText: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.gold,
    letterSpacing: 0.5,
  },
});
