import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import { ScrollView, View } from "react-native";

import { LessonRow } from "@/src/components/course";
import {
  LEVELS,
  LEVEL_ORDER,
  getLanguage,
  languageStats,
  lessonLevel,
  levelRange,
} from "@/src/data";
import { useProgress } from "@/src/progress-store";
import { speak } from "@/src/speech";
import { alpha, useTheme } from "@/src/theme";
import {
  Button,
  Card,
  Chip,
  IconButton,
  LanguageMark,
  ProgressBar,
  Screen,
  SectionTitle,
  Txt,
} from "@/src/ui";

export default function CourseScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  const { palette } = useTheme();
  const { progress } = useProgress();
  const language = getLanguage(code ?? "");

  const units = useMemo(() => {
    if (!language) return [];
    return LEVEL_ORDER.map((level) => ({
      level,
      meta: LEVELS[level],
      lessons: language.lessons.filter((lesson) => lessonLevel(lesson) === level),
    })).filter((unit) => unit.lessons.length > 0);
  }, [language]);

  if (!language) {
    return (
      <Screen>
        <View style={{ paddingTop: 80, alignItems: "center", gap: 12 }}>
          <Txt variant="title">Course not found</Txt>
          <Button title="Back to languages" onPress={() => router.replace("/languages")} />
        </View>
      </Screen>
    );
  }

  const stats = languageStats(progress, language.code);
  const entry = progress.languages[language.code];
  const nextLesson =
    language.lessons.find((lesson) => !entry?.lessons?.[lesson.id]) ?? language.lessons[0];

  return (
    <Screen>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 8,
        }}
      >
        <IconButton icon="arrow-left" label="Go back" onPress={() => router.back()} />
        <Chip label={`${language.lessons.length} lessons · ${levelRange(language.lessons)}`} />
      </View>

      <Card padded={false} style={{ marginTop: 16, padding: 18 }}>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            right: -70,
            top: -90,
            width: 260,
            height: 260,
            borderRadius: 999,
            backgroundColor: alpha(language.accent.to, 0.2),
          }}
        />
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: -70,
            bottom: -110,
            width: 220,
            height: 220,
            borderRadius: 999,
            backgroundColor: alpha(language.accent.from, 0.12),
          }}
        />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <LanguageMark language={language} size="xl" />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt variant="label" color={palette.faint} style={{ fontSize: 9.5 }}>
              {language.family}
            </Txt>
            <Txt variant="display" style={{ marginTop: 3, fontSize: 31, lineHeight: 35 }}>
              {language.name}
            </Txt>
            {language.nativeName !== language.name ? (
              <Txt variant="serifItalic" color={palette.muted} style={{ marginTop: 2 }}>
                {language.nativeName}
              </Txt>
            ) : null}
          </View>
          <IconButton
            icon="volume-2"
            label={`Hear ${language.name}`}
            onPress={() => speak(language.tagline, language.ttsLocale)}
          />
        </View>

        <Txt variant="body" color={palette.muted} style={{ marginTop: 16, lineHeight: 22 }}>
          {language.description}
        </Txt>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 6, paddingTop: 13, paddingRight: 8 }}
          style={{ marginHorizontal: -4 }}
        >
          <Chip icon="users" label={language.speakers} />
          <Chip icon="globe" label={language.region} />
          <Chip icon="star" label={language.difficulty} />
          <Chip icon="headphones" label="Audio on every word" />
        </ScrollView>

        <Button
          title={stats.lessonsDone > 0 ? "Continue learning" : "Start lesson 1"}
          icon="play"
          onPress={() => router.push(`/lesson/${language.code}/${nextLesson.id}`)}
          style={{ marginTop: 17 }}
          fullWidth
        />
      </Card>

      <Card style={{ marginTop: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
          <View>
            <Txt variant="label" color={palette.faint} style={{ fontSize: 9.5 }}>
              Your progress
            </Txt>
            <Txt variant="heading" style={{ marginTop: 4 }}>
              {stats.lessonsDone}{" "}
              <Txt variant="small" color={palette.muted}>
                of {stats.lessonsTotal} lessons
              </Txt>
            </Txt>
          </View>
          <Txt variant="display" style={{ fontSize: 28, color: palette.brand }}>
            {stats.lessonPercent}%
          </Txt>
        </View>
        <ProgressBar
          value={stats.lessonPercent}
          color={language.accent.to}
          height={7}
          style={{ marginTop: 11 }}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 16, paddingTop: 13 }}
        >
          <Txt variant="small" color={palette.muted}>
            <Txt variant="medium" color={palette.fg}>{stats.seen}</Txt> words met
          </Txt>
          <Txt variant="small" color={palette.muted}>
            <Txt variant="medium" color={palette.fg}>{stats.mastered}</Txt> mastered
          </Txt>
          <Txt variant="small" color={palette.muted}>
            <Txt variant="medium" color={palette.fg}>{stats.due}</Txt> cards due
          </Txt>
          <Txt variant="small" color={palette.muted}>
            <Txt variant="medium" color={palette.fg}>{stats.xp}</Txt> course XP
          </Txt>
        </ScrollView>
      </Card>

      <SectionTitle title="Course path" />
      <View style={{ gap: 9 }}>
        {units.map((unit) => (
          <Card key={unit.level} padded={false}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 9,
                paddingHorizontal: 15,
                paddingTop: 14,
                paddingBottom: 8,
              }}
            >
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: palette.surface2,
                }}
              >
                <Txt style={{ fontFamily: "Inter_600SemiBold", fontSize: 11 }}>{unit.level}</Txt>
              </View>
              <View style={{ flex: 1 }}>
                <Txt variant="medium" style={{ fontFamily: "Inter_600SemiBold" }}>
                  {unit.meta.title}
                </Txt>
                <Txt variant="small" color={palette.faint} style={{ fontSize: 10.5 }}>
                  {unit.meta.subtitle}
                </Txt>
              </View>
              <Txt variant="small" color={palette.faint} style={{ fontSize: 10 }}>
                {unit.lessons.length}
              </Txt>
            </View>
            <View style={{ paddingHorizontal: 4, paddingBottom: 5 }}>
              {unit.lessons.map((lesson, index) => {
                const record = entry?.lessons?.[lesson.id];
                return (
                  <LessonRow
                    key={lesson.id}
                    index={index + 1}
                    lesson={lesson}
                    done={Boolean(record)}
                    bestScore={record?.bestScore}
                    onPress={() => router.push(`/lesson/${language.code}/${lesson.id}`)}
                  />
                );
              })}
            </View>
          </Card>
        ))}
      </View>

      <SectionTitle title="Sounds & script" />
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Feather name="type" size={15} color={palette.brand} />
          <Txt variant="medium" style={{ fontFamily: "Inter_600SemiBold" }}>
            {language.script.name}
          </Txt>
          <Chip label={language.script.direction.toUpperCase()} style={{ marginLeft: "auto" }} />
        </View>
        <Txt variant="small" color={palette.muted} style={{ marginTop: 7, lineHeight: 20 }}>
          {language.script.intro}
        </Txt>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 13 }}>
          {language.script.chars.slice(0, 12).map((char) => (
            <View
              key={`${char.char}-${char.name}`}
              style={{
                width: 62,
                paddingVertical: 9,
                borderRadius: 14,
                backgroundColor: palette.surface2,
                borderWidth: 1,
                borderColor: palette.line,
                alignItems: "center",
              }}
            >
              <Txt variant="serif" style={{ fontSize: 21, lineHeight: 25 }}>
                {char.char}
              </Txt>
              <Txt variant="small" color={palette.faint} style={{ fontSize: 9.5, marginTop: 2 }}>
                {char.sound}
              </Txt>
            </View>
          ))}
        </View>
      </Card>

      <SectionTitle title="Good to know" />
      <Card>
        {language.facts.slice(0, 3).map((fact, index) => (
          <View
            key={fact}
            style={{
              flexDirection: "row",
              gap: 9,
              paddingVertical: 7,
              borderTopWidth: index === 0 ? 0 : 1,
              borderTopColor: palette.line,
            }}
          >
            <Feather name="sun" size={13} color={palette.warn} style={{ marginTop: 4 }} />
            <Txt variant="small" color={palette.muted} style={{ flex: 1, lineHeight: 21 }}>
              {fact}
            </Txt>
          </View>
        ))}
      </Card>

      {language.ttsFallback ? (
        <Txt
          variant="small"
          color={palette.warn}
          style={{ marginTop: 14, fontSize: 11, lineHeight: 17, textAlign: "center" }}
        >
          {language.ttsFallback}
        </Txt>
      ) : null}
    </Screen>
  );
}
