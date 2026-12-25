import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Platform } from 'react-native';

export type SoundEffectName = 'correct' | 'wrong' | 'tap' | 'levelup';

const SOUND_SOURCES: Record<SoundEffectName, number> = {
  correct: require('../../assets/sounds/correct.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
  tap: require('../../assets/sounds/tap.wav'),
  levelup: require('../../assets/sounds/levelup.wav'),
};

const playerCache: Partial<Record<SoundEffectName, AudioPlayer>> = {};
let audioModeConfigured = false;

async function ensureAudioMode(): Promise<void> {
  if (audioModeConfigured) return;
  audioModeConfigured = true;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'mixWithOthers',
    });
  } catch {
    // Fallback cleanly if device ignores audio mode changes
  }
}

export function playSound(name: SoundEffectName, enabled: boolean): void {
  if (!enabled || Platform.OS === 'web') return;

  (async () => {
    try {
      await ensureAudioMode();
      let player = playerCache[name];
      if (!player) {
        player = createAudioPlayer(SOUND_SOURCES[name]);
        player.volume = name === 'tap' ? 0.55 : 0.85;
        playerCache[name] = player;
      }
      await player.seekTo(0);
      player.play();
    } catch {
      // Ignore audio errors cleanly
    }
  })();
}
