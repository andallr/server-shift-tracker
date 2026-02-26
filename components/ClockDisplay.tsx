import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, FontSize, Spacing } from '../utils/theme';
import { formatElapsedSeconds, formatTime } from '../utils/format';

interface ClockDisplayProps {
  startTime: number; // Unix ms
  baseWage: number;
}

export function ClockDisplay({ startTime, baseWage }: ClockDisplayProps): React.JSX.Element {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Set initial elapsed based on actual start time (handles app restarts)
    setElapsed(Math.floor((Date.now() - startTime) / 1000));

    intervalRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [startTime]);

  const hours = elapsed / 3600;
  const wageEarned = baseWage * hours;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>TIME ON SHIFT</Text>
      <Text style={styles.clock}>{formatElapsedSeconds(elapsed)}</Text>
      <Text style={styles.startLabel}>
        Started at {formatTime(startTime)}
      </Text>
      <View style={styles.wageRow}>
        <Text style={styles.wageLabel}>Base wages earned: </Text>
        <Text style={styles.wageValue}>
          ${wageEarned.toFixed(2)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  label: {
    fontSize: FontSize.tiny,
    color: Colors.textMuted,
    letterSpacing: 2,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  clock: {
    fontSize: FontSize.hero,
    fontWeight: '700',
    color: Colors.gold,
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
  startLabel: {
    fontSize: FontSize.small,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  wageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  wageLabel: {
    fontSize: FontSize.small,
    color: Colors.textMuted,
  },
  wageValue: {
    fontSize: FontSize.small,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
});
