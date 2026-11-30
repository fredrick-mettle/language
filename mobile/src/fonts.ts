/**
 * Registered font family names. Loaded once in app/_layout.tsx with useFonts.
 * Keep these names in sync with the keys passed to useFonts.
 */
export const font = {
  body: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  display: "Outfit_600SemiBold",
  displayBold: "Outfit_700Bold",
  serif: "InstrumentSerif_400Regular",
  serifItalic: "InstrumentSerif_400Regular_Italic",
} as const;
