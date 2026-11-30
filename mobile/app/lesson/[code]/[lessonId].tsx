import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  buildLessonExercises,
  getLanguage,
  getLesson,
  isAnswerCorrect,
  lessonLevel,
  type Exercise,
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
  ProgressBar,
  Txt,
} from "@/src/ui";

type Result = { vocabId: string; correct: boolean };
type BuildToken = { key: string; text: string };

export default function LessonScreen() {
  const { code, lessonId } = useLocalSearchParams<{ code: string; lessonId: string }>();
  const router = useRouter();
  const { palette, isDark } = useTheme();
  const { progress, completeLesson } = useProgress();
  const language = getLanguage(code ?? "");
  const lesson = getLesson(code ?? "", lessonId ?? "");

  const [seed, setSeed] = useState(0);
  const exercises = useMemo(
    () => (language && lesson ? buildLessonExercises(language, lesson, seed) : []),
    [language, lesson, seed]
  );
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [built, setBuilt] = useState<BuildToken[]>([]);
  const [checked, setChecked] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [finished, setFinished] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const current: Exercise | undefined = exercises[index];
  const vocab = lesson?.vocab.find((item) => item.id === current?.vocabId);
  const total = exercises.length;
  const correctCount = results.filter((result) => result.correct).length;
  const isLast = index + 1 >= total;

  const bank = useMemo(
    () => (current?.tokens ?? []).map((text, tokenIndex) => ({ key: `${tokenIndex}-${text}`, text })),
    [current?.tokens]
  );

  const response =
    current?.kind === "choice" || current?.kind === "listen"
      ? selected ?? ""
      : current?.kind === "type"
        ? typed
        : built.map((token) => token.text).join(" ");
  const canCheck = response.trim().length > 0;

  const resetAnswer = useCallback(() => {
    setSelected(null);
    setTyped("");
    setBuilt([]);
    setChecked(false);
    setWasCorrect(false);
    setShowHint(false);
  }, []);

  const check = useCallback(() => {
    if (!current || checked || !response.trim()) return;
    const correct = isAnswerCorrect(current, response);
    setChecked(true);
    setWasCorrect(correct);
    setResults((previous) => [...previous, { vocabId: current.vocabId, correct }]);
  }, [checked, current, response]);

  const finish = useCallback(() => {
    if (!language || !lesson || saved) return;
    const finalCorrect = results.filter((result) => result.correct).length;
    const xp = finalCorrect * 10 + 20 + (finalCorrect === total && total > 0 ? 15 : 0);
    completeLesson({
      lang: language.code,
      lessonId: lesson.id,
      correct: finalCorrect,
      total,
      xp,
      results,
    });
    setSaved(true);
    setFinished(true);
  }, [completeLesson, language, lesson, results, saved, total]);

  const next = useCallback(() => {
    if (isLast) {
      finish();
      return;
    }
    resetAnswer();
    setIndex((value) => value + 1);
  }, [finish, isLast, resetAnswer]);

  const retry = useCallback(() => {
    setSeed((value) => value + 1);
    setIndex(0);
    setResults([]);
    setFinished(false);
    setSaved(false);
    resetAnswer();
  }, [resetAnswer]);

  useEffect(() => {
    if (!current || finished || current.kind !== "listen" || !current.audioText) return;
    if (!progress.settings.autoplay || !progress.settings.sound) return;
    const timer = setTimeout(() => {
      speak(current.audioText as string, language?.ttsLocale ?? "en");
    }, 420);
    return () => clearTimeout(timer);
  }, [
    current,
    finished,
    language?.ttsLocale,
    progress.settings.autoplay,
    progress.settings.sound,
  ]);

  if (!language || !lesson || !current) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: palette.bg }}>
        <View style={{ padding: 24, paddingTop: 70, gap: 14, alignItems: "center" }}>
          <Txt variant="title">Lesson not found</Txt>
          <Button title="Back" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const potentialXp = correctCount * 10 + 20 + (correctCount === total && total > 0 ? 15 : 0);

  if (finished) {
    const finalXp = correctCount * 10 + 20 + (correctCount === total ? 15 : 0);
    const score = total ? Math.round((correctCount / total) * 100) : 0;
    return (
      <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: palette.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <View style={{ alignItems: "center", paddingTop: 34 }}>
            <View
              style={{
                width: 84,
                height: 84,
                borderRadius: 28,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: alpha(palette.brand, 0.14),
                borderWidth: 1,
                borderColor: alpha(palette.brand, 0.32),
              }}
            >
              <Feather name="award" size={34} color={palette.brand} />
            </View>
            <Txt variant="label" color={palette.brand} style={{ marginTop: 20 }}>
              Lesson complete
            </Txt>
            <Txt variant="display" style={{ marginTop: 7, textAlign: "center" }}>
              {lesson.title}
            </Txt>
            <Txt variant="small" color={palette.muted} style={{ marginTop: 8, textAlign: "center" }}>
              {correctCount} of {total} correct · {language.name} · {lessonLevel(lesson)}
            </Txt>
          </View>

          <View style={{ flexDirection: "row", gap: 9, marginTop: 26 }}>
            <Card style={{ flex: 1, alignItems: "center", paddingVertical: 17 }}>
              <Txt variant="display" style={{ color: palette.brand }}>{score}%</Txt>
              <Txt variant="label" color={palette.faint} style={{ fontSize: 9, marginTop: 3 }}>
                Score
              </Txt>
            </Card>
            <Card style={{ flex: 1, alignItems: "center", paddingVertical: 17 }}>
              <Txt variant="display" style={{ color: palette.warn }}>+{finalXp}</Txt>
              <Txt variant="label" color={palette.faint} style={{ fontSize: 9, marginTop: 3 }}>
                XP earned
              </Txt>
            </Card>
            <Card style={{ flex: 1, alignItems: "center", paddingVertical: 17 }}>
              <Txt variant="display">{correctCount}</Txt>
              <Txt variant="label" color={palette.faint} style={{ fontSize: 9, marginTop: 3 }}>
                Correct
              </Txt>
            </Card>
          </View>

          <Card style={{ marginTop: 12 }}>
            <Txt variant="heading" style={{ fontSize: 16 }}>Words from this lesson</Txt>
            <View style={{ gap: 10, marginTop: 11 }}>
              {lesson.vocab.map((item) => {
                const result = results.find((entry) => entry.vocabId === item.id);
                return (
                  <View key={item.id} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <Feather
                      name={result?.correct ? "check-circle" : "circle"}
                      size={14}
                      color={result?.correct ? palette.good : palette.faint}
                    />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Txt variant="medium" numberOfLines={1} style={{ fontFamily: font.semibold }}>
                        {item.target}
                      </Txt>
                      <Txt variant="small" color={palette.faint} numberOfLines={1} style={{ fontSize: 11 }}>
                        {item.english}
                      </Txt>
                    </View>
                    <Pressable onPress={() => speak(item.target, language.ttsLocale)} hitSlop={8}>
                      <Feather name="volume-2" size={15} color={palette.muted} />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </Card>

          <Button
            title="Continue"
            icon="arrow-right"
            onPress={() => router.back()}
            fullWidth
            style={{ marginTop: 18 }}
          />
          <Button
            title="Practise again"
            icon="rotate-ccw"
            variant="ghost"
            onPress={retry}
            fullWidth
            style={{ marginTop: 8 }}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const kind = {
    choice: { label: "Choose", icon: "check-square" as const, color: palette.brand },
    listen: { label: "Listen", icon: "headphones" as const, color: palette.listen },
    type: { label: "Type", icon: "edit-3" as const, color: palette.type },
    build: { label: "Build", icon: "layers" as const, color: palette.build },
  }[current.kind];

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: palette.bg }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 11,
          paddingHorizontal: 16,
          paddingTop: 6,
          paddingBottom: 13,
        }}
      >
        <IconButton icon="x" label="Leave lesson" onPress={() => router.back()} size={36} />
        <View style={{ flex: 1 }}>
          <ProgressBar
            value={total ? ((index + (checked ? 1 : 0)) / total) * 100 : 0}
            height={6}
          />
        </View>
        <Txt variant="small" color={palette.faint} style={{ fontFamily: font.semibold, fontSize: 11 }}>
          {index + 1}/{total}
        </Txt>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
          <Feather name="zap" size={12} color={palette.brand} />
          <Txt variant="small" color={palette.brand} style={{ fontFamily: font.semibold, fontSize: 11 }}>
            {potentialXp}
          </Txt>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={8}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 26 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
                paddingHorizontal: 9,
                paddingVertical: 5,
                borderRadius: 999,
                backgroundColor: alpha(kind.color, 0.12),
              }}
            >
              <Feather name={kind.icon} size={11} color={kind.color} />
              <Txt variant="label" color={kind.color} style={{ fontSize: 8.5, letterSpacing: 1 }}>
                {kind.label}
              </Txt>
            </View>
            <Txt variant="small" color={palette.faint} numberOfLines={1} style={{ fontSize: 11 }}>
              {current.instruction}
            </Txt>
          </View>

          {current.kind === "choice" && current.direction === "t2e" ? (
            <View style={{ alignItems: "center", paddingTop: 26, paddingBottom: 6 }}>
              <LanguageMark language={language} size="sm" />
              <Txt
                variant="display"
                style={{
                  fontSize: 40,
                  lineHeight: 49,
                  marginTop: 16,
                  textAlign: "center",
                  writingDirection: language.script.direction === "rtl" ? "rtl" : "ltr",
                }}
              >
                {current.prompt}
              </Txt>
              {vocab?.roman ? (
                <Txt variant="small" color={palette.muted} style={{ marginTop: 4 }}>
                  {vocab.roman}
                </Txt>
              ) : null}
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 14 }}>
                <Button
                  title="Listen"
                  icon="volume-2"
                  variant="secondary"
                  size="sm"
                  onPress={() => speak(current.prompt, language.ttsLocale)}
                />
                {vocab?.note ? <Chip label={vocab.note} /> : null}
              </View>
            </View>
          ) : null}

          {current.kind === "choice" && current.direction === "e2t" ? (
            <View style={{ paddingTop: 24, paddingBottom: 5 }}>
              <Chip label={`Into ${language.name}`} />
              <Txt variant="display" style={{ marginTop: 14, fontSize: 30, lineHeight: 38 }}>
                {current.prompt}
              </Txt>
              <Txt variant="small" color={palette.muted} style={{ marginTop: 5 }}>
                How do you say this in {language.name}?
              </Txt>
            </View>
          ) : null}

          {current.kind === "listen" ? (
            <View style={{ alignItems: "center", paddingTop: 28, paddingBottom: 9 }}>
              <Pressable
                onPress={() => speak(current.audioText ?? current.answer, language.ttsLocale)}
                style={({ pressed }) => ({
                  width: 92,
                  height: 92,
                  borderRadius: 999,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: alpha(palette.listen, 0.13),
                  borderWidth: 1,
                  borderColor: alpha(palette.listen, 0.35),
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Feather name="volume-2" size={34} color={palette.listen} />
              </Pressable>
              <Txt variant="medium" color={palette.muted} style={{ marginTop: 14 }}>
                Tap to listen again
              </Txt>
              <Txt variant="small" color={palette.faint} style={{ marginTop: 3, fontSize: 11 }}>
                Which phrase did you hear?
              </Txt>
            </View>
          ) : null}

          {current.kind === "type" ? (
            <View style={{ paddingTop: 24 }}>
              <Chip label={`Into ${language.name}`} />
              <Txt variant="display" style={{ marginTop: 14, fontSize: 30, lineHeight: 38 }}>
                {current.prompt}
              </Txt>
              <TextInput
                value={typed}
                onChangeText={setTyped}
                editable={!checked}
                autoCapitalize="none"
                autoCorrect={false}
                spellCheck={false}
                placeholder={`Type in ${language.name}…`}
                placeholderTextColor={palette.faint}
                style={{
                  marginTop: 20,
                  height: 56,
                  borderRadius: 17,
                  borderWidth: 1,
                  borderColor: checked
                    ? wasCorrect
                      ? alpha(palette.good, 0.55)
                      : alpha(palette.bad, 0.55)
                    : palette.lineStrong,
                  backgroundColor: checked
                    ? wasCorrect
                      ? alpha(palette.good, 0.07)
                      : alpha(palette.bad, 0.07)
                    : palette.surface2,
                  color: palette.fg,
                  fontFamily: font.medium,
                  fontSize: 17,
                  textAlign: "center",
                  writingDirection: language.script.direction === "rtl" ? "rtl" : "ltr",
                }}
              />
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 9,
                  gap: 8,
                }}
              >
                <Txt variant="small" color={palette.faint} style={{ fontSize: 10.5, flex: 1 }}>
                  {vocab?.roman ? "Romanization is accepted." : "Accents are optional."}
                </Txt>
                {!checked && !showHint ? (
                  <Pressable onPress={() => setShowHint(true)} hitSlop={8}>
                    <Txt variant="small" color={palette.muted} style={{ fontFamily: font.semibold, fontSize: 10.5 }}>
                      Need a hint?
                    </Txt>
                  </Pressable>
                ) : null}
              </View>
              {showHint && !checked ? (
                <View
                  style={{
                    marginTop: 8,
                    padding: 10,
                    borderRadius: 14,
                    backgroundColor: palette.surface2,
                    borderWidth: 1,
                    borderColor: palette.line,
                  }}
                >
                  <Txt variant="small" color={palette.muted} style={{ textAlign: "center", fontSize: 11.5 }}>
                    {current.hint ?? `Starts with “${current.answer.slice(0, 1)}”`}
                  </Txt>
                </View>
              ) : null}
            </View>
          ) : null}

          {current.kind === "build" ? (
            <View style={{ paddingTop: 24 }}>
              <Chip label={`Build in ${language.name}`} />
              <Txt variant="display" style={{ marginTop: 14, fontSize: 29, lineHeight: 36 }}>
                {current.prompt}
              </Txt>

              <View
                style={{
                  minHeight: 86,
                  marginTop: 18,
                  padding: 11,
                  borderRadius: 19,
                  borderWidth: 1.5,
                  borderStyle: "dashed",
                  borderColor: checked
                    ? wasCorrect
                      ? alpha(palette.good, 0.45)
                      : alpha(palette.bad, 0.45)
                    : palette.lineStrong,
                  backgroundColor: checked
                    ? wasCorrect
                      ? alpha(palette.good, 0.05)
                      : alpha(palette.bad, 0.05)
                    : palette.surface,
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 7,
                  alignContent: "flex-start",
                }}
              >
                {built.length === 0 ? (
                  <Txt variant="small" color={palette.faint} style={{ padding: 5, fontSize: 11.5 }}>
                    Tap the words below in order…
                  </Txt>
                ) : null}
                {built.map((token) => (
                  <Pressable
                    key={token.key}
                    disabled={checked}
                    onPress={() => setBuilt((items) => items.filter((item) => item.key !== token.key))}
                    style={{
                      paddingHorizontal: 13,
                      paddingVertical: 9,
                      borderRadius: 12,
                      backgroundColor: palette.surface2,
                      borderWidth: 1,
                      borderColor: palette.lineStrong,
                    }}
                  >
                    <Txt variant="medium" style={{ fontSize: 13.5 }}>{token.text}</Txt>
                  </Pressable>
                ))}
                {built.length > 0 && !checked ? (
                  <Pressable
                    onPress={() => setBuilt([])}
                    style={{ marginLeft: "auto", alignSelf: "flex-end", padding: 5 }}
                  >
                    <Txt variant="small" color={palette.faint} style={{ fontSize: 10.5 }}>Clear</Txt>
                  </Pressable>
                ) : null}
              </View>

              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 12 }}>
                {bank
                  .filter((token) => !built.some((item) => item.key === token.key))
                  .map((token) => (
                    <Pressable
                      key={token.key}
                      disabled={checked}
                      onPress={() => setBuilt((items) => [...items, token])}
                      style={({ pressed }) => ({
                        paddingHorizontal: 14,
                        paddingVertical: 10,
                        borderRadius: 13,
                        backgroundColor: palette.surface,
                        borderWidth: 1,
                        borderColor: palette.line,
                        opacity: pressed ? 0.7 : checked ? 0.45 : 1,
                      })}
                    >
                      <Txt variant="medium" style={{ fontSize: 13.5 }}>{token.text}</Txt>
                    </Pressable>
                  ))}
              </View>
            </View>
          ) : null}

          {(current.kind === "choice" || current.kind === "listen") && current.options ? (
            <View style={{ gap: 9, marginTop: 22 }}>
              {current.options.map((option, optionIndex) => {
                const isSelected = selected === option;
                const isCorrectOption = checked && isAnswerCorrect(current, option);
                const isWrongSelected = checked && isSelected && !wasCorrect;
                const borderColor = isCorrectOption
                  ? alpha(palette.good, 0.6)
                  : isWrongSelected
                    ? alpha(palette.bad, 0.6)
                    : isSelected
                      ? palette.brand
                      : palette.line;
                const background = isCorrectOption
                  ? alpha(palette.good, 0.09)
                  : isWrongSelected
                    ? alpha(palette.bad, 0.09)
                    : isSelected
                      ? alpha(palette.brand, 0.08)
                      : palette.surface;
                return (
                  <Pressable
                    key={`${option}-${optionIndex}`}
                    disabled={checked}
                    onPress={() => setSelected(option)}
                    style={({ pressed }) => ({
                      minHeight: 64,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 11,
                      paddingHorizontal: 13,
                      paddingVertical: 11,
                      borderRadius: 19,
                      borderWidth: 1,
                      borderColor,
                      backgroundColor: background,
                      opacity: pressed ? 0.8 : checked && !isCorrectOption && !isWrongSelected ? 0.5 : 1,
                    })}
                  >
                    <View
                      style={{
                        width: 25,
                        height: 25,
                        borderRadius: 8,
                        alignItems: "center",
                        justifyContent: "center",
                        borderWidth: 1,
                        borderColor: isCorrectOption
                          ? palette.good
                          : isWrongSelected
                            ? palette.bad
                            : isSelected
                              ? palette.brand
                              : palette.line,
                        backgroundColor: isCorrectOption
                          ? palette.good
                          : isWrongSelected
                            ? palette.bad
                            : isSelected
                              ? palette.brand
                              : "transparent",
                      }}
                    >
                      {isCorrectOption ? (
                        <Feather name="check" size={14} color={isDark ? "#04120b" : "#fff"} />
                      ) : isWrongSelected ? (
                        <Feather name="x" size={14} color={isDark ? "#1a0505" : "#fff"} />
                      ) : (
                        <Txt variant="small" color={isSelected ? palette.brandInk : palette.faint} style={{ fontSize: 9.5 }}>
                          {optionIndex + 1}
                        </Txt>
                      )}
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Txt
                        variant="medium"
                        style={{
                          fontFamily: font.medium,
                          fontSize: 14.5,
                          writingDirection: language.script.direction === "rtl" ? "rtl" : "ltr",
                        }}
                      >
                        {option}
                      </Txt>
                      {current.optionRomans?.[option] ? (
                        <Txt variant="small" color={palette.faint} style={{ fontSize: 10.5, marginTop: 1 }}>
                          {current.optionRomans[option]}
                        </Txt>
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {checked ? (
            <View
              style={{
                marginTop: 18,
                padding: 13,
                borderRadius: 17,
                backgroundColor: wasCorrect ? alpha(palette.good, 0.09) : alpha(palette.bad, 0.08),
                borderWidth: 1,
                borderColor: wasCorrect ? alpha(palette.good, 0.3) : alpha(palette.bad, 0.3),
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
                <Feather
                  name={wasCorrect ? "check-circle" : "alert-circle"}
                  size={16}
                  color={wasCorrect ? palette.good : palette.bad}
                />
                <Txt variant="medium" style={{ fontFamily: font.semibold, color: wasCorrect ? palette.good : palette.bad }}>
                  {wasCorrect ? "Correct" : "Not quite"}
                </Txt>
              </View>
              {!wasCorrect ? (
                <View style={{ marginTop: 7 }}>
                  <Txt variant="small" color={palette.muted} style={{ fontSize: 11.5 }}>
                    Answer
                  </Txt>
                  <Txt variant="heading" style={{ marginTop: 2, fontSize: 17 }}>
                    {current.answer}
                  </Txt>
                  {vocab?.roman ? (
                    <Txt variant="small" color={palette.faint} style={{ marginTop: 1 }}>
                      {vocab.roman}
                    </Txt>
                  ) : null}
                </View>
              ) : null}
            </View>
          ) : null}
        </ScrollView>

        <View
          style={{
            paddingHorizontal: 20,
            paddingTop: 10,
            paddingBottom: 4,
            borderTopWidth: 1,
            borderTopColor: palette.line,
            backgroundColor: palette.bg,
          }}
        >
          {!checked ? (
            <Button
              title="Check answer"
              icon="check"
              disabled={!canCheck}
              onPress={check}
              fullWidth
              size="lg"
            />
          ) : (
            <Button
              title={isLast ? "Finish lesson" : "Continue"}
              icon={isLast ? "flag" : "arrow-right"}
              onPress={next}
              fullWidth
              size="lg"
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
