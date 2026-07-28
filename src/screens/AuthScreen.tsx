import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { Shield, Swords } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { demoUser } from "@/constants/mockData";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { isFirebaseConfigured } from "@/firebase/config";
import { registerWithEmail, signInWithEmail, signInWithGoogleIdToken } from "@/firebase/authService";
import { useAppStore } from "@/state/useAppStore";

WebBrowser.maybeCompleteAuthSession();

export function AuthScreen() {
  const setUser = useAppStore((state) => state.setUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID
  });

  useEffect(() => {
    if (response?.type === "success" && response.authentication?.idToken) {
      signInWithGoogleIdToken(response.authentication.idToken).catch((error) => {
        Alert.alert("Google sign in failed", error.message);
      });
    }
  }, [response]);

  const handleEmail = async () => {
    setLoading(true);

    try {
      if (!isFirebaseConfigured) {
        setUser(demoUser);
        return;
      }

      const user = isRegistering
        ? await registerWithEmail(email, password, username || "Runner")
        : await signInWithEmail(email, password);

      setUser({
        ...demoUser,
        uid: user.uid,
        email: user.email ?? email,
        username: (user.displayName ?? username) || "Runner"
      });
    } catch (error) {
      Alert.alert("Authentication failed", error instanceof Error ? error.message : "Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.content}>
        <View style={styles.brandMark}>
          <Swords color={colors.background} size={36} />
        </View>
        <View style={styles.header}>
          <Text style={styles.kicker}>GroundWar</Text>
          <Text style={styles.title}>Run. Claim. Defend.</Text>
        </View>

        <View style={styles.form}>
          {isRegistering ? (
            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder="Username"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="words"
              style={styles.input}
            />
          ) : null}
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            style={styles.input}
          />

          <AppButton
            label={isRegistering ? "Create account" : "Sign in"}
            loading={loading}
            onPress={handleEmail}
            icon={<Shield color={colors.background} size={18} />}
          />
          <AppButton
            label="Continue with Google"
            variant="ghost"
            disabled={!request}
            onPress={() => promptAsync()}
          />
          <AppButton
            label={isRegistering ? "Use existing account" : "Create new account"}
            variant="ghost"
            onPress={() => setIsRegistering((value) => !value)}
          />
          {!isFirebaseConfigured ? (
            <Text style={styles.demoText}>Firebase keys are empty, so this build opens in demo mode until .env is configured.</Text>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.xl,
    gap: spacing.xl
  },
  brandMark: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center"
  },
  header: {
    gap: spacing.xs
  },
  kicker: {
    ...typography.label,
    color: colors.accent,
    fontSize: 13
  },
  title: {
    ...typography.display,
    color: colors.text,
    fontSize: 40,
    lineHeight: 45
  },
  form: {
    gap: spacing.md
  },
  input: {
    ...typography.body,
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.md,
    fontSize: 15
  },
  demoText: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17
  }
});
