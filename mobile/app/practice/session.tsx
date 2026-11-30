import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";

import {
  CATEGORY_META,
  courseStudyCards,
  dueStudyCards,
  favoriteStudyCards,
  getLanguage,
  languages,
  type StudyCard,
} from "@/src/data";
import { font } from "@/src/fonts";
import { useProgress } from "@/src/progress-store";
import { speak } from "@/src/speech";
import { alpha, useTheme } from "@/src/theme";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  IconButton,
  LanguageMark,
  ProgressBar,
  Screen,
  Txt,
} from "@/src/ui";

function firstCourse(progress: ReturnType<typeof useProgress>["progress"]): string {
  const last = progress.lastLesson?.lang;
  if (last) return last;
  const started = Object.keys(progress.languages).find(
    (code) => Object.keys(progress.languages[code]?.lessons ?? {}).length > 0
  );
  return started ?? languages[0].code;
}

export default function PracticeSessionScreen() {
  const params = useLocalSearchParams<{ mode?: string; lang?: string }>();
  const router = useRouter();
  const { palette } = useTheme();
  const { progress, reviewCard } = useProgress();
  const mode = params.mode === "new" || params.mode === "favorites" ? params.mode : "due";
  const lang = typeof params.lang === "string" ? params.lang : undefined;

  const cards = useMemo<StudyCard[]>(() => {
    if (mode === "favorites") return favoriteStudyCards(progress, lang, 30);
    if (mode === "new") return courseStudyCards(lang ?? firstCourse(progress), 20);
    return dueStudyCards(progress, lang, 30);
    // We intentionally snapshot the queue when the screen mounts. The progress
    // object changes on every rating, but the deck should not reshuffle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [right, setRight] = useState(0);
  const [done, setDone] = useState(false);

  const card = cards[index];
  const language = card ? getLanguage(card.lang) : undefined;
  const currentBox = card
    ? progress.languages[card.lang]?.cards?.[card.vocab.id]?.box ?? 0
    : 0;

  const rate = (correct: boolean, easy = false) => {
    if (!card) return;
    const override = easy ? Math.min(6, currentBox + 2) : undefined;
    reviewCard(card.lang, card.vocab.id, correct, override);
    setReviewed((value) => value + 1);
    if (correct) setRight((value) => value + 1);
    setRevealed(false);
    if (index + 1 >= cards.length) {
      setDone(true);
    } else {
      setIndex((value) => value + 1);
    }
  };

  if (cards.length === 0) {
    const copy =
      mode === "due"
        ? {
            title: "Nothing due right now",
            body: "Your queue is clear. Meet a few new words, or finish a lesson to add more cards.",
            icon: "check-circle" as const,
          }
        : mode === "favorites"
          ? {
              title: "No saved phrases yet",
              body: "Open the phrasebook and tap the star on anything worth keeping. It will show up here.",
              icon: "star" as const,
            }
          : {
              title: "No cards found",
              body: "Start a course and its words will be ready to review here.",
              icon: "layers" as const,
            };
    return (
      <Screen>
        <View style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 8 }}>
          <IconButton icon="x" label="Close session" onPress={() => router.back()} />
          <Chip label="Practice" />
        </View>
        <View style={{ paddingTop: 36 }}>
          <EmptyState
            icon={copy.icon}
            title={copy.title}
            body={copy.body}
            action={
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Button title="Practice" variant="secondary" size="sm" onPress={() => router.replace("/practice")} />
                <Button
                  title="Browse languages"
                  size="sm"
                  onPress={() => router.replace("/languages")}
                />
              </View>
            }
          />
        </View>
        <View style={{ marginTop: 20, gap: 9 }}>
          <Button
            title="Study new words"
            icon="plus"
            variant="secondary"
            onPress={() => router.replace("/practice/session?mode=new")}
            fullWidth
          />
        </View>
      </Screen>
    );
  }

  if (done) {
    const accuracy = reviewed > 0 ? Math.round((right / reviewed) * 100) : 0;
    const xpEarned = right * 4 + (reviewed - right);
    return (
      <Screen>
        <View style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 8 }}>
          <IconButton icon="x" label="Close session" onPress={() => router.back()} />
          <Chip label="Session complete" />
        </View>
        <View style={{ alignItems: "center", paddingTop: 48 }}>
          <View
            style={{
              width: 78,
              height: 78,
              borderRadius: 26,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: alpha(palette.brand, 0.13),
              borderWidth: 1,
              borderColor: alpha(palette.brand, 0.3),
            }}
          >
            <Feather name="check-circle" size={32} color={palette.brand} />
          </View>
          <Txt variant="display" style={{ marginTop: 20, textAlign: "center" }}>
            Review done
          </Txt>
          <Txt variant="small" color={palette.muted} style={{ marginTop: 7, textAlign: "center" }}>
            {reviewed} cards reviewed · {accuracy}% remembered
          </Txt>
        </View>
        <View style={{ flexDirection: "row", gap: 9, marginTop: 28 }}>
          <Card style={{ flex: 1, alignItems: "center", paddingVertical: 17 }}>
            <Txt variant="display" style={{ color: palette.brand }}>+{xpEarned}</Txt>
            <Txt variant="label" color={palette.faint} style={{ fontSize: 9, marginTop: 3 }}>
              XP
            </Txt>
          </Card>
          <Card style={{ flex: 1, alignItems: "center", paddingVertical: 17 }}>
            <Txt variant="display">{accuracy}%</Txt>
            <Txt variant="label" color={palette.faint} style={{ fontSize: 9, marginTop: 3 }}>
              Accuracy
            </Txt>
          </Card>
        </View>
        <Button
          title="Back to practice"
          onPress={() => router.back()}
          fullWidth
          style={{ marginTop: 18 }}
        />
        <Button
          title="Review another deck"
          icon="rotate-ccw"
          variant="ghost"
          onPress={() => router.replace("/practice")}
          fullWidth
          style={{ marginTop: 8 }}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll={false} padded={false} edges={["top", "bottom"]}>
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            paddingTop: 6,
            paddingBottom: 12,
          }}
        >
          <IconButton icon="x" label="Close session" onPress={() => router.back()} size={36} />
          <View style={{ flex: 1 }}>
            <ProgressBar value={(index / cards.length) * 100} height={6} />
          </View>
          <Txt variant="small" color={palette.faint} style={{ fontFamily: font.semibold, fontSize: 11 }}>
            {index + 1}/{cards.length}
          </Txt>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            {language ? <LanguageMark language={language} size="sm" /> : null}
            <View>
              <Txt variant="medium" style={{ fontFamily: font.semibold }}>
                {language?.name ?? "Review"}
              </Txt>
              <Txt variant="small" color={palette.faint} style={{ fontSize: 10.5 }}>
                {mode === "new" ? "New word" : mode === "favorites" ? "Saved phrase" : "Due card"}
              </Txt>
            </View>
          </View>
          <Chip label={CATEGORY_META[card.vocab.category]?.label ?? card.vocab.category} />
        </View>

        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 20,
          }}
        >
          <Pressable
            onPress={() => speak(card.vocab.target, language?.ttsLocale ?? "en")}
            style={({ pressed }) => ({
              width: "100%",
              paddingHorizontal: 20,
              paddingVertical: 30,
              borderRadius: 30,
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.line,
              alignItems: "center",
              opacity: pressed ? 0.94 : 1,
            })}
          >
            <Txt
              variant="display"
              style={{
                fontSize: 38,
                lineHeight: 47,
                textAlign: "center",
                writingDirection: language?.script.direction === "rtl" ? "rtl" : "ltr",
              }}
            >
              {card.vocab.target}
            </Txt>
            {card.vocab.roman ? (
              <Txt variant="small" color={palette.muted} style={{ marginTop: 7 }}>
                {card.vocab.roman}
              </Txt>
            ) : null}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 16 }}>
              <Feather name="volume-2" size={14} color={palette.listen} />
              <Txt variant="small" color={palette.listen} style={{ fontFamily: font.semibold, fontSize: 11 }}>
                Tap to hear it
              </Txt>
            </View>

            {revealed ? (
              <View
                style={{
                  marginTop: 22,
                  paddingTop: 18,
                  borderTopWidth: 1,
                  borderTopColor: palette.line,
                  width: "100%",
                  alignItems: "center",
                }}
              >
                <Txt variant="label" color={palette.faint} style={{ fontSize: 9 }}>
                  Meaning
                </Txt>
                <Txt variant="title" style={{ marginTop: 7, textAlign: "center", fontSize: 24 }}>
                  {card.vocab.english}
                </Txt>
                {card.vocab.note ? (
                  <Txt variant="small" color={palette.muted} style={{ marginTop: 6, textAlign: "center" }}>
                    {card.vocab.note}
                  </Txt>
                ) : null}
              </View>
            ) : null}
          </Pressable>
        </View>

        {!revealed ? (
          <View style={{ paddingBottom: 6 }}>
            <Button
              title="Show meaning"
              icon="eye"
              onPress={() => setRevealed(true)}
              fullWidth
              size="lg"
            />
            <Txt variant="small" color={palette.faint} style={{ textAlign: "center", marginTop: 8, fontSize: 10.5 }}>
              Say it out loud first. Recall is the point.
            </Txt>
          </View>
        ) : (
          <View style={{ paddingBottom: 6, gap: 8 }}>
            <Pressable
              onPress={() => rate(false)}
              style={({ pressed }) => ({
                height: 52,
                borderRadius: 17,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: alpha(palette.bad, 0.1),
                borderWidth: 1,
                borderColor: alpha(palette.bad, 0.3),
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Txt variant="medium" color={palette.bad} style={{ fontFamily: font.semibold }}>
                Again <Txt variant="small" color={palette.faint}>· 1 XP</Txt>
              </Txt>
            </Pressable>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Pressable
                onPress={() => rate(true)}
                style={({ pressed }) => ({
                  flex: 1,
                  height: 52,
                  borderRadius: 17,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: alpha(palette.good, 0.12),
                  borderWidth: 1,
                  borderColor: alpha(palette.good, 0.32),
                  opacity: pressed ? 0.75 : 1,
                })}
              >
                <Txt variant="medium" color={palette.good} style={{ fontFamily: font.semibold }}>
                  Good
                </Txt>
              </Pressable>
              <Pressable
                onPress={() => rate(true, true)}
                style={({ pressed }) => ({
                  flex: 1,
                  height: 52,
                  borderRadius: 17,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: palette.brand,
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Txt variant="medium" color={palette.brandInk} style={{ fontFamily: font.semibold }}>
                  Easy
                </Txt>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </Screen>
  );
}
