import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

interface DuoButtonProps {
  title: string;
  onPress: () => void;
  color?: string;
  shadowColor?: string;
  textColor?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  outline?: boolean;
  outlineBorderColor?: string;
  leftIcon?: React.ReactNode;
}

export const DuoButton: React.FC<DuoButtonProps> = ({
  title,
  onPress,
  color = '#58CC02',
  shadowColor = '#46A302',
  textColor = '#FFFFFF',
  disabled = false,
  style,
  outline = false,
  outlineBorderColor = '#CBD5E1',
  leftIcon,
}) => {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        outline
          ? {
              backgroundColor: 'transparent',
              borderWidth: 2,
              borderColor: outlineBorderColor,
              borderBottomWidth: pressed ? 2 : 4,
            }
          : {
              backgroundColor: disabled ? '#94A3B8' : color,
              borderBottomWidth: pressed ? 2 : 5,
              borderBottomColor: disabled ? '#64748B' : shadowColor,
            },
        pressed && !disabled && { transform: [{ translateY: 2 }] },
        style,
      ]}
    >
      <View style={styles.inner}>
        {leftIcon}
        <Text
          style={[
            styles.text,
            { color: outline ? textColor : '#FFFFFF' },
          ]}
        >
          {title}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});
