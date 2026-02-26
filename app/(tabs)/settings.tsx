import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Constants from 'expo-constants';
import { clearAllData, loadSettings, saveSettings } from '../../utils/storage';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../../utils/theme';

export default function SettingsScreen(): React.JSX.Element {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [baseWageInput, setBaseWageInput] = useState('');
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    loadSettings()
      .then((s) => setBaseWageInput(String(s.baseWage)))
      .catch(() => setBaseWageInput('2.13'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSaveWage = useCallback(async (): Promise<void> => {
    const parsed = parseFloat(baseWageInput);
    if (isNaN(parsed) || parsed < 0) {
      Alert.alert('Invalid Wage', 'Please enter a valid hourly wage (e.g., 2.13 or 15.00).');
      return;
    }
    if (parsed > 100) {
      Alert.alert('Wage Too High', 'Base wage over $100/hr seems off. Please double-check.');
      return;
    }

    setIsSaving(true);
    try {
      await saveSettings({ baseWage: parsed });
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2000);
    } catch (err) {
      Alert.alert('Error', 'Could not save settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [baseWageInput]);

  const handleClearAllData = useCallback((): void => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your shifts and settings. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllData();
              setBaseWageInput('2.13');
              Alert.alert('Done', 'All data has been cleared.');
            } catch (err) {
              Alert.alert('Error', 'Could not clear data. Please try again.');
            }
          },
        },
      ]
    );
  }, []);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.gold} />
      </SafeAreaView>
    );
  }

  const appVersion =
    (Constants.expoConfig?.version) ?? '1.0.0';

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.screenTitle}>SETTINGS</Text>
          </View>

          {/* Base Wage Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>BASE HOURLY WAGE</Text>
            <Text style={styles.sectionSubtext}>
              Your guaranteed hourly rate before tips. Federal tipped minimum is $2.13/hr,
              but many states pay more. Check your pay stub.
            </Text>

            <View style={styles.wageInputRow}>
              <Text style={styles.dollarSign}>$</Text>
              <TextInput
                style={styles.wageInput}
                value={baseWageInput}
                onChangeText={setBaseWageInput}
                keyboardType="decimal-pad"
                placeholder="2.13"
                placeholderTextColor={Colors.textMuted}
                maxLength={6}
                returnKeyType="done"
                onSubmitEditing={handleSaveWage}
                accessibilityLabel="Base hourly wage"
              />
              <Text style={styles.perHour}>/hr</Text>
            </View>

            <TouchableOpacity
              style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
              onPress={handleSaveWage}
              disabled={isSaving}
              activeOpacity={0.85}
              accessibilityLabel="Save wage setting"
              accessibilityRole="button"
            >
              <Text style={styles.saveBtnText}>
                {savedFeedback ? '✓ Saved!' : 'Save Wage'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tips Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ABOUT YOUR DATA</Text>
            <Text style={styles.sectionSubtext}>
              All data is stored locally on your device. Nothing is sent to any server.
              Clearing data is permanent — there's no cloud backup.
            </Text>
          </View>

          {/* Danger Zone */}
          <View style={[styles.section, styles.dangerSection]}>
            <Text style={[styles.sectionTitle, { color: Colors.danger }]}>DANGER ZONE</Text>
            <TouchableOpacity
              style={styles.dangerBtn}
              onPress={handleClearAllData}
              activeOpacity={0.85}
              accessibilityLabel="Clear all data"
              accessibilityRole="button"
            >
              <Text style={styles.dangerBtnText}>Clear All Data</Text>
            </TouchableOpacity>
          </View>

          {/* TODO: RevenueCat gate — subscription management UI */}
          {/* 
            REVENUECAT_PLACEHOLDER:
            - Show current subscription tier (Free / Pro)
            - "Upgrade to Pro" button → triggers RevenueCat purchase flow
            - "Restore Purchases" button
            - See REVENUECAT_SETUP.md for full integration guide
          */}

          {/* App Info */}
          <View style={styles.appInfo}>
            <Text style={styles.appName}>Server Shift Tracker</Text>
            <Text style={styles.appVersion}>Version {appVersion}</Text>
            <Text style={styles.appMeta}>
              Built for the people who serve. 🍽️
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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

  // Sections
  section: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  sectionTitle: {
    fontSize: FontSize.tiny,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  sectionSubtext: {
    fontSize: FontSize.small,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },

  // Wage Input
  wageInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceHigh,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dollarSign: {
    fontSize: FontSize.headline,
    color: Colors.gold,
    fontWeight: '700',
    marginRight: 4,
  },
  wageInput: {
    flex: 1,
    height: 60,
    fontSize: FontSize.headline,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  perHour: {
    fontSize: FontSize.body,
    color: Colors.textMuted,
    marginLeft: 4,
  },
  saveBtn: {
    backgroundColor: Colors.gold,
    borderRadius: BorderRadius.md,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnText: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.background,
  },

  // Danger Zone
  dangerSection: {
    borderWidth: 1,
    borderColor: `${Colors.danger}33`,
  },
  dangerBtn: {
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: BorderRadius.md,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtnText: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.danger,
  },

  // App Info
  appInfo: {
    alignItems: 'center',
    paddingTop: Spacing.lg,
    gap: Spacing.xs,
  },
  appName: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  appVersion: {
    fontSize: FontSize.small,
    color: Colors.textMuted,
  },
  appMeta: {
    fontSize: FontSize.small,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
});
