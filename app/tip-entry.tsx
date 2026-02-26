import React, { useCallback, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { NumericKeypad } from '../components/NumericKeypad';
import { saveShift, loadSettings } from '../utils/storage';
import { calculateHourlyRate } from '../utils/calculations';
import { formatCurrency, formatDurationHuman } from '../utils/format';
import { generateUUID } from '../utils/uuid';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../utils/theme';

type TipField = 'tips' | 'tipOuts';

export default function TipEntryScreen(): React.JSX.Element {
  const { startTime } = useLocalSearchParams<{ startTime: string }>();
  const startTimeMs = parseInt(startTime ?? '0', 10);
  const endTimeMs = Date.now();
  const durationMinutes = (endTimeMs - startTimeMs) / 1000 / 60;

  const [activeField, setActiveField] = useState<TipField>('tips');
  const [tipsValue, setTipsValue] = useState('');
  const [tipOutsValue, setTipOutsValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = useCallback(async (): Promise<void> => {
    const tips = parseFloat(tipsValue || '0');
    const tipOuts = parseFloat(tipOutsValue || '0');

    if (isNaN(tips) || tips < 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid tip amount.');
      return;
    }
    if (isNaN(tipOuts) || tipOuts < 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid tip-out amount.');
      return;
    }
    if (tipOuts > tips) {
      Alert.alert(
        'Check Tip-Out',
        'Your tip-out is more than your total tips. Is that right?',
        [
          { text: 'Fix it', style: 'cancel' },
          { text: 'That\'s correct', onPress: () => void doSave(tips, tipOuts) },
        ]
      );
      return;
    }

    void doSave(tips, tipOuts);
  }, [tipsValue, tipOutsValue, startTimeMs, endTimeMs, durationMinutes]);

  const doSave = useCallback(async (tips: number, tipOuts: number): Promise<void> => {
    setIsSaving(true);
    try {
      const settings = await loadSettings();
      const netTips = tips - tipOuts;
      const hourlyRate = calculateHourlyRate(settings.baseWage, durationMinutes, netTips);

      const shift = {
        id: generateUUID(),
        startTime: startTimeMs,
        endTime: endTimeMs,
        duration: durationMinutes,
        tips,
        tipOuts,
        netTips,
        hourlyRate,
        baseWage: settings.baseWage,
      };

      await saveShift(shift);

      // Navigate to summary screen
      router.replace({
        pathname: '/shift-summary',
        params: {
          hourlyRate: String(hourlyRate),
          duration: String(durationMinutes),
          tips: String(tips),
          tipOuts: String(tipOuts),
          netTips: String(netTips),
          baseWage: String(settings.baseWage),
        },
      });
    } catch (err) {
      Alert.alert('Error', 'Could not save your shift. Please try again.');
      setIsSaving(false);
    }
  }, [startTimeMs, endTimeMs, durationMinutes]);

  const tips = parseFloat(tipsValue || '0');
  const tipOuts = parseFloat(tipOutsValue || '0');
  const netTips = tips - tipOuts;
  const currentValue = activeField === 'tips' ? tipsValue : tipOutsValue;
  const setCurrentValue = activeField === 'tips' ? setTipsValue : setTipOutsValue;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>How did you do?</Text>
          <Text style={styles.subtitle}>
            Shift: {formatDurationHuman(durationMinutes)}
          </Text>
        </View>

        {/* Tip Fields */}
        <View style={styles.fieldsContainer}>
          {/* Tips Earned */}
          <TouchableOpacity
            style={[
              styles.fieldBtn,
              activeField === 'tips' && styles.fieldBtnActive,
            ]}
            onPress={() => setActiveField('tips')}
            activeOpacity={0.85}
            accessibilityLabel="Enter total tips"
            accessibilityRole="button"
          >
            <Text style={styles.fieldLabel}>TIPS EARNED</Text>
            <Text
              style={[
                styles.fieldValue,
                activeField === 'tips' && styles.fieldValueActive,
                !tipsValue && styles.fieldValuePlaceholder,
              ]}
            >
              {tipsValue ? formatCurrency(parseFloat(tipsValue)) : '$0.00'}
            </Text>
            {activeField === 'tips' && <View style={styles.cursor} />}
          </TouchableOpacity>

          {/* Tip Outs */}
          <TouchableOpacity
            style={[
              styles.fieldBtn,
              activeField === 'tipOuts' && styles.fieldBtnActive,
            ]}
            onPress={() => setActiveField('tipOuts')}
            activeOpacity={0.85}
            accessibilityLabel="Enter tip out amount"
            accessibilityRole="button"
          >
            <Text style={styles.fieldLabel}>TIP-OUT (paid to support staff)</Text>
            <Text
              style={[
                styles.fieldValue,
                styles.fieldValueSmall,
                activeField === 'tipOuts' && styles.fieldValueActive,
                !tipOutsValue && styles.fieldValuePlaceholder,
              ]}
            >
              {tipOutsValue ? `−${formatCurrency(parseFloat(tipOutsValue))}` : '−$0.00'}
            </Text>
            {activeField === 'tipOuts' && <View style={styles.cursor} />}
          </TouchableOpacity>
        </View>

        {/* Net Tips Preview */}
        {(tips > 0 || tipOuts > 0) && (
          <View style={styles.netTipsRow}>
            <Text style={styles.netTipsLabel}>Net tips: </Text>
            <Text style={[styles.netTipsValue, netTips < 0 && { color: Colors.danger }]}>
              {formatCurrency(Math.max(0, netTips))}
            </Text>
          </View>
        )}

        {/* Keypad */}
        <View style={styles.keypad}>
          <NumericKeypad value={currentValue} onChange={setCurrentValue} />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={isSaving}
          activeOpacity={0.85}
          accessibilityLabel="Save shift"
          accessibilityRole="button"
        >
          <Text style={styles.saveBtnText}>
            {isSaving ? 'Saving...' : 'Save Shift →'}
          </Text>
        </TouchableOpacity>

        {/* Skip link */}
        <TouchableOpacity
          style={styles.skipBtn}
          onPress={() => void doSave(0, 0)}
          disabled={isSaving}
          accessibilityLabel="Save with no tips"
          accessibilityRole="button"
        >
          <Text style={styles.skipBtnText}>Save with $0 tips</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  header: {
    paddingTop: Spacing.xl,
    marginBottom: Spacing.lg,
    alignItems: 'center',
  },
  title: {
    fontSize: FontSize.headline,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: FontSize.small,
    color: Colors.textMuted,
  },

  // Fields
  fieldsContainer: {
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  fieldBtn: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.border,
    ...Shadows.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldBtnActive: {
    borderColor: Colors.gold,
  },
  fieldLabel: {
    fontSize: FontSize.tiny,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1,
    flex: 1,
  },
  fieldValue: {
    fontSize: FontSize.headline,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  fieldValueSmall: {
    fontSize: FontSize.title,
  },
  fieldValueActive: {
    color: Colors.gold,
  },
  fieldValuePlaceholder: {
    color: Colors.textMuted,
  },
  cursor: {
    width: 2,
    height: 28,
    backgroundColor: Colors.gold,
    marginLeft: 4,
    borderRadius: 1,
  },

  // Net tips
  netTipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  netTipsLabel: {
    fontSize: FontSize.small,
    color: Colors.textMuted,
  },
  netTipsValue: {
    fontSize: FontSize.small,
    fontWeight: '700',
    color: Colors.success,
  },

  // Keypad
  keypad: {
    marginVertical: Spacing.md,
  },

  // Save
  saveBtn: {
    backgroundColor: Colors.gold,
    borderRadius: BorderRadius.xl,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnText: {
    fontSize: FontSize.title,
    fontWeight: '800',
    color: Colors.background,
    letterSpacing: 0.5,
  },

  // Skip
  skipBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  skipBtnText: {
    fontSize: FontSize.small,
    color: Colors.textMuted,
    textDecorationLine: 'underline',
  },
});
