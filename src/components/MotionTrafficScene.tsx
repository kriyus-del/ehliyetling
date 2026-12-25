import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

export type MotionSceneId =
  | 'motion_crosswalk_pedestrian'
  | 'motion_left_turn_yield'
  | 'motion_ambulance_zipper'
  | 'motion_overtake_solid_line'
  | 'motion_roundabout_entry';

interface MotionTrafficSceneProps {
  sceneId: MotionSceneId;
}

const DURATION_MS = 4800;

interface CarSpriteProps {
  color: string;
  label: string;
  width?: number;
  height?: number;
  isTruck?: boolean;
  isAmbulance?: boolean;
  blinkLeft?: boolean;
  blinkRight?: boolean;
  braking?: boolean;
  blinkVal: SharedValue<number>;
}

/**
 * Sleek, crystal-clear top-down MEB textbook automotive sprite (facing RIGHT = 0 deg).
 */
const CarSprite: React.FC<CarSpriteProps> = ({
  color,
  label,
  width = 46,
  height = 24,
  isTruck = false,
  isAmbulance = false,
  blinkLeft = false,
  blinkRight = false,
  braking = false,
  blinkVal,
}) => {
  const signalStyle = useAnimatedStyle(() => ({
    opacity: blinkVal.value > 0.5 ? 1 : 0.15,
  }));
  const sirenRedStyle = useAnimatedStyle(() => ({
    opacity: blinkVal.value > 0.5 ? 1 : 0.2,
  }));
  const sirenBlueStyle = useAnimatedStyle(() => ({
    opacity: blinkVal.value <= 0.5 ? 1 : 0.2,
  }));

  return (
    <View style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={width} height={height} viewBox="0 0 60 32">
        {/* Drop shadow */}
        <Rect x={3} y={4} width={54} height={26} rx={isTruck ? 5 : 9} fill="rgba(0,0,0,0.35)" />
        {/* Chassis */}
        <Rect
          x={2}
          y={2}
          width={56}
          height={28}
          rx={isTruck ? 4 : 9}
          fill={isAmbulance ? '#F8FAFC' : color}
          stroke={isAmbulance ? '#DC2626' : '#0F172A'}
          strokeWidth={1.6}
        />
        {/* Windshield & Roof */}
        {isTruck ? (
          <>
            <Rect x={5} y={5} width={35} height={22} rx={2} fill="#CBD5E1" opacity={0.9} />
            <Rect x={43} y={6} width={9} height={20} rx={2} fill="#1E293B" opacity={0.85} />
          </>
        ) : isAmbulance ? (
          <>
            <Rect x={42} y={6} width={9} height={20} rx={3} fill="#1E293B" opacity={0.85} />
            <Rect x={14} y={13} width={16} height={6} rx={1} fill="#EF4444" />
            <Rect x={19} y={8} width={6} height={16} rx={1} fill="#EF4444" />
          </>
        ) : (
          <>
            <Rect x={12} y={6} width={35} height={20} rx={6} fill="#0F172A" opacity={0.45} />
            <Rect x={18} y={8} width={19} height={16} rx={4} fill={color} />
            <Rect x={38} y={7} width={8} height={18} rx={3} fill="#BAE6FD" opacity={0.75} />
          </>
        )}
        {/* Headlights (right front) */}
        <Rect x={55} y={5} width={3} height={6} rx={1.5} fill="#FEF08A" />
        <Rect x={55} y={21} width={3} height={6} rx={1.5} fill="#FEF08A" />
        {/* Taillights (left back) */}
        <Rect x={2} y={5} width={3} height={6} rx={1.5} fill={braking ? '#FF1E1E' : '#991B1B'} />
        <Rect x={2} y={21} width={3} height={6} rx={1.5} fill={braking ? '#FF1E1E' : '#991B1B'} />
      </Svg>

      {/* Turn signals */}
      {blinkLeft && (
        <Animated.View
          style={[
            styles.signalDot,
            { top: -2, right: 3, backgroundColor: '#F59E0B' },
            signalStyle,
          ]}
        />
      )}
      {blinkRight && (
        <Animated.View
          style={[
            styles.signalDot,
            { bottom: -2, right: 3, backgroundColor: '#F59E0B' },
            signalStyle,
          ]}
        />
      )}

      {/* Ambulance Flashing Lightbar */}
      {isAmbulance && (
        <>
          <Animated.View
            style={[
              styles.sirenDot,
              { top: 3, right: 14, backgroundColor: '#EF4444' },
              sirenRedStyle,
            ]}
          />
          <Animated.View
            style={[
              styles.sirenDot,
              { bottom: 3, right: 14, backgroundColor: '#3B82F6' },
              sirenBlueStyle,
            ]}
          />
        </>
      )}

      {/* High-contrast Vehicle Number Badge */}
      <View style={styles.numBadge}>
        <Text style={styles.numBadgeTxt}>{label}</Text>
      </View>
    </View>
  );
};

