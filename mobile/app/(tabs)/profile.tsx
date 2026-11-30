import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import { Alert, Platform, Pressable, Switch, TextInput, View } from "react-native";

import {
  ACHIEVEMENT_LIST,
  levelInfo,
  totalLessons,
} from "@/src/data";
import { font } from "@/src/fonts";
import { useProgress } from "@/src/progress-store";
import { alpha, useTheme, type ThemeName } from "@/src/theme";
import {
  Button,
  Card,
  Chip,
  Divider,
  PageHeader,
  ProgressBar,
  Screen,
  SectionTitle,
  StatTile,
  Txt,
} from "@/src/ui";

const GOALS = [10, 20, 30, 50, 100];

function SettingsRow({
  icon,
  title,
  subtitle,
  right,
}: {
  icon: "volume-2" | "play-circle" | "moon" | "sun" | "globe" | "trash-2";
  title: string;
  subtitle: string;
  right: ReactNode;
}) {
  const { palette } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 11, paddingVertical: 10 }}>
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 11,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: palette.surface2,
        }}
      >
        <Feather name={icon} size={15} color={palette.muted} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="medium" style={{ fontFamily: font.semibold }}>
          {title}
        </Txt>
        <Txt variant="small" color={palette.faint} style={{ fontSize: 10.5 }}>
          {subtitle}
        </Txt>
      </View>
      {right}
    </View>
  );
}

