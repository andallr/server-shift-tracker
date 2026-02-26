import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Vibration,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius } from '../utils/theme';

interface NumericKeypadProps {
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
}

const KEYS = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
  ['.', '0', '⌫'],
] as const;

type Key = (typeof KEYS)[number][number];

export function NumericKeypad({
  value,
  onChange,
  maxLength = 8,
}: NumericKeypadProps): React.JSX.Element {
  const handleKey = (key: Key): void => {
    Vibration.vibrate(10); // Haptic-like feedback

    if (key === '⌫') {
      onChange(value.slice(0, -1) || '');
      return;
    }

    // Prevent multiple decimals
    if (key === '.' && value.includes('.')) return;

    // Prevent leading zeros (except "0.")
    if (key === '0' && value === '0') return;
    if (value === '0' && key !== '.') {
      onChange(key);
      return;
    }

    // Max length guard
    if (value.length >= maxLength) return;

    // Limit to 2 decimal places
    if (value.includes('.')) {
      const decimals = value.split('.')[1];
      if (decimals && decimals.length >= 2) return;
    }

    onChange(value + key);
  };

  return (
    <View style={styles.container}>
      {KEYS.map((row, rowIdx) => (
        <View key={rowIdx} style={styles.row}>
          {row.map((key) => (
            <KeyButton key={key} label={key} onPress={() => handleKey(key)} />
          ))}
        </View>
      ))}
    </View>
  );
}

interface KeyButtonProps {
  label: Key;
  onPress: () => void;
}

function KeyButton({ label, onPress }: KeyButtonProps): React.JSX.Element {
  const isBackspace = label === '⌫';

  return (
    <TouchableOpacity
      style={styles.key}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityLabel={isBackspace ? 'Delete' : label}
      accessibilityRole="button"
    >
      {isBackspace ? (
        <Ionicons name="backspace-outline" size={24} color={Colors.textPrimary} />
      ) : (
        <Text style={[styles.keyLabel, label === '.' && styles.dotLabel]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
    justifyContent: 'center',
  },
  key: {
    flex: 1,
    height: 68,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    maxWidth: 110,
  },
  keyLabel: {
    fontSize: FontSize.headline,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  dotLabel: {
    fontSize: 32,
    lineHeight: 36,
    marginBottom: 8,
  },
});