/**
 * Top-down pedestrian sprite with bright orange safety jacket
 */
const PedestrianSprite: React.FC = () => (
  <View style={styles.pedWrap}>
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={9} fill="#F97316" stroke="#FFFFFF" strokeWidth={2} />
      <Circle cx={12} cy={12} r={4.2} fill="#1E293B" />
    </Svg>
    <View style={styles.pedTag}>
      <Text style={styles.pedTagTxt}>YAYA</Text>
    </View>
  </View>
);

const RoadBackdrop: React.FC<{ sceneId: MotionSceneId }> = ({ sceneId }) => {
  if (sceneId === 'motion_crosswalk_pedestrian') {
    return (
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 360 202.5" preserveAspectRatio="none">
        {/* Sidewalks */}
        <Rect x={0} y={0} width={360} height={202.5} fill="#166534" />
        <Rect x={0} y={24} width={360} height={18} fill="#94A3B8" />
        <Rect x={0} y={160.5} width={360} height={18} fill="#94A3B8" />
        {/* 2-Lane Asphalt */}
        <Rect x={0} y={42} width={360} height={118.5} fill="#1F2937" />
        {/* Road Edges */}
        <Line x1={0} y1={45} x2={360} y2={45} stroke="#E2E8F0" strokeWidth={2} />
        <Line x1={0} y1={157.5} x2={360} y2={157.5} stroke="#E2E8F0" strokeWidth={2} />
        {/* Dashed Center Line */}
        <Line
          x1={0}
          y1={101.25}
          x2={170}
          y2={101.25}
          stroke="#F8FAFC"
          strokeWidth={2.5}
          strokeDasharray="12,10"
        />
        <Line
          x1={232}
          y1={101.25}
          x2={360}
          y2={101.25}
          stroke="#F8FAFC"
          strokeWidth={2.5}
          strokeDasharray="12,10"
        />
        {/* Stop Line */}
        <Line x1={174} y1={105} x2={174} y2={156} stroke="#FFFFFF" strokeWidth={4} />
        {/* Zebra Crosswalk */}
        {[49, 64, 79, 94, 109, 124, 139].map((y) => (
          <Rect key={y} x={182} y={y} width={44} height={9} rx={1.5} fill="#F8FAFC" />
        ))}
      </Svg>
    );
  }

  if (sceneId === 'motion_left_turn_yield') {
    return (
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 360 202.5" preserveAspectRatio="none">
        <Rect x={0} y={0} width={360} height={202.5} fill="#15803D" />
        {/* Horizontal Road */}
        <Rect x={0} y={54} width={360} height={94} fill="#1F2937" />
        {/* Vertical Road */}
        <Rect x={133} y={0} width={94} height={202.5} fill="#1F2937" />
        {/* Center Lines */}
        <Line x1={0} y1={101.25} x2={130} y2={101.25} stroke="#F8FAFC" strokeWidth={2.5} strokeDasharray="10,8" />
        <Line x1={230} y1={101.25} x2={360} y2={101.25} stroke="#F8FAFC" strokeWidth={2.5} strokeDasharray="10,8" />
        <Line x1={180} y1={0} x2={180} y2={52} stroke="#F8FAFC" strokeWidth={2.5} strokeDasharray="10,8" />
        <Line x1={180} y1={150} x2={180} y2={202.5} stroke="#F8FAFC" strokeWidth={2.5} strokeDasharray="10,8" />
        {/* Planned path dashed arrows */}
        <Path
          d="M 110 124 Q 190 124 198 46"
          stroke="#FACC15"
          strokeWidth={2.5}
          strokeDasharray="6,5"
          fill="none"
          opacity={0.75}
        />
        <Line
          x1={275}
          y1={78}
          x2={105}
          y2={78}
          stroke="#38BDF8"
          strokeWidth={2.5}
          strokeDasharray="6,5"
          opacity={0.75}
        />
      </Svg>
    );
  }

  if (sceneId === 'motion_ambulance_zipper') {
    return (
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 360 202.5" preserveAspectRatio="none">
        <Rect x={0} y={0} width={360} height={202.5} fill="#14532D" />
        {/* Wide 2-lane Highway with shoulders */}
        <Rect x={0} y={28} width={360} height={146.5} fill="#1F2937" />
        <Line x1={0} y1={42} x2={360} y2={42} stroke="#F8FAFC" strokeWidth={2.5} />
        <Line x1={0} y1={160.5} x2={360} y2={160.5} stroke="#F8FAFC" strokeWidth={2.5} />
        {/* Dashed Lane Divider */}
        <Line
          x1={0}
          y1={101.25}
          x2={360}
          y2={101.25}
          stroke="#F8FAFC"
          strokeWidth={2.5}
          strokeDasharray="14,10"
        />
        {/* Emergency Corridor Glow */}
        <Rect x={0} y={84} width={360} height={34.5} fill="#EF4444" opacity={0.1} />
      </Svg>
    );
  }

  if (sceneId === 'motion_overtake_solid_line') {
    return (
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 360 202.5" preserveAspectRatio="none">
        <Rect x={0} y={0} width={360} height={202.5} fill="#166534" />
        {/* 2-Lane Two-Way Road */}
        <Rect x={0} y={40} width={360} height={122.5} fill="#1F2937" />
        <Line x1={0} y1={44} x2={360} y2={44} stroke="#E2E8F0" strokeWidth={2} />
        <Line x1={0} y1={158.5} x2={360} y2={158.5} stroke="#E2E8F0" strokeWidth={2} />
        {/* SOLID CONTINUOUS CENTER LINE (NO OVERTAKING!) */}
        <Line x1={0} y1={101.25} x2={360} y2={101.25} stroke="#FACC15" strokeWidth={4} />
        {/* Red X Danger Marker */}
        <Circle cx={225} cy={72} r={14} fill="rgba(239,68,68,0.22)" stroke="#EF4444" strokeWidth={2} />
      </Svg>
    );
  }

  // motion_roundabout_entry
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 360 202.5" preserveAspectRatio="none">
      <Rect x={0} y={0} width={360} height={202.5} fill="#15803D" />
      {/* 4 Arms */}
      <Rect x={0} y={70} width={360} height={62} fill="#1F2937" />
      <Rect x={149} y={0} width={62} height={202.5} fill="#1F2937" />
      {/* Outer Roundabout Asphalt Ring */}
      <Circle cx={180} cy={101.25} r={74} fill="#1F2937" stroke="#E2E8F0" strokeWidth={2} />
      {/* Center Green Island */}
      <Circle cx={180} cy={101.25} r={34} fill="#16A34A" stroke="#F8FAFC" strokeWidth={3} />
      {/* Roundabout circulation arrows */}
      <Circle
        cx={180}
        cy={101.25}
        r={54}
        fill="none"
        stroke="#F8FAFC"
        strokeWidth={1.8}
        strokeDasharray="8,8"
        opacity={0.7}
      />
      {/* Yield dashed line at bottom arm */}
      <Line x1={180} y1={174} x2={211} y2={174} stroke="#FACC15" strokeWidth={4} strokeDasharray="5,4" />
    </Svg>
  );
};

