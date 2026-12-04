import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";

export default function StatusBadge({ status }) {
  const statusColors = {
    Pending: {
      text: COLORS.pending,
      background: "#FFF7ED",
    },
    "In Progress": {
      text: COLORS.inProgress,
      background: "#EFF6FF",
    },
    Resolved: {
      text: COLORS.resolved,
      background: "#F0FDF4",
    },
  };

  const color = statusColors[status] || statusColors.Pending;

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: color.background },
      ]}
    >
      <Text style={[styles.text, { color: color.text }]}>
        {status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});