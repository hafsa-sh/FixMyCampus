import { useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import ComplaintCard from "../../../components/ComplaintCard";
import StatsCard from "../../../components/StatsCard";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import { complaints } from "../../../data/complaints";

const filters = [
  "All",
  "Pending",
  "In Progress",
  "Resolved",
];

export default function MyComplaints() {
  const router = useRouter();
  const { user } = useAuth();

  const [selectedStatus, setSelectedStatus] = useState("All");

  const myComplaints = complaints.filter(
    (item) => item.studentId === user?.id
  );

  const pending = myComplaints.filter(
    (item) => item.status === "Pending"
  ).length;

  const inProgress = myComplaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolved = myComplaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  const filteredComplaints = myComplaints.filter(
    (item) =>
      selectedStatus === "All" ||
      item.status === selectedStatus
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>My Complaints</Text>

        <Text style={styles.subtitle}>
          Track your submitted campus issues.
        </Text>
      </View>

      <FlatList
        style={styles.list}
        data={filteredComplaints}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <View style={styles.statsRow}>
              <StatsCard
                title="Pending"
                count={pending}
                color={COLORS.pending}
              />

              <StatsCard
                title="In Progress"
                count={inProgress}
                color={COLORS.inProgress}
              />

              <StatsCard
                title="Resolved"
                count={resolved}
                color={COLORS.resolved}
              />
            </View>

            <View style={styles.filters}>
              {filters.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setSelectedStatus(item)}
                  style={[
                    styles.filter,
                    selectedStatus === item &&
                      styles.activeFilter,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      selectedStatus === item &&
                        styles.activeText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.resultCount}>
              {filteredComplaints.length} complaints found
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ComplaintCard
            complaint={item}
            onPress={() =>
              router.push(`/student/complaint/${item.id}`)
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>
              No Complaints Found
            </Text>

            <Text style={styles.emptyText}>
              No complaints match the selected status.
            </Text>

            <Pressable
              onPress={() => router.navigate("/student/report")}
            >
              <Text style={styles.reportLink}>
                Report a New Issue
              </Text>
            </Pressable>
          </View>
        }
      />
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
    padding: 24,
    gap: 8,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.white,
  },

  subtitle: {
    fontSize: 14,
    color: "#CBD5E1",
  },

  list: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 25,
  },

  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 22,
  },

  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 18,
  },

  filter: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  activeFilter: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },

  filterText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "500",
  },

  activeText: {
    color: COLORS.white,
  },

  resultCount: {
    color: COLORS.muted,
    fontSize: 13,
    marginBottom: 15,
  },

  emptyBox: {
    backgroundColor: COLORS.white,
    padding: 25,
    borderRadius: 12,
    alignItems: "center",
    gap: 12,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.primary,
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
  },

  reportLink: {
    color: COLORS.secondary,
    fontWeight: "600",
    marginTop: 8,
  },
});