export const MotionTrafficScene: React.FC<MotionTrafficSceneProps> = ({ sceneId }) => {
  const [box, setBox] = useState({ w: 340, h: 191 });
  const [playing, setPlaying] = useState(true);
  const [secondsText, setSecondsText] = useState('00:00');

  const t = useSharedValue(0);
  const blink = useSharedValue(0);

  const onPlaybackFinished = useCallback(() => {
    setPlaying(false);
    setSecondsText('00:05');
  }, []);

  const startPlayback = useCallback(
    (fromZero = true) => {
      if (fromZero) {
        t.value = 0;
        setSecondsText('00:00');
      }
      setPlaying(true);
      const remainingMs = Math.max(150, Math.round((1 - (fromZero ? 0 : t.value)) * DURATION_MS));
      t.value = withTiming(
        1,
        { duration: remainingMs, easing: Easing.linear },
        (finished) => {
          if (finished) {
            runOnJS(onPlaybackFinished)();
          }
        }
      );
    },
    [onPlaybackFinished, t]
  );

  // Blink signals continuously & auto-play on mount/scene change
  useEffect(() => {
    blink.value = withRepeat(withTiming(1, { duration: 360 }), -1, true);
    startPlayback(true);
  }, [sceneId, blink, startPlayback]);

  // Lightweight timer text sync while playing
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const sec = Math.min(5, Math.round(t.value * 5));
      setSecondsText(`00:0${sec}`);
    }, 250);
    return () => clearInterval(id);
  }, [playing, t]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 20 && height > 20) {
      setBox({ w: width, h: height });
    }
  };

  const progressBarStyle = useAnimatedStyle(() => ({
    width: `${Math.round(t.value * 100)}%`,
  }));

  // ================= ACTOR ANIMATED STYLES =================
  // Scene 1: Crosswalk Pedestrian + Stopping Car 1 + Illegally Overtaking Car 2
  const s1Ped = useAnimatedStyle(() => ({
    transform: [
      { translateX: box.w * 0.56 - 11 },
      { translateY: interpolate(t.value, [0, 0.85, 1], [box.h * 0.14, box.h * 0.62, box.h * 0.66], Extrapolation.CLAMP) - 11 },
    ],
  }));
  const s1Car1 = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(t.value, [0, 0.55, 1], [box.w * 0.14, box.w * 0.40, box.w * 0.40], Extrapolation.CLAMP) - 23 },
      { translateY: box.h * 0.66 - 12 },
    ],
  }));
  const s1Car2 = useAnimatedStyle(() => {
    const x = interpolate(t.value, [0, 0.35, 0.72, 1], [box.w * 0.04, box.w * 0.21, box.w * 0.42, box.w * 0.50], Extrapolation.CLAMP);
    const y = interpolate(t.value, [0, 0.35, 0.72, 1], [box.h * 0.66, box.h * 0.65, box.h * 0.35, box.h * 0.35], Extrapolation.CLAMP);
    const rot = interpolate(t.value, [0, 0.32, 0.52, 0.75, 1], [0, 0, -24, 0, 0], Extrapolation.CLAMP);
    return {
      transform: [{ translateX: x - 23 }, { translateY: y - 12 }, { rotate: `${rot}deg` }],
    };
  });

  // Scene 2: Uncontrolled Intersection Left Turn (Car 1) vs Straight Oncoming (Car 2)
  const s2Car1 = useAnimatedStyle(() => {
    const x = interpolate(t.value, [0, 0.55, 1], [box.w * 0.14, box.w * 0.42, box.w * 0.49], Extrapolation.CLAMP);
    const y = interpolate(t.value, [0, 0.55, 1], [box.h * 0.62, box.h * 0.61, box.h * 0.52], Extrapolation.CLAMP);
    const rot = interpolate(t.value, [0, 0.5, 1], [0, -8, -42], Extrapolation.CLAMP);
    return {
      transform: [{ translateX: x - 23 }, { translateY: y - 12 }, { rotate: `${rot}deg` }],
    };
  });
  const s2Car2 = useAnimatedStyle(() => {
    const x = interpolate(t.value, [0, 0.75, 1], [box.w * 0.88, box.w * 0.58, box.w * 0.53], Extrapolation.CLAMP);
    return {
      transform: [{ translateX: x - 23 }, { translateY: box.h * 0.38 - 12 }, { rotate: '180deg' }],
    };
  });

  // Scene 3: Ambulance Zipper (Fermuar Sistemi)
  const s3Car1 = useAnimatedStyle(() => {
    const x = interpolate(t.value, [0, 1], [box.w * 0.38, box.w * 0.62], Extrapolation.CLAMP);
    const y = interpolate(t.value, [0, 0.2, 0.5, 1], [box.h * 0.36, box.h * 0.36, box.h * 0.21, box.h * 0.21], Extrapolation.CLAMP);
    const rot = interpolate(t.value, [0, 0.22, 0.36, 0.52, 1], [0, -14, -14, 0, 0], Extrapolation.CLAMP);
    return {
      transform: [{ translateX: x - 23 }, { translateY: y - 12 }, { rotate: `${rot}deg` }],
    };
  });
  const s3Car2 = useAnimatedStyle(() => {
    const x = interpolate(t.value, [0, 1], [box.w * 0.46, box.w * 0.70], Extrapolation.CLAMP);
    const y = interpolate(t.value, [0, 0.2, 0.5, 1], [box.h * 0.64, box.h * 0.64, box.h * 0.79, box.h * 0.79], Extrapolation.CLAMP);
    const rot = interpolate(t.value, [0, 0.22, 0.36, 0.52, 1], [0, 14, 14, 0, 0], Extrapolation.CLAMP);
    return {
      transform: [{ translateX: x - 23 }, { translateY: y - 12 }, { rotate: `${rot}deg` }],
    };
  });
  const s3Ambulance = useAnimatedStyle(() => {
    const x = interpolate(t.value, [0, 0.25, 1], [box.w * 0.08, box.w * 0.22, box.w * 0.86], Extrapolation.CLAMP);
    return {
      transform: [{ translateX: x - 26 }, { translateY: box.h * 0.50 - 13 }],
    };
  });

  // Scene 4: Illegal Overtaking on Solid Line
  const s4Truck = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(t.value, [0, 1], [box.w * 0.28, box.w * 0.56], Extrapolation.CLAMP) - 28 },
      { translateY: box.h * 0.66 - 14 },
    ],
  }));
  const s4Car2 = useAnimatedStyle(() => {
    const x = interpolate(t.value, [0, 0.3, 0.75, 1], [box.w * 0.12, box.w * 0.24, box.w * 0.48, box.w * 0.55], Extrapolation.CLAMP);
    const y = interpolate(t.value, [0, 0.28, 0.62, 1], [box.h * 0.66, box.h * 0.65, box.h * 0.35, box.h * 0.35], Extrapolation.CLAMP);
    const rot = interpolate(t.value, [0, 0.25, 0.45, 0.65, 1], [0, 0, -22, 0, 0], Extrapolation.CLAMP);
    return {
      transform: [{ translateX: x - 23 }, { translateY: y - 12 }, { rotate: `${rot}deg` }],
    };
  });
  const s4Oncoming = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(t.value, [0, 1], [box.w * 0.96, box.w * 0.68], Extrapolation.CLAMP) - 23 },
      { translateY: box.h * 0.35 - 12 },
      { rotate: '180deg' },
    ],
  }));

  // Scene 5: Roundabout Priority (Car 1 orbiting counter-clockwise inside, Car 2 approaching)
  const s5Car1 = useAnimatedStyle(() => {
    // Counter-clockwise arc along bottom-right to top-right around center (0.5, 0.5)
    const angle = interpolate(t.value, [0, 1], [1.95, 0.75], Extrapolation.CLAMP);
    const rx = box.w * (54 / 360);
    const ry = box.h * (54 / 202.5);
    const cx = box.w * 0.5 + Math.cos(angle) * rx;
    const cy = box.h * 0.5 + Math.sin(angle) * ry;
    const deg = (angle * 180) / Math.PI - 90;
    return {
      transform: [{ translateX: cx - 23 }, { translateY: cy - 12 }, { rotate: `${deg}deg` }],
    };
  });
  const s5Car2 = useAnimatedStyle(() => {
    const y = interpolate(t.value, [0, 0.65, 1], [box.h * 0.94, box.h * 0.84, box.h * 0.84], Extrapolation.CLAMP);
    return {
      transform: [{ translateX: box.w * 0.545 - 23 }, { translateY: y - 12 }, { rotate: '-90deg' }],
    };
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.stage} onLayout={handleLayout}>
        <RoadBackdrop sceneId={sceneId} />

        {/* Live MEB Video Badge */}
        <View style={styles.liveBadge}>
          <View style={[styles.liveDot, { backgroundColor: playing ? '#EF4444' : '#22C55E' }]} />
          <Text style={styles.liveTxt}>MEB ANİMASYON</Text>
        </View>

        {/* Animated Actors */}
        {sceneId === 'motion_crosswalk_pedestrian' && (
          <>
            <Animated.View style={[styles.actor, s1Ped]}>
              <PedestrianSprite />
            </Animated.View>
            <Animated.View style={[styles.actor, s1Car1]}>
              <CarSprite color="#3B82F6" label="1" braking blinkVal={blink} />
            </Animated.View>
            <Animated.View style={[styles.actor, s1Car2]}>
              <CarSprite color="#EF4444" label="2" blinkLeft blinkVal={blink} />
            </Animated.View>
          </>
        )}

        {sceneId === 'motion_left_turn_yield' && (
          <>
            <Animated.View style={[styles.actor, s2Car1]}>
              <CarSprite color="#F59E0B" label="1" blinkLeft blinkVal={blink} />
            </Animated.View>
            <Animated.View style={[styles.actor, s2Car2]}>
              <CarSprite color="#38BDF8" label="2" blinkVal={blink} />
            </Animated.View>
          </>
        )}

        {sceneId === 'motion_ambulance_zipper' && (
          <>
            <Animated.View style={[styles.actor, s3Car1]}>
              <CarSprite color="#94A3B8" label="1" blinkLeft blinkVal={blink} />
            </Animated.View>
            <Animated.View style={[styles.actor, s3Car2]}>
              <CarSprite color="#3B82F6" label="2" blinkRight blinkVal={blink} />
            </Animated.View>
            <Animated.View style={[styles.actor, s3Ambulance]}>
              <CarSprite color="#FFFFFF" label="112" width={52} height={26} isAmbulance blinkVal={blink} />
            </Animated.View>
          </>
        )}

        {sceneId === 'motion_overtake_solid_line' && (
          <>
            <Animated.View style={[styles.actor, s4Truck]}>
              <CarSprite color="#64748B" label="1" width={56} height={28} isTruck blinkVal={blink} />
            </Animated.View>
            <Animated.View style={[styles.actor, s4Car2]}>
              <CarSprite color="#EF4444" label="2" blinkLeft blinkVal={blink} />
            </Animated.View>
            <Animated.View style={[styles.actor, s4Oncoming]}>
              <CarSprite color="#22C55E" label="3" blinkVal={blink} />
            </Animated.View>
          </>
        )}

        {sceneId === 'motion_roundabout_entry' && (
          <>
            <Animated.View style={[styles.actor, s5Car1]}>
              <CarSprite color="#38BDF8" label="1" blinkVal={blink} />
            </Animated.View>
            <Animated.View style={[styles.actor, s5Car2]}>
              <CarSprite color="#F97316" label="2" braking blinkVal={blink} />
            </Animated.View>
          </>
        )}
      </View>

      {/* MEB Video Player Control Strip */}
      <View style={styles.controlsBar}>
        <Pressable
          onPress={() => {
            if (playing) {
              // Pause smoothly at current position
              t.value = t.value;
              setPlaying(false);
            } else {
              startPlayback(t.value >= 0.98);
            }
          }}
          style={styles.ctrlBtn}
        >
          <Ionicons name={playing ? 'pause' : 'play'} size={15} color="#FFFFFF" />
          <Text style={styles.ctrlTxt}>{playing ? 'Duraklat' : 'Oynat'}</Text>
        </Pressable>

        <View style={styles.scrubTrack}>
          <Animated.View style={[styles.scrubFill, progressBarStyle]} />
        </View>

        <Text style={styles.timeTxt}>{secondsText} / 00:05</Text>

        <Pressable onPress={() => startPlayback(true)} style={styles.replayBtn}>
          <Ionicons name="refresh" size={15} color="#38BDF8" />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#334155',
    backgroundColor: '#0F172A',
  },
  stage: {
    width: '100%',
    aspectRatio: 16 / 9,
    position: 'relative',
    overflow: 'hidden',
  },
  liveBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15,23,42,0.82)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  liveTxt: {
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  actor: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
  },
  signalDot: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  sirenDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  numBadge: {
    position: 'absolute',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#0F172A',
    borderWidth: 1.4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  numBadgeTxt: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },
  pedWrap: {
    alignItems: 'center',
  },
  pedTag: {
    marginTop: 1,
    backgroundColor: '#0F172A',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  pedTagTxt: {
    color: '#FDBA74',
    fontSize: 7.5,
    fontWeight: '900',
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#0F172A',
  },
  ctrlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1E293B',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  ctrlTxt: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  scrubTrack: {
    flex: 1,
    height: 6,
    borderRadius: 99,
    backgroundColor: '#334155',
    overflow: 'hidden',
  },
  scrubFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: '#38BDF8',
  },
  timeTxt: {
    color: '#94A3B8',
    fontSize: 10.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  replayBtn: {
    padding: 5,
    borderRadius: 8,
    backgroundColor: '#1E293B',
  },
});
