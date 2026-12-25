import React from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';

interface DashboardLightSvgProps {
  lightId: string;
  size?: number;
}

const DASH_IMAGES: Record<string, ImageSourcePropType> = {
  dash_oil: require('../../assets/dashboard/dash_oil.png'),
  dash_temp: require('../../assets/dashboard/dash_temp.png'),
  dash_battery: require('../../assets/dashboard/dash_battery.png'),
  dash_handbrake: require('../../assets/dashboard/dash_handbrake.png'),
  dash_seatbelt: require('../../assets/dashboard/dash_seatbelt.png'),
  dash_engine: require('../../assets/dashboard/dash_engine.png'),
  dash_abs: require('../../assets/dashboard/dash_abs.png'),
  dash_fuel: require('../../assets/dashboard/dash_fuel.png'),
  dash_tpms: require('../../assets/dashboard/dash_tpms.png'),
  dash_highbeam: require('../../assets/dashboard/dash_highbeam.png'),
  dash_lowbeam: require('../../assets/dashboard/dash_lowbeam.png'),
  dash_fog: require('../../assets/dashboard/dash_fog.png'),
};

const ACCENT_COLOR: Record<string, string> = {
  dash_oil: '#EF4444',
  dash_temp: '#EF4444',
  dash_battery: '#EF4444',
  dash_handbrake: '#EF4444',
  dash_seatbelt: '#EF4444',
  dash_engine: '#F59E0B',
  dash_abs: '#F59E0B',
  dash_fuel: '#F59E0B',
  dash_tpms: '#F59E0B',
  dash_highbeam: '#3B82F6',
  dash_lowbeam: '#22C55E',
  dash_fog: '#22C55E',
};

/**
 * Renders official ISO automotive dashboard indicator icons bundled offline.
 */
export const DashboardLightSvg: React.FC<DashboardLightSvgProps> = ({
  lightId,
  size = 110,
}) => {
  const source = DASH_IMAGES[lightId] ?? DASH_IMAGES.dash_engine;
  const borderColor = ACCENT_COLOR[lightId] ?? '#F59E0B';

  return (
    <View
      style={[
        styles.card,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.2),
          borderColor,
          padding: Math.round(size * 0.1),
        },
      ]}
    >
      <Image source={source} style={styles.img} resizeMode="contain" />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  img: {
    width: '100%',
    height: '100%',
  },
});
