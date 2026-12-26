import LottieView from 'lottie-react-native';
import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { useApp } from '../context/AppContext';
import { MASCOT_FRAMES, MASCOT_HATS, ROTA_TIPS } from '../data/mascotWardrobe';
import { PatiMood } from '../types';
import { triggerTapHaptic } from '../utils/haptics';

interface PatiMascotProps {
  mood?: PatiMood;
  size?: number;
  animated?: boolean;
  /** Optional callback fired when Rota is tapped, returning a verified MEB tip/cheer */
  onSpeak?: (tip: string) => void;
  /** Optional preview overrides (used in Wardrobe picker) */
  hatOverride?: string;
  frameOverride?: string;
}

const LOTTIE_BY_MOOD: Record<PatiMood, any> = {
  happy: require('../../assets/lottie/happy.json'),
  excited: require('../../assets/lottie/excited.json'),
  thinking: require('../../assets/lottie/thinking.json'),
  sad: require('../../assets/lottie/sad.json'),
  cool: require('../../assets/lottie/cool.json'),
  celebrating: require('../../assets/lottie/celebrating.json'),
};

const AURA_BY_MOOD: Record<PatiMood, string> = {
  happy: 'rgba(88, 204, 2, 0.14)',
  excited: 'rgba(255, 150, 0, 0.16)',
  thinking: 'rgba(28, 176, 246, 0.14)',
  sad: 'rgba(255, 75, 75, 0.14)',
  cool: 'rgba(206, 130, 255, 0.16)',
  celebrating: 'rgba(255, 200, 0, 0.22)',
};

/**
 * Native 60 FPS Studio Lottie Mascot (Rota).
 * Supports equipped Wardrobe hats & glowing aura frames plus tap-to-speak MEB tips!
 */
export const PatiMascot: React.FC<PatiMascotProps> = ({
  mood = 'happy',
  size = 120,
  animated = true,
  onSpeak,
  hatOverride,
  frameOverride,
}) => {
  const { progress } = useApp();
  const lottieRef = useRef<LottieView>(null);
  const scale = useSharedValue(1);

  const equippedHatId = hatOverride ?? progress.settings.mascotHatId ?? 'none';
  const equippedFrameId = frameOverride ?? progress.settings.mascotFrameId ?? 'classic';

  const hat = MASCOT_HATS.find((h) => h.id === equippedHatId);
  const frame = MASCOT_FRAMES.find((f) => f.id === equippedFrameId);
  const showAccessories = size >= 52;
  const hasCustomFrame = showAccessories && !!frame && frame.id !== 'classic';
  const hasHat = showAccessories && !!hat && hat.id !== 'none';

  const handlePress = () => {
    triggerTapHaptic(progress.settings.hapticsEnabled);
    scale.value = withSequence(
      withSpring(1.14, { damping: 7, stiffness: 280 }),
      withSpring(1, { damping: 9, stiffness: 220 })
    );
    lottieRef.current?.reset();
    lottieRef.current?.play();

    if (onSpeak) {
      const tip = ROTA_TIPS[Math.floor(Math.random() * ROTA_TIPS.length)];
      onSpeak(tip);
    }
  };

  const popStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const innerSize = Math.round(size * 0.86);
  const hatBadgeSize = Math.max(22, Math.round(size * 0.34));

  return (
    <Pressable onPress={handlePress} disabled={!animated}>
      <Animated.View style={[styles.outer, { width: size, height: size }, popStyle]}>
        <View
          style={[
            styles.wrap,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor:
                size >= 52
                  ? hasCustomFrame
                    ? frame.glowColor
                    : AURA_BY_MOOD[mood]
                  : 'transparent',
              borderWidth: hasCustomFrame ? (size >= 80 ? 3 : 2.5) : 0,
              borderColor: hasCustomFrame ? frame.borderColor : 'transparent',
            },
          ]}
        >
          <LottieView
            ref={lottieRef}
            key={mood}
            source={LOTTIE_BY_MOOD[mood]}
            autoPlay={animated}
            loop={animated}
            style={{ width: innerSize, height: innerSize }}
          />
        </View>

        {hasHat && hat && (
          <View
            pointerEvents="none"
            style={[
              styles.hatBadge,
              {
                width: hatBadgeSize,
                height: hatBadgeSize,
                borderRadius: hatBadgeSize / 2,
                top: -Math.round(hatBadgeSize * 0.22),
                right: -Math.round(hatBadgeSize * 0.1),
                borderColor: hasCustomFrame ? frame.borderColor : '#10B981',
              },
            ]}
          >
            <Text style={{ fontSize: Math.round(hatBadgeSize * 0.62) }}>{hat.emoji}</Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  outer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  hatBadge: {
    position: 'absolute',
    backgroundColor: '#0F172A',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
});
