import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";

export default function StatsCard({ title, count, color }) {
  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <Text style={[styles.count, { color }]}>
        {count}
      </Text>

      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 10,
    borderLeftWidth: 4,
    gap: 6,
    elevation: 2,
  },
  count: {
    fontSize: 30,
    fontWeight: "bold",
  },
  title: {
    fontSize: 13,
    color: COLORS.muted,
  },
});