import { Link } from "expo-router";
import { View } from "react-native";

import { useTheme } from "@/src/theme";
import { Screen, Txt } from "@/src/ui";

export default function NotFoundScreen() {
  const { palette } = useTheme();
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 120 }}>
        <Txt variant="display">Lost in translation</Txt>
        <Txt variant="small" color={palette.muted} style={{ marginTop: 8, textAlign: "center" }}>
          This screen does not exist. The library is still where you left it.
        </Txt>
        <Link href="/" style={{ marginTop: 20 }}>
          <Txt variant="medium" color={palette.brand} style={{ fontFamily: "Inter_600SemiBold" }}>
            Go home
          </Txt>
        </Link>
      </View>
    </Screen>
  );
}
