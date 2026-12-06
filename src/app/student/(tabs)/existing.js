import { useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import ComplaintCard from "../../../components/ComplaintCard";
import { COLORS } from "../../../constants/colors";
import { complaints } from "../../../data/complaints";

const filters = [
  "All",
  "Pending",
  "In Progress",
  "Resolved",
];

export default function ExistingReports() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const filteredComplaints = complaints.filter((item) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.building.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.id.toLowerCase().includes(query);

    const matchesStatus =
      selectedStatus === "All" ||
      item.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Existing Reports</Text>

        <Text style={styles.subtitle}>
          Explore reported campus issues.
        </Text>
      </View>

      <FlatList
        style={styles.list}
        data={filteredComplaints}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>
                Avoid Duplicate Reports
              </Text>

              <Text style={styles.infoText}>
                Check existing issues before submitting
                a new complaint.
              </Text>
            </View>

            <TextInput
              style={styles.searchInput}
              placeholder="Search campus issues..."
              placeholderTextColor={COLORS.muted}
              value={search}
              onChangeText={setSearch}
            />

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
              {filteredComplaints.length} reports found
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
              No Reports Found
            </Text>

            <Text style={styles.emptyText}>
              Try a different search or status filter.
            </Text>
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

  infoBox: {
    backgroundColor: "#E0F2F1",
    padding: 15,
    borderRadius: 10,
    marginBottom: 18,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.secondary,
  },

  infoTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: COLORS.primary,
    marginBottom: 6,
  },

  infoText: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 20,
  },

  searchInput: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 15,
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
    padding: 30,
    borderRadius: 12,
    alignItems: "center",
    gap: 10,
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
});