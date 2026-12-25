import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

export function stopSpeaking(): void {
  if (Platform.OS === 'web') return;
  try {
    Speech.stop();
  } catch {
    // ignore
  }
}

export function speakTurkishQuestion(
  questionText: string,
  options: [string, string, string, string],
  onDone?: () => void
): void {
  if (Platform.OS === 'web') return;
  try {
    Speech.stop();
    const spoken = `${questionText}. A şıkkı: ${options[0]}. B şıkkı: ${options[1]}. C şıkkı: ${options[2]}. D şıkkı: ${options[3]}.`;
    Speech.speak(spoken, {
      language: 'tr-TR',
      pitch: 1.0,
      rate: 0.96,
      onDone,
      onStopped: onDone,
      onError: onDone,
    });
  } catch {
    onDone?.();
  }
}
