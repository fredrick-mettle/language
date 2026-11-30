import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState, type ComponentProps } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { font } from "@/src/fonts";
import { useProgress, type SyncState } from "@/src/progress-store";
import { alpha, useTheme } from "@/src/theme";
import { Button, Card, Chip, IconButton, PageHeader, Txt } from "@/src/ui";

const STATUS: Record<SyncState, { label: string; icon: "cloud" | "refresh-cw" | "check" | "alert-triangle" }> = {
  guest: { label: "On this device", icon: "cloud" },
  syncing: { label: "Syncing…", icon: "refresh-cw" },
  synced: { label: "Synced", icon: "check" },
  error: { label: "Sync error", icon: "alert-triangle" },
};

export default function AccountScreen() {
  const { palette } = useTheme();
  const router = useRouter();
  const {
    user,
    cloud,
    authLoading,
    syncState,
    syncError,
    signIn,
    signUp,
    signOut,
    syncNow,
  } = useProgress();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setNotice(null);
    if (!email.trim() || !email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Passwords need at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        const result = await signUp(email, password, name);
        if (result.needsConfirmation) {
          setNotice("Check your inbox to confirm your email, then sign in.");
          setMode("signin");
          setPassword("");
        }
      } else {
        await signIn(email, password);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const status = STATUS[syncState];
  const statusColor =
    syncState === "error"
      ? palette.bad
      : syncState === "synced"
        ? palette.good
        : syncState === "syncing"
          ? palette.warn
          : palette.muted;

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: palette.bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 8,
            }}
          >
            <IconButton icon="x" label="Close account screen" onPress={() => router.back()} />
            <Chip icon="shield" label="Private by default" />
          </View>

          <PageHeader
            eyebrow="Cloud sync · optional"
            title={user ? "Your account" : "Keep every device in step"}
            subtitle={
              user
                ? "Your lessons, streak and favourites are backed up to your private profile."
                : "Lingua works completely offline. Sign in only if you want the same progress on another phone or the web app."
            }
          />

          {!cloud ? (
            <Card>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Feather name="cloud-off" size={16} color={palette.warn} />
                <Txt variant="medium" style={{ fontFamily: font.semibold }}>
                  Cloud sync is not configured
                </Txt>
              </View>
              <Txt variant="small" color={palette.muted} style={{ marginTop: 8, lineHeight: 20 }}>
                This build has no Supabase URL or anon key. Learning still works perfectly and
                is saved on this device. Add `EXPO_PUBLIC_SUPABASE_URL` and
                `EXPO_PUBLIC_SUPABASE_ANON_KEY` to enable accounts, then rebuild the app.
              </Txt>
            </Card>
          ) : authLoading && !user ? (
            <Card style={{ alignItems: "center", paddingVertical: 30 }}>
              <ActivityIndicator color={palette.brand} />
              <Txt variant="small" color={palette.muted} style={{ marginTop: 10 }}>
                Looking for a saved session…
              </Txt>
            </Card>
          ) : user ? (
            <>
              <Card>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <View
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 18,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: palette.brand,
                    }}
                  >
                    <Txt
                      variant="display"
                      style={{ color: palette.brandInk, fontSize: 22 }}
                    >
                      {(user.email ?? "?").slice(0, 1).toUpperCase()}
                    </Txt>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Txt variant="medium" numberOfLines={1} style={{ fontFamily: font.semibold }}>
                      {user.email}
                    </Txt>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 }}>
                      <Feather name={status.icon} size={11} color={statusColor} />
                      <Txt variant="small" color={statusColor} style={{ fontSize: 10.5 }}>
                        {status.label}
                      </Txt>
                    </View>
                  </View>
                  <Chip
                    icon={syncState === "error" ? "alert-triangle" : "check-circle"}
                    label={
                      syncState === "error"
                        ? "Local only"
                        : syncState === "syncing"
                          ? "Syncing"
                          : "Backed up"
                    }
                    color={syncState === "error" ? palette.bad : undefined}
                  />
                </View>

                {syncError ? (
                  <View
                    style={{
                      marginTop: 13,
                      padding: 11,
                      borderRadius: 14,
                      backgroundColor: alpha(palette.bad, 0.08),
                      borderWidth: 1,
                      borderColor: alpha(palette.bad, 0.25),
                    }}
                  >
                    <Txt variant="small" color={palette.bad} style={{ fontSize: 11, lineHeight: 17 }}>
                      {syncError}
                    </Txt>
                  </View>
                ) : null}

                <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
                  <Button
                    title={syncState === "syncing" ? "Syncing…" : "Sync now"}
                    icon="refresh-cw"
                    size="sm"
                    variant="secondary"
                    disabled={syncState === "syncing"}
                    onPress={() => void syncNow()}
                    style={{ flex: 1 }}
                  />
                  <Button
                    title="Sign out"
                    icon="log-out"
                    size="sm"
                    variant="ghost"
                    onPress={() => void signOut()}
                    style={{ flex: 1 }}
                  />
                </View>
              </Card>

              <Card style={{ marginTop: 12 }}>
                <Txt variant="label" color={palette.faint} style={{ fontSize: 9.5 }}>
                  How sync works
                </Txt>
                <Txt variant="small" color={palette.muted} style={{ marginTop: 8, lineHeight: 21 }}>
                  Your progress stays on this device first. When you are online it is merged
                  with the copy in your private Supabase profile using the same rule as the web
                  app: keep the best score, the union of cards and favourites, and the latest
                  streak.
                </Txt>
                <Txt variant="small" color={palette.faint} style={{ marginTop: 8, lineHeight: 19, fontSize: 11 }}>
                  Signing out keeps your local progress. It only stops future cloud saves.
                </Txt>
              </Card>
            </>
          ) : (
            <>
              <View
                style={{
                  flexDirection: "row",
                  padding: 4,
                  borderRadius: 15,
                  backgroundColor: palette.surface2,
                  borderWidth: 1,
                  borderColor: palette.line,
                }}
              >
                {(["signin", "signup"] as const).map((item) => {
                  const active = mode === item;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => {
                        setMode(item);
                        setError(null);
                        setNotice(null);
                      }}
                      style={{
                        flex: 1,
                        paddingVertical: 10,
                        borderRadius: 11,
                        alignItems: "center",
                        backgroundColor: active ? palette.surface : "transparent",
                      }}
                    >
                      <Txt
                        variant="medium"
                        color={active ? palette.fg : palette.muted}
                        style={{ fontFamily: font.semibold, fontSize: 12.5 }}
                      >
                        {item === "signin" ? "Sign in" : "Create account"}
                      </Txt>
                    </Pressable>
                  );
                })}
              </View>

              <Card style={{ marginTop: 12 }}>
                {mode === "signup" ? (
                  <Field
                    label="Name (optional)"
                    value={name}
                    onChangeText={setName}
                    placeholder="What should we call you?"
                    autoCapitalize="words"
                    textContentType="name"
                  />
                ) : null}
                <Field
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="emailAddress"
                />
                <Field
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="At least 6 characters"
                  secureTextEntry
                  autoCapitalize="none"
                  textContentType={mode === "signup" ? "newPassword" : "password"}
                  style={{ marginTop: 11 }}
                />

                {error ? (
                  <View
                    style={{
                      marginTop: 11,
                      padding: 10,
                      borderRadius: 13,
                      backgroundColor: alpha(palette.bad, 0.08),
                      borderWidth: 1,
                      borderColor: alpha(palette.bad, 0.25),
                    }}
                  >
                    <Txt variant="small" color={palette.bad} style={{ fontSize: 11, lineHeight: 17 }}>
                      {error}
                    </Txt>
                  </View>
                ) : null}
                {notice ? (
                  <View
                    style={{
                      marginTop: 11,
                      padding: 10,
                      borderRadius: 13,
                      backgroundColor: alpha(palette.good, 0.08),
                      borderWidth: 1,
                      borderColor: alpha(palette.good, 0.25),
                    }}
                  >
                    <Txt variant="small" color={palette.good} style={{ fontSize: 11, lineHeight: 17 }}>
                      {notice}
                    </Txt>
                  </View>
                ) : null}

                <Button
                  title={
                    busy
                      ? "Please wait…"
                      : mode === "signup"
                        ? "Create account"
                        : "Sign in"
                  }
                  icon={mode === "signup" ? "user-plus" : "log-in"}
                  onPress={() => void submit()}
                  disabled={busy}
                  fullWidth
                  style={{ marginTop: 15 }}
                />
              </Card>

              <Txt
                variant="small"
                color={palette.faint}
                style={{ textAlign: "center", marginTop: 14, fontSize: 10.5, lineHeight: 17 }}
              >
                Your email is used only for sign-in. Progress is stored in a private row that
                only your account can read or write.
              </Txt>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({
  label,
  style,
  ...props
}: ComponentProps<typeof TextInput> & { label: string }) {
  const { palette } = useTheme();
  return (
    <View style={[{ marginTop: 2 }, style]}>
      <Txt variant="label" color={palette.faint} style={{ fontSize: 9.5, marginBottom: 6 }}>
        {label}
      </Txt>
      <TextInput
        placeholderTextColor={palette.faint}
        {...props}
        style={{
          height: 48,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: palette.line,
          backgroundColor: palette.surface2,
          paddingHorizontal: 13,
          color: palette.fg,
          fontFamily: font.body,
          fontSize: 14.5,
        }}
      />
    </View>
  );
}
