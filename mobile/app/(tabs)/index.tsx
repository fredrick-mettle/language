import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { ContinueCard, CourseCard } from "@/src/components/course";
import {
  allVocab,
  dueCardKeys,
  getLanguage,
  greeting,
  languages,
  lessonForVocab,
  levelInfo,
  totalLessons,
  xpToday,
  type Language,
} from "@/src/data";
import { font } from "@/src/fonts";
import { useProgress } from "@/src/progress-store";
import { speak } from "@/src/speech";
import { alpha, useTheme } from "@/src/theme";
import {
  Button,
  Card,
  Chip,
  IconButton,
  LanguageMark,
  PageHeader,
  ProgressBar,
  Screen,
  SectionTitle,
  StatTile,
  Txt,
} from "@/src/ui";

function pickFeatured(progress: ReturnType<typeof useProgress>["progress"]): {
  language: Language;
  lessonIndex: number;
} {
  const last = progress.lastLesson;
  const lastLanguage = last ? getLanguage(last.lang) : undefined;
  if (lastLanguage) {
    const entry = progress.languages[lastLanguage.code];
    const index = lastLanguage.lessons.findIndex(
      (lesson) => !entry?.lessons?.[lesson.id]
    );
    return {
      language: lastLanguage,
      lessonIndex: index >= 0 ? index : Math.max(0, lastLanguage.lessons.length - 1),
    };
  }
  const started = languages.find(
    (language) => Object.keys(progress.languages[language.code]?.lessons ?? {}).length > 0
  );
  const language = started ?? languages[0];
  return { language, lessonIndex: 0 };
}

export default function LearnScreen() {
  const { palette, isDark, toggleTheme } = useTheme();
  const { progress, hydrated } = useProgress();
  const router = useRouter();

  const { language, lessonIndex } = pickFeatured(progress);
  const lesson = language.lessons[lessonIndex] ?? language.lessons[0];
  const level = levelInfo(progress.xp);
  const todayXp = xpToday(progress);
  const due = dueCardKeys(progress).length;
  const goalPercent = progress.goal > 0 ? Math.min(100, (todayXp / progress.goal) * 100) : 0;

  const word = useMemo(() => {
    const day = new Date();
    const seed = day.getFullYear() * 372 + day.getMonth() * 31 + day.getDate();
    const chosen = languages[seed % languages.length];
    const items = allVocab(chosen);
    const vocab = items[Math.floor(seed / languages.length) % items.length];
    return { language: chosen, vocab, lesson: lessonForVocab(chosen, vocab.id) };
  }, []);

  const startedCourses = languages.filter(
    (course) => Object.keys(progress.languages[course.code]?.lessons ?? {}).length > 0
  );
  const courseRail = [...startedCourses, ...languages.filter((course) => !startedCourses.includes(course))].slice(0, 8);

  return (
    <Screen>
      <PageHeader
        eyebrow={progress.name ? `Welcome back, ${progress.name}` : "Lingua · learn a little every day"}
        title={greeting(progress.name || undefined)}
        subtitle="Small daily lessons, real conversations. Your streak is waiting."
        right={
          <IconButton
            icon={isDark ? "sun" : "moon"}
            label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onPress={toggleTheme}
          />
        }
      />

      <ContinueCard language={language} lesson={lesson} progress={progress} />

      <View style={{ flexDirection: "row", gap: 9, marginTop: 12 }}>
        <StatTile
          icon="zap"
          value={hydrated ? progress.xp.toLocaleString() : "—"}
          label={`${level.title} XP`}
          color={palette.brand}
        />
        <StatTile
          icon="activity"
          value={hydrated ? progress.streak.count : "—"}
          label="Day streak"
          color={palette.type}
        />
        <StatTile
          icon="repeat"
          value={hydrated ? due : "—"}
          label="Cards due"
          color={palette.listen}
        />
      </View>

      <Card style={{ marginTop: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View>
            <Txt variant="label" color={palette.faint} style={{ fontSize: 9.5 }}>
              Today's goal
            </Txt>
            <Txt variant="heading" style={{ marginTop: 5 }}>
              {hydrated ? todayXp : 0}{" "}
              <Txt variant="small" color={palette.muted}>
                / {progress.goal} XP
              </Txt>
            </Txt>
          </View>
          <View
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: alpha(palette.brand, 0.12),
            }}
          >
            <Feather name="target" size={18} color={palette.brand} />
          </View>
        </View>
        <ProgressBar value={goalPercent} height={7} style={{ marginTop: 13 }} />
        <Txt variant="small" color={palette.faint} style={{ marginTop: 8, fontSize: 11 }}>
          {goalPercent >= 100
            ? "Goal complete. Anything else is a bonus."
            : `${Math.max(0, progress.goal - todayXp)} XP to go. A five-minute lesson usually does it.`}
        </Txt>
      </Card>

      <SectionTitle
        title={startedCourses.length > 0 ? "Your courses" : "Start somewhere"}
        action="All languages"
        onAction={() => router.push("/languages")}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 11, paddingRight: 20 }}
        style={{ marginHorizontal: -20, paddingLeft: 20 }}
      >
        {courseRail.map((course) => (
          <CourseCard key={course.code} language={course} progress={progress} />
        ))}
      </ScrollView>

      <SectionTitle title="Word of the day" />
      <Card padded={false}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 16 }}>
          <LanguageMark language={word.language} size="md" />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt variant="display" numberOfLines={2} style={{ fontSize: 26, lineHeight: 31 }}>
              {word.vocab.target}
            </Txt>
            {word.vocab.roman ? (
              <Txt variant="small" color={palette.faint} style={{ marginTop: 1 }}>
                {word.vocab.roman}
              </Txt>
            ) : null}
            <Txt variant="small" color={palette.muted} style={{ marginTop: 5 }}>
              {word.vocab.english}
            </Txt>
          </View>
          <IconButton
            icon="volume-2"
            label="Listen to the word"
            onPress={() => speak(word.vocab.target, word.language.ttsLocale)}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderTopWidth: 1,
            borderTopColor: palette.line,
            backgroundColor: palette.surface2,
          }}
        >
          <Chip label={`${word.language.name} · ${word.vocab.category}`} />
          <Pressable
            onPress={() => {
              if (word.lesson) {
                router.push(`/lesson/${word.language.code}/${word.lesson.id}`);
              } else {
                router.push(`/course/${word.language.code}`);
              }
            }}
            hitSlop={8}
            style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
          >
            <Txt variant="small" color={palette.brand} style={{ fontFamily: font.semibold }}>
              See it in context
            </Txt>
            <Feather name="arrow-right" size={13} color={palette.brand} />
          </Pressable>
        </View>
      </Card>

      {startedCourses.length === 0 ? (
        <Card style={{ marginTop: 14 }}>
          <Txt variant="heading">A whole language, in small pieces</Txt>
          <Txt variant="small" color={palette.muted} style={{ marginTop: 6 }}>
            {languages.length} languages, {totalLessons} lessons and a phrasebook that works
            offline. Pick one and do the first five minutes today.
          </Txt>
          <Button
            title="Browse languages"
            icon="compass"
            onPress={() => router.push("/languages")}
            style={{ marginTop: 14 }}
          />
        </Card>
      ) : null}
    </Screen>
  );
}
