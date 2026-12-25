import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Redirect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";
import { COLORS } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";

export default function LoginScreen() {
  const router = useRouter();
  const { login, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  function showAlert(title, message) {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  }

  async function handleLogin() {
    if (isLoggingIn) return;

    if (!email.trim() || !password.trim()) {
      showAlert("Error", "Please fill all fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      showAlert("Error", "Please enter a valid email.");
      return;
    }

    setIsLoggingIn(true);

    try {
      const result = await login(email, password);

      if (!result.success) {
        showAlert("Login Failed", result.message);
        return;
      }

      if (
        result.role !== "student" &&
        result.role !== "admin"
      ) {
        showAlert("Error", "Invalid account role.");
      }
    } catch {
      showAlert(
        "Login Failed",
        "Something went wrong. Please try again."
      );
    } finally {
      setIsLoggingIn(false);
    }
  }

  if (user?.status === "Active") {
    if (user.role === "student") {
      return <Redirect href="/student/home" />;
    }

    if (user.role === "admin") {
      return <Redirect href="/admin/dashboard" />;
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <ImageBackground
            source={require("../../../assets/images/campus.jpg")}
            style={styles.header}
            resizeMode="cover"
          >
            <View style={styles.overlay}>
              <Pressable
                onPress={() => router.back()}
                disabled={isLoggingIn}
              >
                <Text style={styles.back}>← Back</Text>
              </Pressable>

              <Text style={styles.brand}>FixMyCampus</Text>

              <Text style={styles.tagline}>
                Report. Track. Improve.
              </Text>
            </View>
          </ImageBackground>

          <View style={styles.form}>
            <Text style={styles.title}>Welcome Back</Text>

            <Text style={styles.subtitle}>
              Sign in to your campus account.
            </Text>

            <CustomInput
              label="University Email"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />

            <CustomInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />

            <Pressable
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.showPassword}>
                {showPassword
                  ? "Hide Password"
                  : "Show Password"}
              </Text>
            </Pressable>

            {isLoggingIn ? (
              <View style={styles.loadingButton}>
                <ActivityIndicator
                  size="small"
                  color={COLORS.white}
                />

                <Text style={styles.loadingText}>
                  Signing In...
                </Text>
              </View>
            ) : (
              <CustomButton
                title="Sign In"
                onPress={handleLogin}
              />
            )}

            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>
                Need account access?
              </Text>

              <Text style={styles.infoText}>
                Contact the campus administrator to obtain
                your login credentials.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },
  header: {
    height: 230,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(8, 30, 40, 0.55)",
    justifyContent: "center",
    padding: 25,
  },
  back: {
    color: COLORS.white,
    fontSize: 15,
    marginBottom: 25,
  },
  brand: {
    fontSize: 32,
    fontWeight: "bold",
    color: COLORS.white,
  },
  tagline: {
    fontSize: 16,
    color: "#E2E8F0",
    marginTop: 8,
  },
  form: {
    padding: 25,
    paddingTop: 30,
    paddingBottom: 40,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    marginTop: -25,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.muted,
    marginTop: 8,
    marginBottom: 30,
  },
  showPassword: {
    color: COLORS.secondary,
    textAlign: "right",
    marginBottom: 22,
    fontWeight: "500",
  },
  loadingButton: {
    backgroundColor: COLORS.secondary,
    padding: 15,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    opacity: 0.8,
  },
  loadingText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  infoBox: {
    backgroundColor: COLORS.background,
    padding: 15,
    borderRadius: 10,
    marginTop: 30,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.primary,
    marginBottom: 5,
  },
  infoText: {
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 20,
  },
});