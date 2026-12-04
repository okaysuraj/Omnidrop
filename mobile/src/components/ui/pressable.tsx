import { Spring } from '@/constants/theme';
import { useAppTheme } from '@/providers/theme-provider';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable as NativePressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

type Props = Omit<PressableProps, 'style' | 'children'> & { children?: ReactNode; style?: StyleProp<ViewStyle>; activeOpacity?: number };
const AnimatedPressable = Animated.createAnimatedComponent(NativePressable);

// Retarget the presentation value so repeated taps never queue animations.
export function Pressable({ style, children, activeOpacity = 0.7, onPressIn, onPressOut, disabled, accessibilityRole = 'button', accessibilityState, ...props }: Props) {
  const { reduceMotion } = useAppTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const [pressed, setPressed] = useState(false);
  useEffect(() => { if (reduceMotion || disabled) { scale.stopAnimation(); scale.setValue(1); } }, [reduceMotion, disabled, scale]);
  useEffect(() => () => scale.stopAnimation(), [scale]);
  const animate = (toValue: number) => {
    if (reduceMotion) return;
    Animated.spring(scale, { ...Spring, toValue, useNativeDriver: Platform.OS !== 'web' }).start();
  };
  return <AnimatedPressable {...props} disabled={disabled} accessibilityRole={accessibilityRole}
    accessibilityState={{ ...accessibilityState, disabled: Boolean(disabled) }} hitSlop={props.hitSlop ?? 6}
    onPressIn={event => { setPressed(true); animate(0.975); onPressIn?.(event); }}
    onPressOut={event => { setPressed(false); animate(1); onPressOut?.(event); }}
    style={[{ minHeight: 44, justifyContent: 'center' }, style, { opacity: disabled ? 0.45 : pressed ? activeOpacity : 1, transform: [{ scale }] }]}>{children}</AnimatedPressable>;
}
