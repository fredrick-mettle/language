import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import type { ComponentProps, ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  View,
  type ScrollViewProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import type { Language } from "./data";
import { font } from "./fonts";
import { alpha, useTheme, type Palette } from "./theme";

export type IconName = ComponentProps<typeof Feather>["name"];

type TextVariant =
  | "display"
  | "title"
  | "heading"
  | "body"
  | "medium"
  | "small"
  | "label"
  | "serif"
  | "serifItalic"
  | "mono";

const VARIANTS: Record<TextVariant, TextStyle> = {
  display: { fontFamily: font.displayBold, fontSize: 34, lineHeight: 40, letterSpacing: -1 },
  title: { fontFamily: font.display, fontSize: 26, lineHeight: 32, letterSpacing: -0.7 },
  heading: { fontFamily: font.display, fontSize: 19, lineHeight: 25, letterSpacing: -0.3 },
  body: { fontFamily: font.body, fontSize: 15, lineHeight: 23 },
  medium: { fontFamily: font.medium, fontSize: 14, lineHeight: 21 },
  small: { fontFamily: font.body, fontSize: 12.5, lineHeight: 19 },
  label: {
    fontFamily: font.semibold,
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 1.3,
    textTransform: "uppercase",
  },
  serif: { fontFamily: font.serif, fontSize: 22, lineHeight: 28 },
  serifItalic: { fontFamily: font.serifItalic, fontSize: 21, lineHeight: 28 },
  mono: { fontFamily: font.medium, fontSize: 12, lineHeight: 18, letterSpacing: 0.2 },
};

export function Txt({
  variant = "body",
  color,
  style,
  children,
  ...rest
}: TextProps & { variant?: TextVariant; color?: string }) {
  const { palette } = useTheme();
  return (
    <Text
      {...rest}
      style={[VARIANTS[variant], { color: color ?? palette.fg }, style]}
    >
      {children}
    </Text>
  );
}

export function Screen({
  children,
  scroll = true,
  padded = true,
  style,
  contentContainerStyle,
  edges = ["top"],
  ...rest
}: ScrollViewProps & {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  edges?: Edge[];
}) {
  const { palette } = useTheme();
  return (
    <SafeAreaView
      edges={edges}
      style={[{ flex: 1, backgroundColor: palette.bg }, style]}
    >
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          {...rest}
          contentContainerStyle={[
            padded && { paddingHorizontal: 20, paddingBottom: 120 },
            contentContainerStyle,
          ]}
        >
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </SafeAreaView>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  right,
  style,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { palette } = useTheme();
  return (
    <View style={[{ paddingTop: 10, paddingBottom: 18 }, style]}>
      <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          {eyebrow ? (
            <Txt variant="label" color={palette.faint} style={{ marginBottom: 7 }}>
              {eyebrow}
            </Txt>
          ) : null}
          <Txt variant="display">{title}</Txt>
          {subtitle ? (
            <Txt variant="small" color={palette.muted} style={{ marginTop: 6, maxWidth: 330 }}>
              {subtitle}
            </Txt>
          ) : null}
        </View>
        {right ? <View style={{ marginLeft: 12 }}>{right}</View> : null}
      </View>
    </View>
  );
}

export function SectionTitle({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  const { palette } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 24,
        marginBottom: 12,
      }}
    >
      <Txt variant="heading">{title}</Txt>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Txt variant="small" color={palette.brand} style={{ fontFamily: font.semibold }}>
            {action}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Card({
  children,
  style,
  tone = "surface",
  padded = true,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: "surface" | "raised" | "brand";
  padded?: boolean;
}) {
  const { palette } = useTheme();
  const background =
    tone === "brand" ? palette.brand : tone === "raised" ? palette.surface2 : palette.surface;
  return (
    <View
      style={[
        {
          backgroundColor: background,
          borderRadius: 26,
          borderWidth: 1,
          borderColor: tone === "brand" ? palette.brand : palette.line,
          padding: padded ? 18 : 0,
          overflow: "hidden",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const BUTTON_HEIGHT = { sm: 38, md: 48, lg: 54 };

export function Button({
  title,
  onPress,
  variant = "primary",
  icon,
  size = "md",
  disabled = false,
  style,
  fullWidth = false,
  haptic = true,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost" | "dark" | "danger";
  icon?: IconName;
  size?: keyof typeof BUTTON_HEIGHT;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  fullWidth?: boolean;
  haptic?: boolean;
}) {
  const { palette } = useTheme();
  const colors: Record<typeof variant, { bg: string; fg: string; border: string }> = {
    primary: { bg: palette.brand, fg: palette.brandInk, border: palette.brand },
    secondary: { bg: palette.surface2, fg: palette.fg, border: palette.line },
    ghost: { bg: "transparent", fg: palette.muted, border: palette.line },
    dark: { bg: palette.fg, fg: palette.bg, border: palette.fg },
    danger: { bg: alpha(palette.bad, 0.12), fg: palette.bad, border: alpha(palette.bad, 0.3) },
  };
  const tone = colors[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        if (haptic) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
        }
        onPress();
      }}
      style={({ pressed }) => [
        {
          height: BUTTON_HEIGHT[size],
          paddingHorizontal: size === "sm" ? 14 : 20,
          borderRadius: 999,
          backgroundColor: tone.bg,
          borderWidth: 1,
          borderColor: tone.border,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: disabled ? 0.45 : pressed ? 0.84 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
          alignSelf: fullWidth ? "stretch" : "flex-start",
        },
        style,
      ]}
    >
      {icon ? <Feather name={icon} size={16} color={tone.fg} /> : null}
      <Txt
        variant="medium"
        color={tone.fg}
        style={{ fontFamily: font.semibold, fontSize: size === "sm" ? 13 : 14.5 }}
      >
        {title}
      </Txt>
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  label,
  size = 40,
  active = false,
  style,
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  size?: number;
  active?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { palette } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => {
        Haptics.selectionAsync().catch(() => undefined);
        onPress();
      }}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: 999,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: active ? alpha(palette.brand, 0.14) : palette.surface,
          borderWidth: 1,
          borderColor: active ? alpha(palette.brand, 0.4) : palette.line,
          opacity: pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Feather name={icon} size={17} color={active ? palette.brand : palette.muted} />
    </Pressable>
  );
}

export function Chip({
  label,
  icon,
  color,
  style,
}: {
  label: string;
  icon?: IconName;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { palette } = useTheme();
  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 5,
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 999,
          backgroundColor: palette.surface2,
          borderWidth: 1,
          borderColor: palette.line,
          alignSelf: "flex-start",
        },
        style,
      ]}
    >
      {icon ? <Feather name={icon} size={11} color={color ?? palette.muted} /> : null}
      <Txt variant="small" color={color ?? palette.muted} style={{ fontSize: 11, lineHeight: 15 }}>
        {label}
      </Txt>
    </View>
  );
}

