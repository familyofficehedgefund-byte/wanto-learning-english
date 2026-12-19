import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, Text, View, type PressableProps, type TextProps } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { common, palette } from "@/lib/design";

export function AppScreen({ children }: { children: React.ReactNode }) {
  return (
    <ScreenContainer containerClassName="bg-background" safeAreaClassName="bg-background">
      <View style={common.page}>{children}</View>
    </ScreenContainer>
  );
}

export function AppText({ children, style, ...props }: TextProps) {
  return <Text {...props} style={[{ color: palette.text, fontSize: 15, lineHeight: 22 }, style]}>{children}</Text>;
}

export function TutorAvatar({ size = 68 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, padding: 3, backgroundColor: palette.mint, shadowColor: palette.mint, shadowOpacity: 0.24, shadowRadius: 16, elevation: 5 }}>
      <Image source={require("../assets/images/tutor-avatar.png")} style={{ width: "100%", height: "100%", borderRadius: size / 2, backgroundColor: palette.panelRaised }} contentFit="cover" />
    </View>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <Text style={common.eyebrow}>{children}</Text>;
}

export function Pill({ children, color = palette.mint, icon }: { children: React.ReactNode; color?: string; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 999, backgroundColor: `${color}18`, paddingHorizontal: 11, paddingVertical: 7 }}>
      {icon ? <Ionicons name={icon} size={13} color={color} /> : null}
      <Text style={{ color, fontSize: 11, fontWeight: "800" }}>{children}</Text>
    </View>
  );
}

export function ActionButton({ children, icon, secondary, style, ...props }: PressableProps & { children: React.ReactNode; icon?: keyof typeof Ionicons.glyphMap; secondary?: boolean }) {
  return (
    <Pressable
      {...props}
      style={({ pressed }) => [
        common.button,
        { backgroundColor: secondary ? palette.panelRaised : palette.mint, opacity: pressed ? 0.82 : 1 },
        secondary ? { borderWidth: 1, borderColor: palette.border } : undefined,
        style as object,
      ]}
    >
      {icon ? <Ionicons name={icon} size={19} color={secondary ? palette.text : palette.bg} /> : null}
      <Text style={{ color: secondary ? palette.text : palette.bg, fontSize: 15, fontWeight: "800" }}>{children}</Text>
    </Pressable>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 13 }}>
      <Text style={common.title}>{title}</Text>
      {action ? <Text style={{ color: palette.mint, fontSize: 12, fontWeight: "700" }}>{action}</Text> : null}
    </View>
  );
}
