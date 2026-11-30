import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, View } from "react-native";

import {
  dueCardKeys,
  getLanguage,
  languages,
  levelInfo,
  type Language,
} from "@/src/data";
import { font } from "@/src/fonts";
import { useProgress } from "@/src/progress-store";
import { alpha, useTheme } from "@/src/theme";
import {
  Button,
  Card,
  Chip,
  LanguageMark,
  PageHeader,
  ProgressBar,
  Screen,
  SectionTitle,
  StatTile,
  Txt,
} from "@/src/ui";

export default function PracticeScreen() {
  const { palette } = useTheme();
  const { progress, hydrated } = useProgress();
  const router = useRouter();

  const dueByLanguage = useMemo(() => {
    const counts = new Map<string, number>();
    for (const key of dueCardKeys(progress)) {
      const code = key.split(":")[0];
      counts.set(code, (counts.get(code) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([code, count]) => ({ language: getLanguage(code), count }))
      .filter((item): item is { language: Language; count: number } => Boolean(item.language))
      .sort((a, b) => b.count - a.count);
  }, [progress]);

  const due = dueByLanguage.reduce((total, item) => total + item.count, 0);
  const favouriteCount = progress.favorites.length;
  const level = levelInfo(progress.xp);
  const learned = Object.values(progress.languages).reduce(
    (total, entry) => total + Object.values(entry.cards).filter((card) => card.seen > 0).length,
    0
  );
  const started = Object.keys(progress.languages).length;

  return (
    <Screen>
      <PageHeader
        eyebrow="Spaced repetition"
        title="Practice"
        subtitle="A few minutes of recall beats an hour of rereading. Review what is due, or meet new words."
      />

      <View style={{ flexDirection: "row", gap: 9 }}>
        <StatTile icon="repeat" value={hydrated ? due : "—"} label="Due now" color={palette.listen} />
        <StatTile icon="layers" value={hydrated ? learned : "—"} label="Words met" color={palette.build} />
        <StatTile icon="star" value={hydrated ? favouriteCount : "—"} label="Saved" color={palette.warn} />
      </View>

      <Card style={{ marginTop: 12, padding: 18 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          }}
        >
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 16,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: alpha(palette.listen, 0.12),
            }}
          >
            <Feather name="repeat" size={21} color={palette.listen} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="heading">
              {due > 0 ? `${due} cards ready` : "All caught up"}
            </Txt>
            <Txt variant="small" color={palette.muted} style={{ marginTop: 2 }}>
              {due > 0
                ? "Tap through a quick deck. We will reschedule as you go."
                : "No reviews are due. Learn something new to fill the deck."}
            </Txt>
          </View>
        </View>
        <Button
          title={due > 0 ? "Start review" : "Learn new words"}
          icon={due > 0 ? "play" : "plus"}
          onPress={() =>
            router.push(
              due > 0 ? "/practice/session?mode=due" : "/practice/session?mode=new"
            )
          }
          fullWidth
          style={{ marginTop: 15 }}
        />
      </Card>

      <SectionTitle title="Review by course" />
      {dueByLanguage.length > 0 ? (
        <View style={{ gap: 8 }}>
          {dueByLanguage.map(({ language, count }) => (
            <Pressable
              key={language.code}
              onPress={() => router.push(`/practice/session?mode=due&lang=${language.code}`)}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: 11,
                padding: 12,
                borderRadius: 19,
                backgroundColor: pressed ? palette.surface2 : palette.surface,
                borderWidth: 1,
                borderColor: palette.line,
              })}
            >
              <LanguageMark language={language} size="sm" />
              <View style={{ flex: 1 }}>
                <Txt variant="medium" style={{ fontFamily: font.semibold }}>
                  {language.name}
                </Txt>
                <Txt variant="small" color={palette.faint} style={{ fontSize: 11, marginTop: 1 }}>
                  {count} {count === 1 ? "card" : "cards"} due
                </Txt>
              </View>
              <Feather name="chevron-right" size={16} color={palette.faint} />
            </Pressable>
          ))}
        </View>
      ) : (
        <Card>
          <Txt variant="small" color={palette.muted}>
            {started > 0
              ? "Nothing is due in your courses yet. Finish a lesson and its words will join the review queue."
              : "Finish your first lesson to unlock the review queue. Words come back at the right moment."}
          </Txt>
        </Card>
      )}

      <SectionTitle title="Other decks" />
      <View style={{ gap: 8 }}>
        <Pressable
          onPress={() => router.push("/practice/session?mode=new")}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            padding: 15,
            borderRadius: 20,
            backgroundColor: pressed ? palette.surface2 : palette.surface,
            borderWidth: 1,
            borderColor: palette.line,
          })}
        >
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: alpha(palette.build, 0.12),
            }}
          >
            <Feather name="plus" size={17} color={palette.build} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="medium" style={{ fontFamily: font.semibold }}>
              Meet new words
            </Txt>
            <Txt variant="small" color={palette.faint} style={{ fontSize: 11 }}>
              Pull 20 fresh cards from a course
            </Txt>
          </View>
          <Feather name="arrow-right" size={16} color={palette.faint} />
        </Pressable>

        <Pressable
          onPress={() => router.push("/practice/session?mode=favorites")}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            padding: 15,
            borderRadius: 20,
            backgroundColor: pressed ? palette.surface2 : palette.surface,
            borderWidth: 1,
            borderColor: palette.line,
          })}
        >
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: alpha(palette.warn, 0.12),
            }}
          >
            <Feather name="star" size={17} color={palette.warn} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="medium" style={{ fontFamily: font.semibold }}>
              Saved phrases
            </Txt>
            <Txt variant="small" color={palette.faint} style={{ fontSize: 11 }}>
              {favouriteCount > 0
                ? `${favouriteCount} in your collection`
                : "Star anything in the phrasebook"}
            </Txt>
          </View>
          <Feather name="arrow-right" size={16} color={palette.faint} />
        </Pressable>
      </View>

      <SectionTitle title="Your rhythm" />
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View>
            <Txt variant="label" color={palette.faint} style={{ fontSize: 9.5 }}>
              Current level
            </Txt>
            <Txt variant="heading" style={{ marginTop: 4 }}>
              {level.title}
            </Txt>
          </View>
          <Chip label={`Level ${level.level}`} color={palette.brand} />
        </View>
        <ProgressBar value={level.progress} height={6} style={{ marginTop: 12 }} />
        <Txt variant="small" color={palette.faint} style={{ marginTop: 7, fontSize: 11 }}>
          {level.nextAt
            ? `${level.nextAt - progress.xp} XP to the next level`
            : "Top level reached. Keep the streak alive."}
        </Txt>
        <View style={{ flexDirection: "row", gap: 18, marginTop: 13 }}>
          <Txt variant="small" color={palette.muted}>
            <Txt variant="medium" color={palette.fg}>{progress.streak.count}</Txt> day streak
          </Txt>
          <Txt variant="small" color={palette.muted}>
            <Txt variant="medium" color={palette.fg}>{started}</Txt> courses touched
          </Txt>
          <Txt variant="small" color={palette.muted}>
            {languages.length} available
          </Txt>
        </View>
      </Card>
    </Screen>
  );
}
