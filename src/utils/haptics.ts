import * as Haptics from 'expo-haptics';
import { Platform, Vibration } from 'react-native';

export const triggerTapHaptic = (enabled: boolean) => {
  if (!enabled || Platform.OS === 'web') return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

export const triggerSuccessHaptic = (enabled: boolean) => {
  if (!enabled || Platform.OS === 'web') return;
  if (Platform.OS === 'android') {
    // Crisp, unmistakably satisfying Duolingo-like vibration pulse on Android
    Vibration.vibrate([0, 35, 35, 55]);
  }
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
};

export const triggerErrorHaptic = (enabled: boolean) => {
  if (!enabled || Platform.OS === 'web') return;
  if (Platform.OS === 'android') {
    Vibration.vibrate([0, 75, 55, 95]);
  }
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
};

export const triggerImpactHaptic = (enabled: boolean) => {
  if (!enabled || Platform.OS === 'web') return;
  if (Platform.OS === 'android') {
    Vibration.vibrate(30);
  }
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
};
