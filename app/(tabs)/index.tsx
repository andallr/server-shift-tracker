import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { ClockDisplay } from '../../components/ClockDisplay';
import {
  clearActiveShift,
  loadActiveShift,
  loadSettings,
  saveActiveShift,
  type ActiveShift,
  type Settings,
} from '../../utils/storage';
import { Colors, Spacing, FontSize, BorderRadius } from '../../utils/theme';

export default function HomeScreen(): React.JSX.Element {
  const [isLoading, setIsLoading] = useState(true);
  const [activeShift, setActiveShift] = useState<ActiveShift | null>(null);
  const [settings, setSettings] = useState<Settings>({ baseWage: 2.13 });

  // Load persisted state on mount (handles app restarts mid-shift)
  useEffect(() => {
    async function init(): Promise<void> {
      try {
        const [persistedShift, savedSettings] = await Promise.all([
          loadActiveShift(),
          loadSettings(),
        ]);
        setActiveShift(persistedShift);
        setSettings(savedSettings);
      } catch (err) {
        console.error('[HomeScreen] init error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    void init();
  }, []);

  const handleClockIn = useCallback(async (): Promise<void> => {
    const newShift: ActiveShift = { startTime: Date.now() };
    try {
      await saveActiveShift(newShift);
      setActiveShift(newShift);
    } catch (err) {
      Alert.alert('Error', 'Could not start shift. Please try again.');
    }
  }, []);

  const handleClockOut = useCallback((): void => {
    if (!activeShift) return;

    Alert.alert(
      'Clock Out',
      'Ready to end your shift?',
      [
        { text: 'Keep Working', style: 'cancel' },
        {
          text: 'Clock Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearActiveShift();
              setActiveShift(null);
              // Navigate to tip entry modal
              router.push({
                pathname: '/tip-entry',
                params: { startTime: String(activeShift.startTime) },
              });
            } catch (err) {
              Alert.alert('Error', 'Could not end shift. Please try again.');
            }
          },
        },
      ]
    );
  }, [activeShift]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.gold} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.appName}>SHIFT TRACKER</Text>
          <Text style={styles.tagline}>
            {activeShift ? 'ON THE CLOCK' : 'OFF THE CLOCK'}
          </Text>
        </View>

        {/* Main Content */}
        <View style={styles.main}>
          {activeShift ? (
            <>
              <ClockDisplay
                startTime={activeShift.startTime}
                baseWage={settings.baseWage}
              />
              <View style={styles.liveNote}>
                <Text style={styles.liveNoteText}>
                  Add tips after clocking out to see your real hourly rate.
                </Text>
              </View>
            </>
          ) : (
            <View style={styles.idleState}>
              <Text style={styles.readyText}>Ready to start?</Text>
              <Text style={styles.readySubtext}>
                Clock in when you begin your shift. Your time, base wage, and tips
                will calculate your real hourly rate.
              </Text>
              {/* TODO: RevenueCat gate — premium features badge */}
            </View>
          )}
        </View>

        {/* Primary Action Button */}
        <View style={styles.footer}>
          {activeShift ? (
            <TouchableOpacity
              style={[styles.actionBtn, styles.clockOutBtn]}
              onPress={handleClockOut}
              activeOpacity={0.85}
              accessibilityLabel="Clock out"
              accessibilityRole="button"
            >
              <Text style={styles.actionBtnText}>CLOCK OUT</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.actionBtn, styles.clockInBtn]}
              onPress={handleClockIn}
              activeOpacity={0.85}
              accessibilityLabel="Clock in"
              accessibilityRole="button"
            >
              <Text style={styles.actionBtnText}>CLOCK IN</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.wageHint}>
            Base wage: ${settings.baseWage.toFixed(2)}/hr · Change in Settings
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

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
  inner: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  header: {
    paddingTop: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  appName: {
    fontSize: FontSize.small,
    fontWeight: '800',
    color: Colors.gold,
    letterSpacing: 4,
  },
  tagline: {
    fontSize: FontSize.tiny,
    color: Colors.textMuted,
    letterSpacing: 2,
    marginTop: 4,
  },
  main: {
    flex: 1,
    justifyContent: 'center',
  },
  idleState: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  readyText: {
    fontSize: FontSize.headline,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  readySubtext: {
    fontSize: FontSize.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  liveNote: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  liveNoteText: {
    fontSize: FontSize.small,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    paddingBottom: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  actionBtn: {
    width: '100%',
    height: 72,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clockInBtn: {
    backgroundColor: Colors.success,
  },
  clockOutBtn: {
    backgroundColor: Colors.danger,
  },
  actionBtnText: {
    fontSize: FontSize.title,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: 2,
  },
  wageHint: {
    fontSize: FontSize.tiny,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});
