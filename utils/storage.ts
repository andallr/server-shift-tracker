import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Shift {
  id: string;
  startTime: number;   // Unix ms
  endTime: number;     // Unix ms
  duration: number;    // minutes
  tips: number;        // raw tip total
  tipOuts: number;     // amount tipped out to support staff
  netTips: number;     // tips - tipOuts
  hourlyRate: number;  // effective $/hr including base wage + net tips
  baseWage: number;    // snapshot of base wage at time of shift
}

export interface Settings {
  baseWage: number;    // default: 2.13 (federal tipped minimum wage)
}

export interface ActiveShift {
  startTime: number;   // Unix ms — persisted so app restart doesn't lose clock
}

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const KEYS = {
  SHIFTS: '@sst/shifts',
  SETTINGS: '@sst/settings',
  ACTIVE_SHIFT: '@sst/active_shift',
} as const;

// ─── Default Values ────────────────────────────────────────────────────────────

const DEFAULT_SETTINGS: Settings = {
  baseWage: 2.13,
};

// ─── Shifts ───────────────────────────────────────────────────────────────────

/**
 * Load all saved shifts, sorted newest-first.
 */
export async function loadShifts(): Promise<Shift[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SHIFTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Shift[];
    return parsed.sort((a, b) => b.startTime - a.startTime);
  } catch (error) {
    console.error('[storage] loadShifts error:', error);
    return [];
  }
}

/**
 * Save a new shift. Prepends to the list.
 */
export async function saveShift(shift: Shift): Promise<void> {
  try {
    const existing = await loadShifts();
    const updated = [shift, ...existing];
    await AsyncStorage.setItem(KEYS.SHIFTS, JSON.stringify(updated));
  } catch (error) {
    console.error('[storage] saveShift error:', error);
    throw error;
  }
}

/**
 * Delete a shift by ID.
 */
export async function deleteShift(id: string): Promise<void> {
  try {
    const existing = await loadShifts();
    const updated = existing.filter((s) => s.id !== id);
    await AsyncStorage.setItem(KEYS.SHIFTS, JSON.stringify(updated));
  } catch (error) {
    console.error('[storage] deleteShift error:', error);
    throw error;
  }
}

/**
 * Delete all shifts and reset to a clean slate.
 */
export async function clearAllShifts(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEYS.SHIFTS);
  } catch (error) {
    console.error('[storage] clearAllShifts error:', error);
    throw error;
  }
}

// ─── Settings ─────────────────────────────────────────────────────────────────

/**
 * Load settings, returning defaults if none saved.
 */
export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (error) {
    console.error('[storage] loadSettings error:', error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Save settings (partial update supported).
 */
export async function saveSettings(settings: Partial<Settings>): Promise<void> {
  try {
    const current = await loadSettings();
    const updated = { ...current, ...settings };
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
  } catch (error) {
    console.error('[storage] saveSettings error:', error);
    throw error;
  }
}

// ─── Active Shift (Clock In State) ────────────────────────────────────────────

/**
 * Persist the active shift so the clock survives app restarts.
 */
export async function saveActiveShift(activeShift: ActiveShift): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.ACTIVE_SHIFT, JSON.stringify(activeShift));
  } catch (error) {
    console.error('[storage] saveActiveShift error:', error);
    throw error;
  }
}

/**
 * Load any persisted active shift (e.g., after app restart mid-shift).
 */
export async function loadActiveShift(): Promise<ActiveShift | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.ACTIVE_SHIFT);
    if (!raw) return null;
    return JSON.parse(raw) as ActiveShift;
  } catch (error) {
    console.error('[storage] loadActiveShift error:', error);
    return null;
  }
}

/**
 * Clear the active shift (after clock out).
 */
export async function clearActiveShift(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEYS.ACTIVE_SHIFT);
  } catch (error) {
    console.error('[storage] clearActiveShift error:', error);
    throw error;
  }
}

// ─── Nuclear Option ───────────────────────────────────────────────────────────

/**
 * Wipe ALL app data. Used by "Clear all data" in Settings.
 */
export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([KEYS.SHIFTS, KEYS.SETTINGS, KEYS.ACTIVE_SHIFT]);
  } catch (error) {
    console.error('[storage] clearAllData error:', error);
    throw error;
  }
}
