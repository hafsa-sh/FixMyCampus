import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../../constants/colors";

export default function ManageStudents() {
  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>
          Manage Students
        </Text>

        <Text style={styles.subtitle}>
          Manage authorized student accounts.
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.message}>
          Student Management Module
        </Text>

        <Text style={styles.description}>
          Coming Soon
        </Text>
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
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    gap: 10,
  },

  message: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },

  description: {
    color: COLORS.muted,
    fontSize: 15,
  },
});