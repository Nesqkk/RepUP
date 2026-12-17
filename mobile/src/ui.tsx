import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { C, s } from './theme';

export function Reveal({
  children,
  style,
  lift = false,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  lift?: boolean;
}) {
  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let alive = true;
    const motion = Animated.timing(enter, {
      toValue: 1,
      duration: lift ? 610 : 320,
      useNativeDriver: Platform.OS !== 'web',
    });
    const start = (reduce: boolean) => {
      if (!alive) return;
      if (reduce) enter.setValue(1);
      else motion.start();
    };
    if (Platform.OS === 'web') start(!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    else AccessibilityInfo.isReduceMotionEnabled().then(start, () => start(true));
    return () => {
      alive = false;
      motion.stop();
    };
  }, [enter, lift]);
  if (lift) {
    const rise = enter.interpolate({ inputRange: [0, 0.55, 1], outputRange: [8, -9, 0] });
    const rotation = enter.interpolate({
      inputRange: [0, 0.55, 1],
      outputRange: ['8deg', '-3deg', '0deg'],
    });
    return (
      <Animated.View style={[style, { transform: [{ translateY: rise }, { rotate: rotation }] }]}>
        {children}
      </Animated.View>
    );
  }
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: enter,
          transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [13, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  tone?: 'primary' | 'soft' | 'bare';
  disabled?: boolean;
  compact?: boolean;
};
export function Button({ label, onPress, icon: Icon, tone = 'primary', disabled, compact }: ButtonProps) {
  const color = C.text;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.row,
        {
          justifyContent: 'center',
          paddingHorizontal: compact ? 15 : 20,
          minHeight: compact ? 42 : 50,
          backgroundColor: tone === 'primary' ? C.primary : tone === 'soft' ? C.raised : 'transparent',
          borderRadius: compact ? 14 : 16,
          opacity: disabled ? 0.5 : pressed ? 0.75 : 1,
        },
      ]}
    >
      <Text
        style={{
          fontSize: compact ? 14 : 15,
          fontWeight: '600',
          color,
          flexShrink: 1,
          textAlign: 'center',
        }}
      >
        {label}
      </Text>
      {Icon && <Icon size={compact ? 17 : 19} color={color} />}
    </Pressable>
  );
}
export function Round({
  icon: Icon,
  label,
  onPress,
  disabled,
}: Required<Pick<ButtonProps, 'icon' | 'label' | 'onPress'>> & { disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.circle, { opacity: pressed || disabled ? 0.6 : 1 }]}
    >
      <Icon color={C.text} size={19} />
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 7, flexGrow: 1 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        placeholderTextColor={C.muted}
        accessibilityLabel={label}
        autoCapitalize="none"
        selectionColor={C.accent}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[s.input, focused && { borderColor: C.accent }]}
        {...props}
      />
    </View>
  );
}

export function Progress({ value }: { value: number }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      style={{ backgroundColor: C.line, height: 6, borderRadius: 4, overflow: 'hidden' }}
    >
      <View
        style={{
          width: (100 * value + '%') as `${number}%`,
          height: 6,
          borderRadius: 4,
          backgroundColor: C.accent,
        }}
      />
    </View>
  );
}
