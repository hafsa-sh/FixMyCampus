import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Redirect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "../components/CustomButton";
import { COLORS } from "../constants/colors";
import { useAuth } from "../context/AuthContext";

export default function WelcomeScreen() {
  const router = useRouter();
  const { user } = useAuth();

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

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.imageContainer}>
          <Image
            source={require("../../assets/images/campus.png")}
            style={styles.image}
            resizeMode="cover"
            accessible={true}
            accessibilityLabel="University campus building"
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.brand}>
            FixMyCampus
          </Text>

          <Text style={styles.label}>
            CAMPUS ISSUE REPORTER
          </Text>

          <Text
            style={styles.title}
            accessibilityRole="header"
          >
            Building a better campus, together.
          </Text>

          <Text style={styles.description}>
            Report campus issues, track their progress
            and contribute to a better learning environment.
          </Text>

          <View style={styles.bottom}>
            <CustomButton
              title="Get Started"
              onPress={() => router.push("/login")}
            />

            <Text style={styles.footer}>
              For authorized university members
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },

  scrollContent: {
    flexGrow: 1,
  },

  imageContainer: {
    flex: 1,
    minHeight: 230,
  },

  image: {
    width: "100%",
    height: "100%",
  },

  content: {
    backgroundColor: COLORS.dark,
    padding: 25,
    gap: 15,
  },

  brand: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: "bold",
  },

  label: {
    color: "#99F6E4",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 2,
  },

  title: {
    color: COLORS.white,
    fontSize: 32,
    fontWeight: "bold",
    lineHeight: 39,
  },

  description: {
    color: "#CBD5E1",
    fontSize: 15,
    lineHeight: 23,
  },

  bottom: {
    marginTop: 12,
    gap: 15,
  },

  footer: {
    color: "#CBD5E1",
    fontSize: 12,
    textAlign: "center",
  },
});