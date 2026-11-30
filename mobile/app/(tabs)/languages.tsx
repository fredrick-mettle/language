import { Feather } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, TextInput, View } from "react-native";

import { LanguageRow } from "@/src/components/course";
import { languages, totalLessons, totalPhrases } from "@/src/data";
import { font } from "@/src/fonts";
import { useProgress } from "@/src/progress-store";
import { useTheme } from "@/src/theme";
import { PageHeader, Screen, Txt } from "@/src/ui";

const FILTERS = ["All", "Easy", "Moderate", "Challenging"] as const;
type Filter = (typeof FILTERS)[number];

export default function LanguagesScreen() {
  const { palette } = useTheme();
  const { progress } = useProgress();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return languages.filter((language) => {
      const matchesFilter = filter === "All" || language.difficulty === filter;
      const matchesQuery =
        !needle ||
        language.name.toLowerCase().includes(needle) ||
        language.nativeName.toLowerCase().includes(needle) ||
        language.region.toLowerCase().includes(needle) ||
        language.family.toLowerCase().includes(needle);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  return (
    <Screen>
      <PageHeader
        eyebrow="The library"
        title="Languages"
        subtitle={`${languages.length} courses · ${totalLessons} lessons · ${totalPhrases.toLocaleString()} phrases. All free, all offline.`}
      />

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 9,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.line,
          borderRadius: 16,
          paddingHorizontal: 14,
          height: 48,
        }}
      >
        <Feather name="search" size={16} color={palette.faint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search a language or region"
          placeholderTextColor={palette.faint}
          style={{
            flex: 1,
            color: palette.fg,
            fontFamily: font.body,
            fontSize: 14.5,
            paddingVertical: 0,
          }}
          autoCorrect={false}
          returnKeyType="search"
        />
        {query ? (
          <Pressable onPress={() => setQuery("")} hitSlop={10}>
            <Feather name="x" size={16} color={palette.faint} />
          </Pressable>
        ) : null}
      </View>

      <View style={{ flexDirection: "row", gap: 7, marginTop: 11 }}>
        {FILTERS.map((item) => {
          const active = item === filter;
          return (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={{
                paddingHorizontal: 11,
                paddingVertical: 7,
                borderRadius: 999,
                backgroundColor: active ? palette.fg : palette.surface,
                borderWidth: 1,
                borderColor: active ? palette.fg : palette.line,
              }}
            >
              <Txt
                variant="small"
                color={active ? palette.bg : palette.muted}
                style={{ fontFamily: font.semibold, fontSize: 11 }}
              >
                {item}
              </Txt>
            </Pressable>
          );
        })}
      </View>

      <View style={{ gap: 9, marginTop: 18 }}>
        {results.map((language) => (
          <LanguageRow key={language.code} language={language} progress={progress} />
        ))}
        {results.length === 0 ? (
          <View style={{ alignItems: "center", paddingVertical: 48, gap: 8 }}>
            <Feather name="search" size={22} color={palette.faint} />
            <Txt variant="medium" color={palette.muted}>
              No language matches “{query}”
            </Txt>
            <Pressable onPress={() => { setQuery(""); setFilter("All"); }}>
              <Txt variant="small" color={palette.brand} style={{ fontFamily: font.semibold }}>
                Clear search
              </Txt>
            </Pressable>
          </View>
        ) : null}
      </View>

      <Txt
        variant="small"
        color={palette.faint}
        style={{ textAlign: "center", marginTop: 24, fontSize: 11 }}
      >
        Every course goes from A1 to C2. Audio uses your device's voices.
      </Txt>
    </Screen>
  );
}
