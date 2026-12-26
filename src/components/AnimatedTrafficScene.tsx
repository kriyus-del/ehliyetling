import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AnimatedSceneId } from '../types';
import { MotionSceneId, MotionTrafficScene } from './MotionTrafficScene';

interface AnimatedTrafficSceneProps {
  sceneId: AnimatedSceneId;
}

const MOTION_SCENES = new Set<string>([
  'motion_crosswalk_pedestrian',
  'motion_left_turn_yield',
  'motion_ambulance_zipper',
  'motion_overtake_solid_line',
  'motion_roundabout_entry',
  'motion_police_night_stop',
  'motion_police_speed_up',
  'motion_police_pull_over',
]);

const DIAGRAM_IMAGES: Partial<Record<AnimatedSceneId, ImageSourcePropType>> = {
  intersection_right_of_way: require('../../assets/diagrams/intersection_right_of_way.png'),
  intersection_ambulance: require('../../assets/diagrams/intersection_ambulance.png'),
  intersection_roundabout: require('../../assets/diagrams/intersection_roundabout.png'),
  intersection_main_side: require('../../assets/diagrams/intersection_main_side.png'),
  intersection_turning: require('../../assets/diagrams/intersection_turning.png'),
  intersection_tractor: require('../../assets/diagrams/intersection_tractor.png'),
  road_lines_overtaking: require('../../assets/diagrams/road_lines_overtaking.png'),
  steep_narrow_meeting: require('../../assets/diagrams/steep_narrow_meeting.png'),
  tram_priority: require('../../assets/diagrams/tram_priority.png'),
  following_distance: require('../../assets/diagrams/following_distance.png'),
  police_stop: require('../../assets/diagrams/police_stop.png'),
  police_pass: require('../../assets/diagrams/police_pass.png'),
  police_slow: require('../../assets/diagrams/police_slow.png'),
  police_night_pass: require('../../assets/diagrams/police_night_pass.png'),
};

/**
 * Displays crystal-clear 16:9 MEB textbook-style traffic exam diagrams
 * with tap-to-zoom full-screen inspection.
 */
export const AnimatedTrafficScene: React.FC<AnimatedTrafficSceneProps> = ({ sceneId }) => {
  const [zoomOpen, setZoomOpen] = useState(false);

  if (MOTION_SCENES.has(sceneId)) {
    return <MotionTrafficScene sceneId={sceneId as MotionSceneId} />;
  }

  const source = DIAGRAM_IMAGES[sceneId];
  if (!source) return null;

  return (
    <>
      <Pressable onPress={() => setZoomOpen(true)} style={styles.card}>
        <Image source={source} style={styles.image} resizeMode="cover" />
        <View style={styles.zoomHint}>
          <Ionicons name="expand" size={13} color="#FFFFFF" />
          <Text style={styles.zoomTxt}>Büyüt</Text>
        </View>
      </Pressable>

      <Modal
        visible={zoomOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setZoomOpen(false)}
      >
        <Pressable style={styles.modalBg} onPress={() => setZoomOpen(false)}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Sınav Görseli (Kapatmak için dokun)</Text>
            <Pressable onPress={() => setZoomOpen(false)} style={styles.closeCircle}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </Pressable>
          </View>
          <Image source={source} style={styles.fullImg} resizeMode="contain" />
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#334155',
    backgroundColor: '#0F172A',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  zoomHint: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  zoomTxt: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  modalHeader: {
    position: 'absolute',
    top: 48,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
  },
  closeCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullImg: {
    width: '100%',
    height: 320,
    borderRadius: 12,
  },
});