export function ProgressBar({
  value,
  color,
  height = 7,
  track,
  style,
}: {
  value: number;
  color?: string;
  height?: number;
  track?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { palette } = useTheme();
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View
      style={[
        {
          height,
          borderRadius: 999,
          backgroundColor: track ?? palette.surface3,
          overflow: "hidden",
        },
        style,
      ]}
    >
      <View
        style={{
          width: `${clamped}%`,
          height: "100%",
          borderRadius: 999,
          backgroundColor: color ?? palette.brand,
        }}
      />
    </View>
  );
}

const MARK_SIZES = { xs: 24, sm: 34, md: 46, lg: 62, xl: 84 } as const;

export function LanguageMark({
  language,
  size = "md",
  style,
}: {
  language: Language;
  size?: keyof typeof MARK_SIZES;
  style?: StyleProp<ViewStyle>;
}) {
  const dimension = MARK_SIZES[size];
  const radius = dimension * 0.3;
  return (
    <View
      style={[
        {
          width: dimension,
          height: dimension,
          borderRadius: radius,
          overflow: "hidden",
          shadowColor: "#000",
          shadowOpacity: 0.22,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 4,
        },
        style,
      ]}
    >
      <LinearGradient
        colors={[language.accent.from, language.accent.to]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      >
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: -dimension * 0.1,
            top: -dimension * 0.15,
            width: dimension * 0.75,
            height: dimension * 0.75,
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.24)",
          }}
        />
        <Text
          style={{
            fontFamily: font.displayBold,
            fontSize: dimension * (size === "xl" ? 0.38 : size === "xs" ? 0.46 : 0.4),
            color: "#12140a",
            includeFontPadding: false,
          }}
        >
          {language.monogram}
        </Text>
      </LinearGradient>
    </View>
  );
}

export function StatTile({
  icon,
  value,
  label,
  color,
}: {
  icon: IconName;
  value: string | number;
  label: string;
  color?: string;
}) {
  const { palette } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderRadius: 20,
        backgroundColor: palette.surface,
        borderWidth: 1,
        borderColor: palette.line,
        gap: 7,
      }}
    >
      <Feather name={icon} size={15} color={color ?? palette.brand} />
      <Txt variant="heading" style={{ fontSize: 21, lineHeight: 25 }}>
        {value}
      </Txt>
      <Txt variant="label" color={palette.faint} style={{ fontSize: 9, letterSpacing: 0.9 }}>
        {label}
      </Txt>
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: IconName;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  const { palette } = useTheme();
  return (
    <View
      style={{
        alignItems: "center",
        paddingVertical: 36,
        paddingHorizontal: 24,
        borderRadius: 26,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: palette.lineStrong,
        gap: 10,
      }}
    >
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 999,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: alpha(palette.brand, 0.1),
          marginBottom: 2,
        }}
      >
        <Feather name={icon} size={21} color={palette.brand} />
      </View>
      <Txt variant="heading" style={{ textAlign: "center" }}>
        {title}
      </Txt>
      <Txt variant="small" color={palette.muted} style={{ textAlign: "center", maxWidth: 280 }}>
        {body}
      </Txt>
      {action ? <View style={{ marginTop: 8 }}>{action}</View> : null}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const { palette } = useTheme();
  return <View style={[{ height: 1, backgroundColor: palette.line }, style]} />;
}

/** Small colored dot used next to section labels. */
export function Dot({ color }: { color: string }) {
  return (
    <View
      style={{ width: 6, height: 6, borderRadius: 999, backgroundColor: color }}
    />
  );
}

export function paletteAccent(palette: Palette, key: "listen" | "type" | "build") {
  return palette[key];
}
