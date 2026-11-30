import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";

import {
  languageStats,
  lessonLevel,
  type Language,
  type Lesson,
  type Progress,
} from "../data";
import { font } from "../fonts";
import { alpha, useTheme } from "../theme";
import { Button, Card, Chip, LanguageMark, ProgressBar, Txt } from "../ui";

export function CourseCard({
  language,
  progress,
  width = 210,
}: {
  language: Language;
  progress: Progress;
  width?: number;
}) {
  const { palette } = useTheme();
  const router = useRouter();
  const stats = languageStats(progress, language.code);
  const percent = stats.lessonPercent;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${language.name}`}
      onPress={() => router.push(`/course/${language.code}`)}
      style={({ pressed }) => ({
        width,
        borderRadius: 24,
        padding: 16,
        backgroundColor: palette.surface,
        borderWidth: 1,
        borderColor: palette.line,
        opacity: pressed ? 0.82 : 1,
        transform: [{ scale: pressed ? 0.985 : 1 }],
        overflow: "hidden",
      })}
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          right: -34,
          top: -40,
          width: 120,
          height: 120,
          borderRadius: 999,
          backgroundColor: alpha(language.accent.to, 0.12),
        }}
      />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <LanguageMark language={language} size="md" />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt variant="heading" numberOfLines={1} style={{ fontSize: 16 }}>
            {language.name}
          </Txt>
          <Txt variant="small" color={palette.faint} numberOfLines={1} style={{ fontSize: 11 }}>
            {language.nativeName}
          </Txt>
        </View>
      </View>
      <Txt
        variant="small"
        color={palette.muted}
        numberOfLines={2}
        style={{ marginTop: 13, minHeight: 36, fontSize: 12, lineHeight: 18 }}
      >
        {language.tagline}
      </Txt>
      <ProgressBar
        value={percent}
        color={language.accent.to}
        height={5}
        style={{ marginTop: 12 }}
      />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 8,
        }}
      >
        <Txt variant="small" color={palette.faint} style={{ fontSize: 10.5 }}>
          {stats.lessonsDone}/{stats.lessonsTotal || language.lessons.length} lessons
        </Txt>
        <Txt variant="small" color={palette.muted} style={{ fontSize: 10.5 }}>
          {percent}%
        </Txt>
      </View>
    </Pressable>
  );
}

export function ContinueCard({
  language,
  lesson,
  progress,
}: {
  language: Language;
  lesson: Lesson;
  progress: Progress;
}) {
  const { palette } = useTheme();
  const router = useRouter();
  const stats = languageStats(progress, language.code);
  const done = Boolean(progress.languages[language.code]?.lessons[lesson.id]);

  return (
    <Card padded={false} style={{ padding: 18 }}>
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          right: -40,
          top: -50,
          width: 170,
          height: 170,
          borderRadius: 999,
          backgroundColor: alpha(language.accent.to, 0.16),
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: -50,
          bottom: -70,
          width: 150,
          height: 150,
          borderRadius: 999,
          backgroundColor: alpha(language.accent.from, 0.1),
        }}
      />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <LanguageMark language={language} size="md" />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt variant="label" color={palette.faint} style={{ fontSize: 9.5 }}>
            {done ? "Continue learning" : "Next up"}
          </Txt>
          <Txt variant="heading" numberOfLines={1} style={{ marginTop: 3 }}>
            {language.name}
          </Txt>
        </View>
        <Chip label={lessonLevel(lesson)} />
      </View>

      <Txt variant="heading" style={{ marginTop: 16, fontSize: 20 }} numberOfLines={2}>
        {lesson.title}
      </Txt>
      <Txt
        variant="small"
        color={palette.muted}
        numberOfLines={2}
        style={{ marginTop: 4 }}
      >
        {lesson.description}
      </Txt>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12 }}>
        <Feather name="layers" size={11} color={palette.faint} />
        <Txt variant="small" color={palette.faint} style={{ fontSize: 11 }}>
          {lesson.vocab.length} words · {stats.lessonsDone}/{stats.lessonsTotal} lessons done
        </Txt>
      </View>

      <ProgressBar
        value={stats.lessonPercent}
        color={language.accent.to}
        height={5}
        style={{ marginTop: 12 }}
      />

      <Button
        title={done ? "Practise again" : stats.lessonsDone > 0 ? "Continue" : "Start learning"}
        icon="play"
        onPress={() => router.push(`/lesson/${language.code}/${lesson.id}`)}
        style={{ marginTop: 16 }}
        fullWidth
      />
    </Card>
  );
}

export function LanguageRow({ language, progress }: { language: Language; progress: Progress }) {
  const { palette } = useTheme();
  const router = useRouter();
  const stats = languageStats(progress, language.code);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${language.name}`}
      onPress={() => router.push(`/course/${language.code}`)}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 13,
        paddingVertical: 13,
        paddingHorizontal: 14,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: palette.line,
        backgroundColor: pressed ? palette.surface2 : palette.surface,
      })}
    >
      <LanguageMark language={language} size="md" />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
          <Txt variant="heading" style={{ fontSize: 16 }}>
            {language.name}
          </Txt>
          {language.nativeName !== language.name ? (
            <Txt variant="serifItalic" color={palette.faint} style={{ fontSize: 13 }}>
              {language.nativeName}
            </Txt>
          ) : null}
        </View>
        <Txt
          variant="small"
          color={palette.muted}
          numberOfLines={1}
          style={{ fontSize: 11.5, marginTop: 2 }}
        >
          {language.tagline}
        </Txt>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 7 }}>
          <ProgressBar
            value={stats.lessonPercent}
            color={language.accent.to}
            height={4}
            style={{ flex: 1, maxWidth: 130 }}
          />
          <Txt variant="small" color={palette.faint} style={{ fontSize: 10 }}>
            {stats.lessonsDone}/{stats.lessonsTotal}
          </Txt>
        </View>
      </View>
      <Feather name="chevron-right" size={17} color={palette.faint} />
    </Pressable>
  );
}

export function LessonRow({
  index,
  lesson,
  done,
  bestScore,
  onPress,
}: {
  index: number;
  lesson: Lesson;
  done: boolean;
  bestScore?: number;
  onPress: () => void;
}) {
  const { palette } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 13,
        paddingHorizontal: 13,
        borderRadius: 20,
        backgroundColor: pressed ? palette.surface2 : "transparent",
      })}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: done ? alpha(palette.good, 0.14) : palette.surface2,
          borderWidth: 1,
          borderColor: done ? alpha(palette.good, 0.28) : palette.line,
        }}
      >
        {done ? (
          <Feather name="check" size={16} color={palette.good} />
        ) : (
          <Txt
            variant="medium"
            color={palette.muted}
            style={{ fontFamily: font.semibold, fontSize: 12 }}
          >
            {String(index).padStart(2, "0")}
          </Txt>
        )}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="medium" numberOfLines={1} style={{ fontFamily: font.semibold }}>
          {lesson.title}
        </Txt>
        <Txt
          variant="small"
          color={palette.faint}
          numberOfLines={1}
          style={{ fontSize: 11, marginTop: 2 }}
        >
          {lesson.vocab.length} words
          {done && bestScore !== undefined ? ` · best ${bestScore}%` : ""}
        </Txt>
      </View>
      <Feather name="chevron-right" size={16} color={palette.faint} />
    </Pressable>
  );
}
