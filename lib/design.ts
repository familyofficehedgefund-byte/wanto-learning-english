import { StyleSheet } from "react-native";

export const palette = {
  bg: "#090B12",
  panel: "#121722",
  panelRaised: "#1A2230",
  panelSoft: "#0F141E",
  border: "#273143",
  text: "#F4F6FB",
  muted: "#98A3B5",
  subtle: "#687487",
  mint: "#63E4D0",
  mintDark: "#143832",
  violet: "#A79BFF",
  rose: "#FF8C9B",
  gold: "#F4CB7A",
};

export const common = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.bg },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 32 },
  heading: { color: palette.text, fontSize: 27, lineHeight: 33, fontWeight: "800", letterSpacing: -0.5 },
  title: { color: palette.text, fontSize: 19, lineHeight: 25, fontWeight: "700" },
  body: { color: palette.text, fontSize: 15, lineHeight: 22 },
  muted: { color: palette.muted, fontSize: 13, lineHeight: 19 },
  eyebrow: { color: palette.mint, fontSize: 11, fontWeight: "800", letterSpacing: 1.5, textTransform: "uppercase" },
  card: { backgroundColor: palette.panel, borderColor: palette.border, borderWidth: 1, borderRadius: 22, padding: 18 },
  button: { minHeight: 52, borderRadius: 17, paddingHorizontal: 18, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 9 },
});
