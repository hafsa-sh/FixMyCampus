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

import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import ProfileAvatar from "../../../components/ProfileAvatar";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";


export default function AdminProfile() {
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
      label: "Administrator ID",
      value: user?.id,
    },
    {
      label: "Account Role",
      value: "Administrator",
    },
  ];

  const permissions = [
    "Monitor campus complaints",
    "Update complaint status",
    "Verify maintenance responses",
    "Register authorized students",
    "View student information",
    "Manage student account status",
  ];


  // Perform account logout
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


  // Confirm before logging out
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
        contentContainerStyle={styles.scrollContent}
      >

        {/* Profile Header */}

        <View style={styles.header}>
          <Text
            style={styles.title}
            accessibilityRole="header"
          >
            Admin Profile
          </Text>

          <Text style={styles.subtitle}>
            Manage your administrator account.
          </Text>

          <View style={styles.profileRow}>

            <ProfileAvatar
              key={user?.id}
              size={88}
            />

            <View style={styles.profileInfo}>
              <Text style={styles.name}>
                {user?.name}
              </Text>

              <Text style={styles.role}>
                Campus Administrator
              </Text>
            </View>

          </View>
        </View>


        {/* Profile Content */}

        <View style={styles.content}>

          {/* Account Information */}

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <SymbolView
                name={{
                  ios: "person.crop.circle",
                  android: "account_circle",
                  web: "account_circle",
                }}
                size={24}
                tintColor={COLORS.primary}
              />

              <Text
                style={styles.heading}
                accessibilityRole="header"
              >
                Account Information
              </Text>
            </View>

            {details.map((item) => (
              <View
                key={item.label}
                style={styles.detailRow}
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
                <View style={styles.statusDot} />

                <Text style={styles.statusText}>
                  {user?.status}
                </Text>
              </View>
            </View>
          </View>


          {/* Administrator Permissions */}

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <SymbolView
                name={{
                  ios: "checkmark.shield",
                  android: "verified_user",
                  web: "verified_user",
                }}
                size={24}
                tintColor={COLORS.primary}
              />

              <Text
                style={styles.heading}
                accessibilityRole="header"
              >
                Admin Permissions
              </Text>
            </View>

            {permissions.map((permission) => (
              <View
                key={permission}
                style={styles.permissionRow}
              >
                <SymbolView
                  name={{
                    ios: "checkmark.circle.fill",
                    android: "check_circle",
                    web: "check_circle",
                  }}
                  size={20}
                  tintColor={COLORS.secondary}
                />

                <Text style={styles.permissionText}>
                  {permission}
                </Text>
              </View>
            ))}
          </View>


          {/* Account Security */}

          <View style={styles.infoBox}>
            <View style={styles.cardHeader}>
              <SymbolView
                name={{
                  ios: "lock.shield",
                  android: "security",
                  web: "security",
                }}
                size={24}
                tintColor={COLORS.primary}
              />

              <Text style={styles.infoTitle}>
                Account Security
              </Text>
            </View>

            <Text style={styles.infoText}>
              Your administrator account provides
              access to student records and campus
              complaint management. Keep your login
              credentials secure.
            </Text>
          </View>


          {/* Logout Button */}

          <Pressable
            style={[
              styles.logoutButton,
              isLoggingOut && styles.disabledButton,
            ]}
            onPress={handleLogout}
            disabled={isLoggingOut}
            accessibilityRole="button"
            accessibilityLabel="Logout"
            accessibilityHint="Signs you out of your administrator account after confirmation"
            accessibilityState={{
              disabled: isLoggingOut,
              busy: isLoggingOut,
            }}
          >
            {isLoggingOut ? (
              <ActivityIndicator
                size="small"
                color={COLORS.danger}
              />
            ) : (
              <SymbolView
                name={{
                  ios: "rectangle.portrait.and.arrow.right",
                  android: "logout",
                  web: "logout",
                }}
                size={23}
                tintColor={COLORS.danger}
              />
            )}

            <Text style={styles.logoutText}>
              {isLoggingOut
                ? "Logging Out..."
                : "Logout"}
            </Text>
          </Pressable>


          {/* Application Footer */}

          <View style={styles.footer}>
            <Text style={styles.footerTitle}>
              FixMyCampus
            </Text>

            <Text style={styles.footerText}>
              Version 1.0.0
            </Text>

            <Text style={styles.footerText}>
              Campus Issue Reporter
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

  header: {
    backgroundColor: COLORS.dark,
    padding: 20,
    gap: 8,
  },

  title: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#CBD5E1",
    fontSize: 14,
  },

  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingVertical: 18,
  },

  profileInfo: {
    flex: 1,
    gap: 5,
  },

  name: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "bold",
  },

  role: {
    color: "#5EEAD4",
    fontSize: 14,
    fontWeight: "500",
  },

  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 16,
    paddingBottom: 25,
    gap: 16,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 18,
    elevation: 2,
    gap: 12,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  heading: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "bold",
  },

  detailRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 6,
  },

  label: {
    color: COLORS.muted,
    fontSize: 13,
  },

  value: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "500",
  },

  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 5,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    gap: 6,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.resolved,
  },

  statusText: {
    color: COLORS.resolved,
    fontSize: 12,
    fontWeight: "600",
  },

  permissionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 5,
  },

  permissionText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 21,
  },

  infoBox: {
    backgroundColor: "#E0F2F1",
    padding: 16,
    borderRadius: 12,
    gap: 10,
  },

  infoTitle: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "bold",
  },

  infoText: {
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 21,
  },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: 10,
    padding: 15,
    gap: 10,
  },

  disabledButton: {
    opacity: 0.6,
  },

  logoutText: {
    color: COLORS.danger,
    fontSize: 16,
    fontWeight: "bold",
  },

  footer: {
    alignItems: "center",
    paddingVertical: 10,
    gap: 5,
  },

  footerTitle: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "bold",
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 12,
  },
});