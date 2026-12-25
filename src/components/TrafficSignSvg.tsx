import React from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';

interface TrafficSignSvgProps {
  signId: string;
  size?: number;
}

const SIGN_IMAGES: Record<string, ImageSourcePropType> = {
  t_right_bend: require('../../assets/signs/t_right_bend.png'),
  t_left_bend: require('../../assets/signs/t_left_bend.png'),
  t_double_bend: require('../../assets/signs/t_double_bend.png'),
  t_steep_down: require('../../assets/signs/t_steep_down.png'),
  t_narrow_road: require('../../assets/signs/t_narrow_road.png'),
  t_bump: require('../../assets/signs/t_bump.png'),
  t_slippery: require('../../assets/signs/t_slippery.png'),
  t_pedestrian: require('../../assets/signs/t_pedestrian.png'),
  t_school: require('../../assets/signs/t_school.png'),
  t_roadworks: require('../../assets/signs/t_roadworks.png'),
  t_traffic_light: require('../../assets/signs/t_traffic_light.png'),
  t_two_way: require('../../assets/signs/t_two_way.png'),
  t_attention: require('../../assets/signs/t_attention.png'),
  t_crossroad: require('../../assets/signs/t_crossroad.png'),
  t_roundabout_warn: require('../../assets/signs/t_roundabout_warn.png'),
  t_railway: require('../../assets/signs/t_railway.png'),

  tt_yield: require('../../assets/signs/tt_yield.png'),
  tt_stop: require('../../assets/signs/tt_stop.png'),
  tt_no_entry: require('../../assets/signs/tt_no_entry.png'),
  tt_no_vehicles: require('../../assets/signs/tt_no_vehicles.png'),
  tt_no_right: require('../../assets/signs/tt_no_right.png'),
  tt_no_left: require('../../assets/signs/tt_no_left.png'),
  tt_no_uturn: require('../../assets/signs/tt_no_uturn.png'),
  tt_no_overtaking: require('../../assets/signs/tt_no_overtaking.png'),
  tt_speed_50: require('../../assets/signs/tt_speed_50.png'),
  tt_speed_70: require('../../assets/signs/tt_speed_70.png'),
  tt_no_parking: require('../../assets/signs/tt_no_parking.png'),
  tt_no_stopping: require('../../assets/signs/tt_no_stopping.png'),
  tt_mandatory_right: require('../../assets/signs/tt_mandatory_right.png'),
  tt_mandatory_straight: require('../../assets/signs/tt_mandatory_straight.png'),

  b_parking: require('../../assets/signs/b_parking.png'),
  b_hospital: require('../../assets/signs/b_hospital.png'),
  b_one_way: require('../../assets/signs/b_one_way.png'),
  b_pedestrian_zone: require('../../assets/signs/b_pedestrian_zone.png'),
  b_highway: require('../../assets/signs/b_highway.png'),
};

/**
 * Renders official Turkish KGM (Karayolları Genel Müdürlüğü) road sign imagery
 * bundled locally for 100% offline sharp display.
 */
export const TrafficSignSvg: React.FC<TrafficSignSvgProps> = ({ signId, size = 110 }) => {
  const source = SIGN_IMAGES[signId] ?? SIGN_IMAGES.t_attention;
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Image source={source} style={styles.img} resizeMode="contain" />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: {
    width: '100%',
    height: '100%',
  },
});
