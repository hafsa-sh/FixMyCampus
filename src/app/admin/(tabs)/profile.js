import {
    Alert,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import CustomButton from "../../../components/CustomButton";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";

export default function AdminProfile() {
  const router = useRouter();
  const { user, logout } = useAuth();

  function handleLogout() {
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
          onPress: () => {
            logout();
            router.replace("/login");
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>
          Admin Profile
        </Text>

        <Text style={styles.subtitle}>
          Manage your administrator account.
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase()}
            </Text>
          </View>

          <Text style={styles.name}>
            {user?.name}
          </Text>

          <Text style={styles.email}>
            {user?.email}
          </Text>

          <Text style={styles.role}>
            Administrator
          </Text>
        </View>

        <CustomButton
          title="Logout"
          onPress={handleLogout}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },

  header: {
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

  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    gap: 20,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    gap: 12,
    elevation: 2,
  },

  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.secondary,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "bold",
  },

  name: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: "bold",
  },

  email: {
    color: COLORS.muted,
    fontSize: 15,
  },

  role: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: "600",
  },
});