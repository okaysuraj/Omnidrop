import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useState, type ReactNode, type ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet, Text as NativeText, TextInput as NativeTextInput, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Radius, Shadows, Typography, systemFont } from '@/constants/theme';
import { useAppTheme } from '@/providers/theme-provider';
import { BrutalIcon as Icon, type IconName } from '../brutal-ui/icon';
import { Pressable } from './pressable';

export { Pressable } from './pressable';
export { Icon, type IconName };

export function Text({ style, ...props }: ComponentProps<typeof NativeText>) {
  const { colors } = useAppTheme();
  return <NativeText {...props} style={[Typography.body, { color: colors.text, fontFamily: systemFont }, style]} />;
}

export function TextInput({ style, ...props }: ComponentProps<typeof NativeTextInput>) {
  const { colors } = useAppTheme();
  return <NativeTextInput placeholderTextColor={colors.tertiaryText} selectionColor={colors.accent} {...props} style={[Typography.body, { color: colors.text, fontFamily: systemFont }, style]} />;
}

type Variant = 'primary' | 'secondary' | 'destructive' | 'yellow' | 'black' | 'white' | 'green' | 'red' | 'subtle';
type ButtonProps = { title: string; onPress: () => void; variant?: Variant; size?: 'sm' | 'md' | 'lg'; icon?: IconName; iconPosition?: 'left' | 'right'; loading?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>; textStyle?: StyleProp<TextStyle>; fullWidth?: boolean };
export function Button({ title, onPress, variant = 'primary', size = 'md', icon, iconPosition = 'left', loading, disabled, style, textStyle, fullWidth }: ButtonProps) {
  const { colors } = useAppTheme();
  const primary = ['primary', 'yellow', 'black', 'green'].includes(variant);
  const destructive = ['red', 'destructive'].includes(variant);
  const backgroundColor = primary ? colors.accent : destructive ? colors.dangerSoft : colors.subtle;
  const color = primary ? colors.onAccent : destructive ? colors.danger : colors.accent;
  return <Pressable onPress={onPress} disabled={disabled || loading} accessibilityLabel={title} accessibilityState={{ busy: Boolean(loading) }}
    style={[{ backgroundColor, minHeight: size === 'lg' ? 54 : 44, borderRadius: size === 'lg' ? 18 : 14, paddingHorizontal: size === 'sm' ? 14 : 20, paddingVertical: 12, alignItems: 'center', flexDirection: 'row', gap: 8, width: fullWidth ? '100%' : undefined }, style]}>
    {loading ? <ActivityIndicator color={color} /> : <>{icon && iconPosition === 'left' && <Icon name={icon} size={20} color={color} />}<Text style={[{ fontSize: size === 'sm' ? 14 : 16, lineHeight: 21, fontWeight: '600', color, textAlign: 'center', flexShrink: 1 }, textStyle]}>{title}</Text>{icon && iconPosition === 'right' && <Icon name={icon} size={20} color={color} />}</>}
  </Pressable>;
}

type CardProps = { children: ReactNode; style?: StyleProp<ViewStyle>; bg?: string; shadow?: keyof typeof Shadows; borderWidth?: number; className?: string; onPress?: () => void; activeOpacity?: number };
export function Card({ children, style, bg, shadow = 'none', borderWidth = StyleSheet.hairlineWidth, onPress, activeOpacity }: CardProps) {
  const { colors, isDark } = useAppTheme();
  const cardStyle: StyleProp<ViewStyle> = [{ backgroundColor: bg ?? colors.surface, borderRadius: Radius.large, borderWidth, borderColor: colors.separator }, !isDark && Shadows[shadow], style];
  return onPress ? <Pressable style={cardStyle} onPress={onPress} activeOpacity={activeOpacity}>{children}</Pressable> : <View style={cardStyle}>{children}</View>;
}

type BadgeProps = { label: string; variant?: 'yellow' | 'green' | 'red' | 'black' | 'white' | 'blue'; size?: 'xs' | 'sm' | 'md'; style?: StyleProp<ViewStyle> };
export function Badge({ label, variant = 'yellow', size = 'xs', style }: BadgeProps) {
  const { colors } = useAppTheme();
  const color = variant === 'red' ? colors.danger : variant === 'blue' ? colors.tint : variant === 'black' ? colors.text : colors.accent;
  const backgroundColor = variant === 'red' ? colors.dangerSoft : variant === 'blue' ? colors.tintSoft : variant === 'black' || variant === 'white' ? colors.subtle : colors.accentSoft;
  const readableLabel = label.replace(/^\/\/\s*/, '').replace(/_/g, ' ').toLocaleLowerCase();
  return <View style={[{ alignSelf: 'flex-start', backgroundColor, borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: size === 'md' ? 7 : 5 }, style]}><Text style={{ color, fontSize: size === 'md' ? 13 : 12, lineHeight: 17, fontWeight: '600' }}>{readableLabel.charAt(0).toUpperCase() + readableLabel.slice(1)}</Text></View>;
}

