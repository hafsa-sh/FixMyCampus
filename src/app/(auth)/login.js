import { useState } from "react";
import {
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

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";
import { COLORS } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill all fields.");
      return;
    }

    const role = login(email, password);

    if (role === "student") {
      router.replace("/student/home");
    } else if (role === "admin") {
      router.replace("/admin/dashboard");
    } else {
      Alert.alert("Login Failed", "Invalid email or password.");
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
            <Pressable onPress={() => router.back()}>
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
              {showPassword ? "Hide Password" : "Show Password"}
            </Text>
          </Pressable>

          <CustomButton
            title="Sign In"
            onPress={handleLogin}
          />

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