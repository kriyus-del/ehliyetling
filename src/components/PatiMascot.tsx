import LottieView from 'lottie-react-native';
import React, { useRef } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { PatiMood } from '../types';

interface PatiMascotProps {
  mood?: PatiMood;
  size?: number;
  animated?: boolean;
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
 * Native 60 FPS Studio Lottie Mascot (zero multi-layer React Native transform bugs).
 * Automatically swaps fluid animated expressions by mood and pops on tap!
 */
export const PatiMascot: React.FC<PatiMascotProps> = ({
  mood = 'happy',
  size = 120,
  animated = true,
}) => {
  const lottieRef = useRef<LottieView>(null);
  const scale = useSharedValue(1);

  const handlePress = () => {
    scale.value = withSequence(
      withSpring(1.14, { damping: 7, stiffness: 280 }),
      withSpring(1, { damping: 9, stiffness: 220 })
    );
    lottieRef.current?.reset();
    lottieRef.current?.play();
  };

  const popStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const innerSize = Math.round(size * 0.88);

  return (
    <Pressable onPress={handlePress} disabled={!animated}>
      <Animated.View
        style={[
          styles.wrap,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: size >= 60 ? AURA_BY_MOOD[mood] : 'transparent',
          },
          popStyle,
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
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
