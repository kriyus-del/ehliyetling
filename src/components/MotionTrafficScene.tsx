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
  | 'motion_roundabout_entry'
  | 'motion_police_night_stop'
  | 'motion_police_speed_up'
  | 'motion_police_pull_over';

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

  if (
    sceneId === 'motion_police_night_stop' ||
    sceneId === 'motion_police_speed_up' ||
    sceneId === 'motion_police_pull_over'
  ) {
    const isNight = sceneId === 'motion_police_night_stop';
    return (
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 360 202.5" preserveAspectRatio="none">
        {/* Sky */}
        <Rect x={0} y={0} width={360} height={110} fill={isNight ? '#0B1120' : '#0EA5E9'} />
        {/* Horizon & Asphalt */}
        <Rect x={0} y={110} width={360} height={92.5} fill={isNight ? '#1E293B' : '#334155'} />
        <Line x1={0} y1={110} x2={360} y2={110} stroke={isNight ? '#334155' : '#94A3B8'} strokeWidth={3} />
        {/* Road lane markings */}
        <Line x1={40} y1={202.5} x2={125} y2={114} stroke="#E2E8F0" strokeWidth={3} opacity={0.65} />
        <Line x1={320} y1={202.5} x2={235} y2={114} stroke="#E2E8F0" strokeWidth={3} opacity={0.65} />
        {isNight && (
          <>
            <Circle cx={55} cy={36} r={18} fill="#FDE047" opacity={0.14} />
            <Circle cx={55} cy={36} r={6} fill="#FEF08A" opacity={0.85} />
            <Circle cx={305} cy={36} r={18} fill="#FDE047" opacity={0.14} />
            <Circle cx={305} cy={36} r={6} fill="#FEF08A" opacity={0.85} />
          </>
        )}
        {/* Motion guide arc / arrow */}
        {sceneId === 'motion_police_night_stop' && (
          <Path
            d="M 118 42 Q 152 24 182 42"
            stroke="#EF4444"
            strokeWidth={3}
            strokeDasharray="5,4"
            fill="none"
            opacity={0.9}
          />
        )}
        {sceneId === 'motion_police_speed_up' && (
          <Path
            d="M 248 76 Q 222 60 202 74"
            stroke="#38BDF8"
            strokeWidth={3.5}
            strokeDasharray="6,4"
            fill="none"
            opacity={0.95}
          />
        )}
        {sceneId === 'motion_police_pull_over' && (
          <Path
            d="M 225 78 Q 258 96 276 136"
            stroke="#FACC15"
            strokeWidth={3.5}
            strokeDasharray="6,4"
            fill="none"
            opacity={0.95}
          />
        )}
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

  // Scene 6: Traffic Police Night STOP (45 deg short vertical red wand wave)
  const s6WandArm = useAnimatedStyle(() => {
    const wave = Math.sin(t.value * Math.PI * 6) * 26;
    return {
      transform: [{ rotate: `${-16 + wave}deg` }],
    };
  });

  // Scene 7: Traffic Police Speed Up (beckoning arm inward repeatedly)
  const s7BeckonArm = useAnimatedStyle(() => {
    const swing = Math.sin(t.value * Math.PI * 6) * 28;
    return {
      transform: [{ rotate: `${-18 - swing}deg` }],
    };
  });

  // Scene 8: Traffic Police Pull Over (pointing down/right to shoulder)
  const s8PullArm = useAnimatedStyle(() => {
    const sweep = interpolate(
      (t.value * 2) % 1,
      [0, 0.5, 1],
      [-15, 42, -15],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ rotate: `${sweep}deg` }],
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

        {(sceneId === 'motion_police_night_stop' ||
          sceneId === 'motion_police_speed_up' ||
          sceneId === 'motion_police_pull_over') && (
          <View style={styles.policeCenter}>
            {/* Officer Torso, Head & Cap */}
            <Svg width={120} height={150} viewBox="0 0 120 150">
              {/* Legs */}
              <Rect x={42} y={96} width={15} height={46} rx={5} fill="#0F172A" />
              <Rect x={63} y={96} width={15} height={46} rx={5} fill="#0F172A" />
              {/* Reflective Traffic Police Vest */}
              <Rect x={34} y={48} width={52} height={52} rx={12} fill="#1E3A8A" />
              <Rect x={37} y={50} width={46} height={44} rx={9} fill="#EAB308" />
              <Rect x={37} y={66} width={46} height={6} fill="#F8FAFC" opacity={0.9} />
              <Rect x={37} y={78} width={46} height={6} fill="#F8FAFC" opacity={0.9} />
              {/* Head */}
              <Circle cx={60} cy={31} r={14} fill="#FDBA74" />
              {/* Police Cap */}
              <Path d="M 44 24 Q 60 10 76 24 Z" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth={2} />
              <Rect x={46} y={23} width={28} height={4} rx={2} fill="#0F172A" />
              {/* Static resting left arm (for night stop & speed up) */}
              {sceneId !== 'motion_police_pull_over' && (
                <Rect x={22} y={54} width={12} height={38} rx={6} fill="#1E3A8A" />
              )}
              {/* Extended pointing arm on left for pull_over */}
              {sceneId === 'motion_police_pull_over' && (
                <Rect x={4} y={54} width={34} height={12} rx={6} fill="#1E3A8A" />
              )}
            </Svg>

            {/* Animated Right Arm + Red Light Wand for Night STOP */}
            {sceneId === 'motion_police_night_stop' && (
              <Animated.View style={[styles.policeArmPivotLeft, s6WandArm]}>
                <View style={styles.redWand} />
                <View style={styles.armUpper} />
              </Animated.View>
            )}

            {/* Animated Right Arm Beckoning for Speed Up */}
            {sceneId === 'motion_police_speed_up' && (
              <Animated.View style={[styles.policeArmPivotRight, s7BeckonArm]}>
                <View style={styles.armHorizontal} />
                <View style={styles.whiteGlove} />
              </Animated.View>
            )}

            {/* Animated Right Arm Sweeping to Shoulder for Pull Over */}
            {sceneId === 'motion_police_pull_over' && (
              <Animated.View style={[styles.policeArmPivotRight, s8PullArm]}>
                <View style={styles.armHorizontal} />
                <View style={styles.whiteGlove} />
              </Animated.View>
            )}
          </View>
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
  policeCenter: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 4,
  },
  policeArmPivotLeft: {
    position: 'absolute',
    left: '38%',
    bottom: 84,
    width: 14,
    height: 58,
    alignItems: 'center',
    justifyContent: 'flex-end',
    transformOrigin: 'bottom center',
  },
  policeArmPivotRight: {
    position: 'absolute',
    left: '56%',
    bottom: 82,
    width: 58,
    height: 16,
    flexDirection: 'row',
    alignItems: 'center',
    transformOrigin: 'left center',
  },
  armUpper: {
    width: 11,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#1E3A8A',
  },
  redWand: {
    width: 8,
    height: 30,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: '#FCA5A5',
    marginBottom: 2,
  },
  armHorizontal: {
    width: 38,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#1E3A8A',
  },
  whiteGlove: {
    width: 13,
    height: 13,
    borderRadius: 6.5,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    marginLeft: -2,
  },
});
