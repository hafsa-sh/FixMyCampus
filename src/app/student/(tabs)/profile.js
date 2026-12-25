import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";

export default function StudentProfile() {
  const { user, logout } = useAuth();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const details = [
    {
      label: "Full Name",
      value: user?.name,
    },
    {
      label: "Email Address",
      value: user?.email,
    },
    {
      label: "Roll Number",
      value: user?.roll_no,
    },
    {
      label: "Department",
      value: user?.department,
    },
    {
      label: "Semester",
      value: user?.semester,
    },
    {
      label: "Account Role",
      value: "Student",
    },
  ];

  async function performLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logout();
    } catch {
      if (Platform.OS === "web") {
        window.alert("Unable to logout. Please try again.");
      } else {
        Alert.alert(
          "Logout Failed",
          "Unable to logout. Please try again."
        );
      }
    } finally {
      setIsLoggingOut(false);
    }
  }

  function handleLogout() {
    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Are you sure you want to logout?"
      );

      if (confirmed) {
        performLogout();
      }

      return;
    }

    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: performLogout,
        },
      ]
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={styles.header}>
          <Text style={styles.title}>
            My Profile
          </Text>

          <Text style={styles.subtitle}>
            Manage your account information.
          </Text>

          <View style={styles.profile}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.name?.charAt(0).toUpperCase()}
              </Text>
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.name}>
                {user?.name}
              </Text>

              <Text style={styles.role}>
                Authorized Student
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.card}>
            <Text style={styles.heading}>
              Account Information
            </Text>

            {details.map((item) => (
              <View
                key={item.label}
                style={styles.detail}
              >
                <Text style={styles.label}>
                  {item.label}
                </Text>

                <Text style={styles.value}>
                  {item.value ?? "Not available"}
                </Text>
              </View>
            ))}

            <View style={styles.statusRow}>
              <Text style={styles.label}>
                Account Status
              </Text>

              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>
                  {user?.status}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>
              Need Account Assistance?
            </Text>

            <Text style={styles.infoText}>
              Contact the campus administrator to
              update your account information.
            </Text>
          </View>

          <Pressable
            style={[
              styles.logoutButton,
              isLoggingOut && { opacity: 0.6 },
            ]}
            onPress={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut && (
              <ActivityIndicator
                size="small"
                color={COLORS.danger}
              />
            )}

            <Text style={styles.logoutText}>
              {isLoggingOut ? "Logging Out..." : "Logout"}
            </Text>
          </Pressable>

          <View style={styles.footer}>
            <Text style={styles.brand}>
              FixMyCampus
            </Text>

            <Text style={styles.version}>
              Version 1.0.0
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

  header: {
    backgroundColor: COLORS.dark,
    padding: 20,
    gap: 6,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: COLORS.white,
  },

  subtitle: {
    fontSize: 14,
    color: "#CBD5E1",
  },

  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 14,
  },

  profileInfo: {
    flex: 1,
    gap: 5,
  },

  avatar: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: "bold",
  },

  name: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "bold",
  },

  role: {
    color: "#CBD5E1",
    fontSize: 13,
  },

  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 16,
    gap: 14,
  },

  card: {
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 12,
    elevation: 2,
  },

  heading: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 8,
  },

  detail: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 5,
  },

  label: {
    color: COLORS.muted,
    fontSize: 13,
  },

  value: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "500",
  },

  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 14,
  },

  statusBadge: {
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },

  statusText: {
    color: COLORS.resolved,
    fontWeight: "600",
    fontSize: 13,
  },

  infoBox: {
    backgroundColor: "#E0F2F1",
    padding: 14,
    borderRadius: 10,
    gap: 6,
  },

  infoTitle: {
    color: COLORS.primary,
    fontWeight: "bold",
    fontSize: 15,
  },

  infoText: {
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 20,
  },

  logoutButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.danger,
    padding: 14,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  logoutText: {
    color: COLORS.danger,
    fontSize: 16,
    fontWeight: "bold",
  },

  footer: {
    alignItems: "center",
    paddingVertical: 8,
    gap: 5,
  },

  brand: {
    color: COLORS.primary,
    fontWeight: "bold",
    fontSize: 15,
  },

  version: {
    color: COLORS.muted,
    fontSize: 12,
  },
});