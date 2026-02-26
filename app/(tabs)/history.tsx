import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ShiftCard } from '../../components/ShiftCard';
import { deleteShift, loadShifts, type Shift } from '../../utils/storage';
import {
  calculateAverageHourlyRate,
  getShiftPerformanceTier,
} from '../../utils/calculations';
import { Colors, Spacing, FontSize } from '../../utils/theme';

export default function HistoryScreen(): React.JSX.Element {
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [shifts, setShifts] = useState<Shift[]>([]);

  const fetchShifts = useCallback(async (): Promise<void> => {
    try {
      const data = await loadShifts();
      setShifts(data);
    } catch (err) {
      console.error('[History] fetchShifts error:', err);
    }
  }, []);

  useEffect(() => {
    fetchShifts().finally(() => setIsLoading(false));
  }, [fetchShifts]);

  useFocusEffect(
    useCallback(() => {
      void fetchShifts();
    }, [fetchShifts])
  );

  const handleRefresh = useCallback(async (): Promise<void> => {
    setIsRefreshing(true);
    await fetchShifts();
    setIsRefreshing(false);
  }, [fetchShifts]);

  const handleDelete = useCallback((id: string): void => {
    Alert.alert(
      'Delete Shift',
      'Are you sure you want to delete this shift? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteShift(id);
              setShifts((prev) => prev.filter((s) => s.id !== id));
            } catch (err) {
              Alert.alert('Error', 'Could not delete shift. Please try again.');
            }
          },
        },
      ]
    );
  }, []);

  const avgHourlyRate = calculateAverageHourlyRate(shifts);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.gold} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.screenTitle}>SHIFT HISTORY</Text>
        {shifts.length > 0 && (
          <Text style={styles.shiftCount}>{shifts.length} shift{shifts.length !== 1 ? 's' : ''}</Text>
        )}
      </View>

      {/* Color coding legend */}
      {shifts.length > 0 && (
        <View style={styles.legend}>
          <LegendItem color={Colors.success} label="Above avg" />
          <LegendItem color={Colors.textMuted} label="Average" />
          <LegendItem color={Colors.warning} label="Below avg" />
        </View>
      )}

      <FlatList
        data={shifts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          shifts.length === 0 && styles.listEmpty,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.gold}
          />
        }
        renderItem={({ item }) => (
          <ShiftCard
            shift={item}
            performanceTier={getShiftPerformanceTier(item, avgHourlyRate)}
            onDelete={handleDelete}
          />
        )}
        ListEmptyComponent={<EmptyHistory />}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

interface LegendItemProps {
  color: string;
  label: string;
}

function LegendItem({ color, label }: LegendItemProps): React.JSX.Element {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

function EmptyHistory(): React.JSX.Element {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>📋</Text>
      <Text style={styles.emptyTitle}>No shifts yet</Text>
      <Text style={styles.emptyText}>
        Clock in for your first shift and your history will appear here.
        {'\n\n'}Each shift shows your hours worked, tips earned, and real hourly rate.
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
  header: {
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  screenTitle: {
    fontSize: FontSize.small,
    fontWeight: '800',
    color: Colors.gold,
    letterSpacing: 4,
  },
  shiftCount: {
    fontSize: FontSize.small,
    color: Colors.textMuted,
  },
  legend: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: FontSize.tiny,
    color: Colors.textMuted,
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  listEmpty: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxl,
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
});
