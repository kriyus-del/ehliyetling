import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { AppState, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { triggerTapHaptic } from '../utils/haptics';
import {
  autoCheckForGitHubUpdate,
  GITHUB_RELEASES_URL,
  UpdateCheckResult,
} from '../utils/updater';
import { UpdateModal } from './UpdateModal';

/**
 * Non-intrusive slide-down in-app notification banner shown at the top
 * whenever a newer GitHub Release APK is detected automatically.
 */
export const UpdateBanner: React.FC = () => {
  const { progress } = useApp();
  const insets = useSafeAreaInsets();
  const [update, setUpdate] = useState<UpdateCheckResult | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const translateY = useSharedValue(-160);
  const opacity = useSharedValue(0);

  const hapticsOn = progress.settings.hapticsEnabled;

  useEffect(() => {
    let active = true;

    const runCheck = async () => {
      const res = await autoCheckForGitHubUpdate();
      if (active && res && res.status === 'update_available') {
        setDismissed(false);
        setUpdate(res);
      }
    };

    // Slight delay after cold start so launch stays snappy
    const timer = setTimeout(runCheck, 1800);

    // Also re-check when returning to foreground (throttled to every 6 hours internally)
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        runCheck();
      }
    });

    return () => {
      active = false;
      clearTimeout(timer);
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (update && !dismissed) {
      translateY.value = withSpring(0, { damping: 16, stiffness: 170 });
      opacity.value = withTiming(1, { duration: 220 });
    } else {
      translateY.value = withTiming(-160, { duration: 180 });
      opacity.value = withTiming(0, { duration: 160 });
    }
  }, [update, dismissed, translateY, opacity]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (!update) return null;

  return (
    <>
      {!dismissed && (
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.container,
            { top: Math.max(insets.top, 12) + 8 },
            animStyle,
          ]}
        >
          <Pressable
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              setModalOpen(true);
            }}
            style={styles.banner}
          >
            <View style={styles.iconCircle}>
              <Ionicons name="rocket" size={18} color="#FFFFFF" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.title} numberOfLines={1}>
                Yeni Güncelleme Hazır (v{update.latestVersion})
              </Text>
              <Text style={styles.sub} numberOfLines={1}>
                Yenilikleri görmek veya güncellemek için dokun
              </Text>
            </View>

            <Pressable
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                Linking.openURL(update.downloadUrl || GITHUB_RELEASES_URL).catch(() => {});
                setDismissed(true);
              }}
              style={styles.updateBtn}
            >
              <Text style={styles.updateBtnTxt}>Güncelle</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                setDismissed(true);
              }}
              hitSlop={8}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={18} color="#CBD5E1" />
            </Pressable>
          </Pressable>
        </Animated.View>
      )}

      <UpdateModal
        visible={modalOpen}
        update={update}
        onClose={() => {
          setModalOpen(false);
          setDismissed(true);
        }}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 12,
    right: 12,
    zIndex: 999,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0F172A',
    borderColor: '#10B981',
    borderWidth: 2,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#0A8F6B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  sub: {
    color: '#94A3B8',
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1,
  },
  updateBtn: {
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  updateBtnTxt: {
    color: '#052E16',
    fontSize: 12,
    fontWeight: '900',
  },
  closeBtn: {
    padding: 2,
  },
});