type InputProps = Omit<ComponentProps<typeof TextInput>, 'style'> & { label?: string; error?: string; hint?: string; leftIcon?: IconName; rightIcon?: IconName; onRightIconPress?: () => void; style?: StyleProp<TextStyle>; containerStyle?: StyleProp<ViewStyle> };
export function Input({ label, error, hint, leftIcon, rightIcon, onRightIconPress, style, containerStyle, multiline, numberOfLines, onFocus, onBlur, ...props }: InputProps) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);
  return <View style={[{ marginBottom: 18 }, containerStyle]}>
    {label && <Text style={[Typography.subhead, { fontWeight: '500', color: colors.text, marginBottom: 8 }]}>{label}</Text>}
    <View style={{ flexDirection: 'row', alignItems: multiline ? 'flex-start' : 'center', gap: 10, backgroundColor: colors.subtle, borderRadius: 16, borderWidth: 1, borderColor: error ? colors.danger : focused ? colors.accent : 'transparent', paddingHorizontal: 14, minHeight: multiline ? Math.max(96, (numberOfLines ?? 4) * 23) : 54 }}>
      {leftIcon && <Icon name={leftIcon} size={21} color={focused ? colors.accent : colors.secondaryText} style={{ marginTop: multiline ? 16 : 0 }} />}
      <TextInput {...props} multiline={multiline} numberOfLines={numberOfLines} accessibilityLabel={props.accessibilityLabel ?? label ?? props.placeholder} placeholderTextColor={colors.tertiaryText} selectionColor={colors.accent}
        onFocus={event => { setFocused(true); onFocus?.(event); }} onBlur={event => { setFocused(false); onBlur?.(event); }}
        style={[Typography.body, { color: colors.text, flex: 1, paddingVertical: 15, textAlignVertical: multiline ? 'top' : 'center' }, style]} />
      {rightIcon && <Pressable onPress={onRightIconPress} disabled={!onRightIconPress} accessibilityLabel={props.secureTextEntry ? 'Show password' : rightIcon === 'visibility-off' ? 'Hide password' : 'Clear input'} style={{ minWidth: 44, alignItems: 'center', marginRight: -10 }}><Icon name={rightIcon} size={21} color={colors.secondaryText} /></Pressable>}
    </View>
    {(error || hint) && <Text accessibilityLiveRegion={error ? 'polite' : 'none'} style={[Typography.footnote, { color: error ? colors.danger : colors.secondaryText, marginTop: 7 }]}>{error || hint}</Text>}
  </View>;
}

export function Header({ title, subtitle, showBack = true, onBack, rightAction }: { title: string; subtitle?: string; showBack?: boolean; onBack?: () => void; rightAction?: ReactNode }) {
  const router = useRouter();
  const { colors, reduceTransparency } = useAppTheme();
  return <View style={{ backgroundColor: reduceTransparency ? colors.surface : colors.chrome, paddingHorizontal: 20, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12, zIndex: 10 }}>
    {showBack && <Pressable accessibilityLabel="Go back" onPress={onBack ?? (() => router.canGoBack() ? router.back() : router.replace('/(customer)/home'))} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', backgroundColor: colors.subtle }}><Ionicons name="chevron-back" size={23} color={colors.accent} /></Pressable>}
    <View style={{ flex: 1 }}><Text accessibilityRole="header" style={[Typography.title2, { color: colors.text }]}>{title}</Text>{subtitle && <Text style={[Typography.footnote, { color: colors.secondaryText, marginTop: 2 }]}>{subtitle}</Text>}</View>{rightAction}
  </View>;
}

export function BottomNav({ currentTab, cartCount = 0 }: { currentTab: 'home' | 'catalog' | 'orders' | 'profile'; cartCount?: number }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, reduceTransparency } = useAppTheme();
  const tabs: { id: typeof currentTab; label: string; icon: ComponentProps<typeof Ionicons>['name']; activeIcon: ComponentProps<typeof Ionicons>['name']; route: Href }[] = [
    { id: 'home', label: 'Discover', icon: 'compass-outline', activeIcon: 'compass', route: '/(customer)/home' },
    { id: 'catalog', label: 'Browse', icon: 'grid-outline', activeIcon: 'grid', route: '/(customer)/products' },
    { id: 'orders', label: 'Orders', icon: 'receipt-outline', activeIcon: 'receipt', route: '/(customer)/orders' },
    { id: 'profile', label: 'Account', icon: 'person-circle-outline', activeIcon: 'person-circle', route: '/(customer)/profile' },
  ];
  return <View style={{ paddingTop: 9, paddingBottom: Math.max(insets.bottom, 10), paddingHorizontal: 16, backgroundColor: reduceTransparency ? colors.surface : colors.chrome, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator, flexDirection: 'row' }}>
    {tabs.map(tab => { const selected = currentTab === tab.id; return <Pressable key={tab.id} accessibilityRole="tab" accessibilityState={{ selected }} accessibilityLabel={tab.label} onPress={() => { if (!selected) router.replace(tab.route); }} style={{ flex: 1, alignItems: 'center', paddingVertical: 3, gap: 3 }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 3, borderRadius: 16, backgroundColor: selected ? colors.accentSoft : 'transparent' }}><Ionicons name={selected ? tab.activeIcon : tab.icon} size={23} color={selected ? colors.accent : colors.secondaryText} />{tab.id === 'catalog' && cartCount > 0 && <View style={{ position: 'absolute', right: 6, top: 0, backgroundColor: colors.accent, borderRadius: 10, minWidth: 17, paddingHorizontal: 4, alignItems: 'center' }}><Text style={{ fontSize: 10, lineHeight: 16, fontWeight: '600', color: colors.onAccent }}>{cartCount > 99 ? '99+' : cartCount}</Text></View>}</View>
      <Text style={{ fontSize: 11, lineHeight: 16, fontWeight: selected ? '600' : '500', color: selected ? colors.accent : colors.secondaryText }}>{tab.label}</Text>
    </Pressable>; })}
  </View>;
}

export function StatusStrip({ text, left, right }: { text?: string; left?: string; right?: string }) {
  const { colors } = useAppTheme();
  return <View style={{ paddingVertical: 9, paddingHorizontal: 20, backgroundColor: colors.accentSoft, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 4 }}><Text style={[Typography.caption, { color: colors.accent }]}>{left ?? text}</Text>{right && <Text style={[Typography.caption, { color: colors.accent }]}>{right}</Text>}</View>;
}