export default function ProfileScreen() {
  const { palette, theme, setTheme } = useTheme();
  const router = useRouter();
  const {
    progress,
    hydrated,
    updateName,
    updateGoal,
    updateSettings,
    resetProgress,
    user,
    cloud,
    authLoading,
    syncState,
    syncError,
  } = useProgress();
  const [name, setName] = useState(progress.name);

  useEffect(() => {
    setName(progress.name);
  }, [progress.name]);

  const level = levelInfo(progress.xp);
  const lessonsDone = Object.values(progress.languages).reduce(
    (total, entry) => total + Object.keys(entry.lessons).length,
    0
  );
  const wordsSeen = Object.values(progress.languages).reduce(
    (total, entry) => total + Object.values(entry.cards).filter((card) => card.seen > 0).length,
    0
  );
  const unlocked = new Set(progress.achievements);

  const confirmReset = () => {
    if (Platform.OS === "web") {
      const confirm = (globalThis as { confirm?: (message: string) => boolean }).confirm;
      if (confirm?.("Reset all progress? This cannot be undone.")) resetProgress();
      return;
    }
    Alert.alert(
      "Reset all progress?",
      "This clears XP, streaks, lesson scores and saved phrases on this device and in your synced profile. It cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: resetProgress },
      ]
    );
  };

  const themes: { id: ThemeName; label: string; icon: "moon" | "sun" }[] = [
    { id: "dark", label: "Dark", icon: "moon" },
    { id: "light", label: "Light", icon: "sun" },
  ];

  return (
    <Screen>
      <PageHeader
        eyebrow="Your account"
        title="You"
        subtitle="Progress, pace and preferences. Local-first, with an optional private cloud backup."
      />

      <Card style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 11 }}>
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 13,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: alpha(palette.listen, 0.12),
            }}
          >
            <Feather
              name={user ? "cloud" : cloud ? "log-in" : "hard-drive"}
              size={16}
              color={palette.listen}
            />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt variant="medium" style={{ fontFamily: font.semibold }} numberOfLines={1}>
              {authLoading ? "Checking your account…" : user?.email ?? "Sync across devices"}
            </Txt>
            <Txt variant="small" color={syncState === "error" ? palette.bad : palette.faint} style={{ fontSize: 10.5 }}>
              {authLoading
                ? "One moment"
                : user
                  ? syncState === "syncing"
                    ? "Syncing your latest progress…"
                    : syncState === "error"
                      ? syncError ?? "Cloud sync needs attention"
                      : "Signed in · progress backed up"
                  : cloud
                    ? "Optional. Your local progress is already safe."
                    : "Cloud sync is not configured in this build"}
            </Txt>
          </View>
          <Button
            title={user ? "Manage" : "Sign in"}
            size="sm"
            variant="secondary"
            onPress={() => router.push("/account")}
          />
        </View>
      </Card>

      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 13 }}>
          <View
            style={{
              width: 58,
              height: 58,
              borderRadius: 20,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: alpha(palette.brand, 0.13),
              borderWidth: 1,
              borderColor: alpha(palette.brand, 0.25),
            }}
          >
            <Txt variant="display" style={{ color: palette.brand, fontSize: 24 }}>
              {(progress.name || "L").slice(0, 1).toUpperCase()}
            </Txt>
          </View>
          <View style={{ flex: 1 }}>
            <TextInput
              value={name}
              onChangeText={setName}
              onBlur={() => updateName(name)}
              onSubmitEditing={() => updateName(name)}
              placeholder="Your name"
              placeholderTextColor={palette.faint}
              style={{
                color: palette.fg,
                fontFamily: font.display,
                fontSize: 23,
                padding: 0,
              }}
              returnKeyType="done"
              maxLength={40}
            />
            <Txt variant="small" color={palette.muted} style={{ marginTop: 2 }}>
              {level.title} · Level {level.level} · {progress.xp.toLocaleString()} XP
            </Txt>
          </View>
          <Feather name="edit-3" size={15} color={palette.faint} />
        </View>

        <ProgressBar value={level.progress} height={6} style={{ marginTop: 15 }} />
        <Txt variant="small" color={palette.faint} style={{ marginTop: 7, fontSize: 10.5 }}>
          {level.nextAt
            ? `${level.nextAt - progress.xp} XP until your next level`
            : "You have reached the highest level. World citizen."}
        </Txt>
      </Card>

      <View style={{ flexDirection: "row", gap: 9, marginTop: 12 }}>
        <StatTile icon="book-open" value={hydrated ? lessonsDone : "—"} label="Lessons done" />
        <StatTile icon="layers" value={hydrated ? wordsSeen : "—"} label="Words met" color={palette.build} />
        <StatTile icon="award" value={progress.achievements.length} label="Achievements" color={palette.warn} />
      </View>

      <SectionTitle title="Daily goal" />
      <Card>
        <Txt variant="small" color={palette.muted}>
          How much XP would you like to collect each day? Small and steady wins.
        </Txt>
        <View style={{ flexDirection: "row", gap: 7, marginTop: 12 }}>
          {GOALS.map((goal) => {
            const active = progress.goal === goal;
            return (
              <Pressable
                key={goal}
                onPress={() => updateGoal(goal)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 13,
                  alignItems: "center",
                  backgroundColor: active ? palette.fg : palette.surface2,
                  borderWidth: 1,
                  borderColor: active ? palette.fg : palette.line,
                }}
              >
                <Txt
                  variant="medium"
                  color={active ? palette.bg : palette.muted}
                  style={{ fontFamily: font.semibold, fontSize: 12 }}
                >
                  {goal}
                </Txt>
                <Txt
                  variant="small"
                  color={active ? alpha(palette.bg, 0.65) : palette.faint}
                  style={{ fontSize: 8.5 }}
                >
                  XP
                </Txt>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <SectionTitle title="Appearance" />
      <Card>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {themes.map((item) => {
            const active = theme === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setTheme(item.id)}
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                  paddingVertical: 12,
                  borderRadius: 15,
                  backgroundColor: active ? alpha(palette.brand, 0.12) : palette.surface2,
                  borderWidth: 1,
                  borderColor: active ? alpha(palette.brand, 0.35) : palette.line,
                }}
              >
                <Feather name={item.icon} size={15} color={active ? palette.brand : palette.muted} />
                <Txt
                  variant="medium"
                  color={active ? palette.brand : palette.muted}
                  style={{ fontFamily: font.semibold, fontSize: 13 }}
                >
                  {item.label}
                </Txt>
              </Pressable>
            );
          })}
        </View>
        <Txt variant="small" color={palette.faint} style={{ marginTop: 10, fontSize: 10.5 }}>
          The app follows this choice, even when your phone changes appearance.
        </Txt>
      </Card>

      <SectionTitle title="Learning" />
      <Card>
        <SettingsRow
          icon="play-circle"
          title="Autoplay audio"
          subtitle="Play listening prompts automatically"
          right={
            <Switch
              value={progress.settings.autoplay}
              onValueChange={(autoplay) => updateSettings({ autoplay })}
              trackColor={{ false: palette.surface3, true: alpha(palette.brand, 0.55) }}
              thumbColor={progress.settings.autoplay ? palette.brand : palette.muted}
            />
          }
        />
        <Divider />
        <SettingsRow
          icon="volume-2"
          title="Sound"
          subtitle="Allow spoken words and feedback"
          right={
            <Switch
              value={progress.settings.sound}
              onValueChange={(sound) => updateSettings({ sound })}
              trackColor={{ false: palette.surface3, true: alpha(palette.brand, 0.55) }}
              thumbColor={progress.settings.sound ? palette.brand : palette.muted}
            />
          }
        />
        <Divider />
        <SettingsRow
          icon="globe"
          title="Course library"
          subtitle={`${totalLessons} lessons across 13 languages`}
          right={<Chip label="Free" />}
        />
      </Card>

      <SectionTitle title="Achievements" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {ACHIEVEMENT_LIST.map((achievement) => {
          const has = unlocked.has(achievement.id);
          return (
            <View
              key={achievement.id}
              style={{
                width: "48.7%",
                flexGrow: 1,
                borderRadius: 19,
                borderWidth: 1,
                borderColor: has ? alpha(palette.brand, 0.28) : palette.line,
                backgroundColor: has ? alpha(palette.brand, 0.06) : palette.surface,
                padding: 12,
                gap: 5,
                opacity: has ? 1 : 0.62,
              }}
            >
              <Txt style={{ fontSize: 21 }}>{has ? achievement.icon : "🔒"}</Txt>
              <Txt variant="medium" style={{ fontFamily: font.semibold, fontSize: 12.5 }}>
                {achievement.title}
              </Txt>
              <Txt variant="small" color={palette.faint} style={{ fontSize: 9.5, lineHeight: 14 }}>
                {achievement.description}
              </Txt>
            </View>
          );
        })}
      </View>

      <SectionTitle title="About" />
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 11 }}>
          <View
            style={{
              width: 42,
              height: 42,
              borderRadius: 13,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: palette.brand,
            }}
          >
            <Txt variant="display" style={{ color: palette.brandInk, fontSize: 18 }}>L</Txt>
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="medium" style={{ fontFamily: font.semibold }}>Lingua</Txt>
            <Txt variant="small" color={palette.faint} style={{ fontSize: 10.5 }}>
              Version 1.0.0 · iOS & Android
            </Txt>
          </View>
          <Chip icon="wifi-off" label="Offline-first" />
        </View>
        <Txt variant="small" color={palette.muted} style={{ marginTop: 12, lineHeight: 19 }}>
          Your lessons, streak and favourites live on this device. Sign in to back them up to
          your private Supabase profile and keep the web app, iPhone and Android in step.
        </Txt>
        <Divider style={{ marginVertical: 12 }} />
        <Button
          title="Reset all progress"
          icon="trash-2"
          variant="danger"
          size="sm"
          onPress={confirmReset}
        />
      </Card>

      <Txt
        variant="small"
        color={palette.faint}
        style={{ textAlign: "center", marginTop: 26, fontSize: 10.5 }}
      >
        Made for everyday learners · lingua-two-xi.vercel.app
      </Txt>
    </Screen>
  );
}
