import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { SymbolView } from "expo-symbols";
import { COLORS } from "../constants/colors";

export default function StudentCard({
  student,
  onPress,
}) {
  const isActive = student.status === "Active";

  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
    >
      {/* Student Information */}

      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {student.name.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.studentInfo}>
          <Text style={styles.name}>
            {student.name}
          </Text>

          <Text style={styles.rollNo}>
            {student.rollNo}
          </Text>
        </View>

        {/* Account Status */}

        <View
          style={[
            styles.badge,
            {
              backgroundColor: isActive
                ? "#F0FDF4"
                : "#FEF2F2",
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              {
                color: isActive
                  ? COLORS.resolved
                  : COLORS.danger,
              },
            ]}
          >
            {student.status}
          </Text>
        </View>
      </View>

      {/* Department */}

      <View style={styles.departmentRow}>
        <SymbolView
          name={{
            ios: "graduationcap",
            android: "school",
            web: "school",
          }}
          size={20}
          tintColor={COLORS.muted}
        />

        <Text style={styles.department}>
          {student.department}
        </Text>
      </View>

      {/* Card Footer */}

      <View style={styles.footer}>
        <Text style={styles.semester}>
          Semester {student.semester}
        </Text>

        <View style={styles.detailsButton}>
          <Text style={styles.detailsText}>
            View Details
          </Text>

          <SymbolView
            name={{
              ios: "chevron.right",
              android: "chevron_right",
              web: "chevron_right",
            }}
            size={20}
            tintColor={COLORS.secondary}
          />
        </View>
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
    gap: 14,
    elevation: 2,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E0F2F1",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: COLORS.secondary,
    fontSize: 22,
    fontWeight: "bold",
  },

  studentInfo: {
    flex: 1,
    gap: 5,
  },

  name: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: "bold",
  },

  rollNo: {
    color: COLORS.muted,
    fontSize: 12,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },

  departmentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  department: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 14,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },

  semester: {
    color: COLORS.muted,
    fontSize: 13,
  },

  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  detailsText: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: "600",
  },
});