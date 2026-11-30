import { Feather } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  SectionList,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  CATEGORY_META,
  allVocab,
  languages,
  totalPhrases,
  type Language,
  type Vocab,
} from "@/src/data";
import { font } from "@/src/fonts";
import { useProgress } from "@/src/progress-store";
import { speak } from "@/src/speech";
import { alpha, useTheme } from "@/src/theme";
import { Chip, LanguageMark, PageHeader, Txt } from "@/src/ui";

type Section = {
  language: Language;
  data: Vocab[];
};

export default function PhrasebookScreen() {
  const { palette } = useTheme();
  const { progress, toggleFavorite } = useProgress();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>("all");

  const sections = useMemo<Section[]>(() => {
    const needle = query.trim().toLowerCase();
    const pool = active === "all" ? languages : languages.filter((item) => item.code === active);
    return pool
      .map((language) => ({
        language,
        data: allVocab(language).filter(
          (item) =>
            !needle ||
            item.target.toLowerCase().includes(needle) ||
            item.english.toLowerCase().includes(needle) ||
            (item.roman ?? "").toLowerCase().includes(needle)
        ),
      }))
      .filter((section) => section.data.length > 0);
  }, [active, query]);

  const resultCount = sections.reduce((total, section) => total + section.data.length, 0);

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: palette.bg }}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => `${item.id}-${item.target}`}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <PageHeader
              eyebrow="Offline, always"
              title="Phrasebook"
              subtitle={`${totalPhrases.toLocaleString()} words and phrases across ${languages.length} languages. Star the ones you want to keep.`}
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
                placeholder="Search any phrase or meaning"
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

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 7, paddingRight: 12, paddingVertical: 12 }}
              style={{ marginHorizontal: -20, paddingLeft: 20 }}
            >
              <Pressable
                onPress={() => setActive("all")}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 999,
                  backgroundColor: active === "all" ? palette.fg : palette.surface,
                  borderWidth: 1,
                  borderColor: active === "all" ? palette.fg : palette.line,
                }}
              >
                <Txt
                  variant="small"
                  color={active === "all" ? palette.bg : palette.muted}
                  style={{ fontFamily: font.semibold, fontSize: 11 }}
                >
                  All
                </Txt>
              </Pressable>
              {languages.map((language) => {
                const selected = active === language.code;
                return (
                  <Pressable
                    key={language.code}
                    onPress={() => setActive(language.code)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      paddingLeft: 6,
                      paddingRight: 12,
                      paddingVertical: 5,
                      borderRadius: 999,
                      backgroundColor: selected ? palette.fg : palette.surface,
                      borderWidth: 1,
                      borderColor: selected ? palette.fg : palette.line,
                    }}
                  >
                    <LanguageMark language={language} size="xs" />
                    <Txt
                      variant="small"
                      color={selected ? palette.bg : palette.muted}
                      style={{ fontFamily: font.semibold, fontSize: 11 }}
                    >
                      {language.name}
                    </Txt>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <Txt variant="label" color={palette.faint} style={{ fontSize: 9.5 }}>
                {query ? "Results" : "Browse"}
              </Txt>
              <Txt variant="small" color={palette.faint} style={{ fontSize: 10.5 }}>
                {resultCount.toLocaleString()} phrases
              </Txt>
            </View>
          </View>
        }
        renderSectionHeader={({ section }: { section: Section }) => (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 9,
              paddingTop: 17,
              paddingBottom: 7,
              backgroundColor: palette.bg,
            }}
          >
            <LanguageMark language={section.language} size="sm" />
            <Txt variant="heading" style={{ fontSize: 16 }}>
              {section.language.name}
            </Txt>
            <Txt variant="small" color={palette.faint} style={{ fontSize: 10.5 }}>
              {section.data.length}
            </Txt>
          </View>
        )}
        renderItem={({ item, section }) => {
          const key = `${section.language.code}:${item.id}`;
          const saved = progress.favorites.includes(key);
          return (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                paddingVertical: 11,
                borderBottomWidth: 1,
                borderBottomColor: palette.line,
              }}
            >
              <Pressable
                onPress={() => speak(item.target, section.language.ttsLocale)}
                hitSlop={8}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 11,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: alpha(section.language.accent.to, 0.1),
                }}
              >
                <Feather name="volume-2" size={14} color={section.language.accent.to} />
              </Pressable>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Txt
                  variant="medium"
                  numberOfLines={2}
                  style={{
                    fontFamily: font.semibold,
                    fontSize: 14.5,
                    writingDirection:
                      section.language.script.direction === "rtl" ? "rtl" : "ltr",
                  }}
                >
                  {item.target}
                </Txt>
                {item.roman ? (
                  <Txt variant="small" color={palette.faint} numberOfLines={1} style={{ fontSize: 10.5 }}>
                    {item.roman}
                  </Txt>
                ) : null}
                <Txt variant="small" color={palette.muted} numberOfLines={1} style={{ fontSize: 11.5, marginTop: 1 }}>
                  {item.english}
                </Txt>
              </View>
              <View style={{ alignItems: "flex-end", gap: 6 }}>
                <Pressable onPress={() => toggleFavorite(key)} hitSlop={9}>
                  <Feather
                    name="star"
                    size={16}
                    color={saved ? palette.warn : palette.faint}
                    style={{ opacity: saved ? 1 : 0.6 }}
                  />
                </Pressable>
                <Txt variant="small" color={palette.faint} style={{ fontSize: 8.5 }}>
                  {CATEGORY_META[item.category]?.icon}
                </Txt>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={{ alignItems: "center", paddingVertical: 48, gap: 8 }}>
            <Feather name="search" size={22} color={palette.faint} />
            <Txt variant="medium" color={palette.muted}>
              No phrases match “{query}”
            </Txt>
            <Pressable onPress={() => { setQuery(""); setActive("all"); }}>
              <Txt variant="small" color={palette.brand} style={{ fontFamily: font.semibold }}>
                Clear search
              </Txt>
            </Pressable>
          </View>
        }
        ListFooterComponent={
          <View style={{ alignItems: "center", paddingTop: 22 }}>
            <Chip icon="star" label={`${progress.favorites.length} saved phrases`} />
            <Txt variant="small" color={palette.faint} style={{ marginTop: 8, fontSize: 10.5, textAlign: "center" }}>
              Starred phrases appear in Practice → Saved phrases.
            </Txt>
          </View>
        }
      />
    </SafeAreaView>
  );
}
