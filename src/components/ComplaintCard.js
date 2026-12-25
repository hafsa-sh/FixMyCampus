import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";
import StatusBadge from "./StatusBadge";

export default function ComplaintCard({ complaint, onPress }) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.topRow}>
        <Text style={styles.id}>
          {complaint.complaintNo ?? complaint.id}
        </Text>

        <StatusBadge status={complaint.status} />
      </View>

      <Text style={styles.title}>
        {complaint.title}
      </Text>

      <Text style={styles.location}>
        {complaint.building} - {complaint.location}
      </Text>

      <View style={styles.bottomRow}>
        <Text style={styles.date}>{complaint.date}</Text>

        <Text style={styles.link}>View Details →</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 10,
    elevation: 2,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  id: {
    color: COLORS.muted,
    fontSize: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: COLORS.text,
  },
  location: {
    fontSize: 13,
    color: COLORS.muted,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
  },
  date: {
    fontSize: 12,
    color: COLORS.muted,
  },
  link: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: "600",
  },
});