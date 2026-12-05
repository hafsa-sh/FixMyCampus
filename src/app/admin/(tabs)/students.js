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
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "../../../constants/colors";
import { students } from "../../../data/students";

import StatsCard from "../../../components/StatsCard";
import StudentCard from "../../../components/StudentCard";

const statuses = ["All", "Active", "Inactive"];

export default function ManageStudents() {
  const router = useRouter();

  const [search, setSearch] = useState("");

  const [selectedStatus, setSelectedStatus] =
    useState("All");

  // Student statistics

  const totalStudents = students.length;

  const activeStudents = students.filter(
    (item) => item.status === "Active"
  ).length;

  const inactiveStudents = students.filter(
    (item) => item.status === "Inactive"
  ).length;

  // Search and filter students

  const filteredStudents = students.filter((item) => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      item.name.toLowerCase().includes(searchText) ||
      item.rollNo.toLowerCase().includes(searchText) ||
      item.email.toLowerCase().includes(searchText) ||
      item.department.toLowerCase().includes(searchText);

    const matchesStatus =
      selectedStatus === "All" ||
      item.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  function clearFilters() {
    setSearch("");
    setSelectedStatus("All");
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      {/* Header */}

      <View style={styles.header}>
        <Text style={styles.title}>
          Manage Students
        </Text>

        <Text style={styles.subtitle}>
          Manage authorized student accounts.
        </Text>
      </View>

      <View style={styles.content}>
        <FlatList
          data={filteredStudents}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}

          ListHeaderComponent={
            <View style={styles.listHeader}>

              {/* Student Statistics */}

              <View style={styles.statsRow}>
                <StatsCard
                  title="Total"
                  count={totalStudents}
                  color={COLORS.primary}
                />

                <StatsCard
                  title="Active"
                  count={activeStudents}
                  color={COLORS.resolved}
                />

                <StatsCard
                  title="Inactive"
                  count={inactiveStudents}
                  color={COLORS.danger}
                />
              </View>

              {/* Register Student Button */}

              <Pressable
                style={styles.registerButton}
                onPress={() =>
                  router.push("/admin/register-student")
                }
              >
                <SymbolView
                  name={{
                    ios: "person.badge.plus",
                    android: "person_add",
                    web: "person_add",
                  }}
                  size={24}
                  tintColor={COLORS.white}
                />

                <Text style={styles.registerText}>
                  Register New Student
                </Text>
              </Pressable>

              {/* Search Bar */}

              <View style={styles.searchBox}>
                <SymbolView
                  name={{
                    ios: "magnifyingglass",
                    android: "search",
                    web: "search",
                  }}
                  size={23}
                  tintColor={COLORS.muted}
                />

                <TextInput
                  style={styles.searchInput}
                  placeholder="Search name, roll no, email..."
                  placeholderTextColor={COLORS.muted}
                  value={search}
                  onChangeText={setSearch}
                  autoCapitalize="none"
                />

                {search.length > 0 && (
                  <Pressable
                    onPress={() => setSearch("")}
                  >
                    <SymbolView
                      name={{
                        ios: "xmark.circle.fill",
                        android: "cancel",
                        web: "cancel",
                      }}
                      size={22}
                      tintColor={COLORS.muted}
                    />
                  </Pressable>
                )}
              </View>

              {/* Status Filters */}

              <View style={styles.filterRow}>
                {statuses.map((status) => (
                  <Pressable
                    key={status}
                    style={[
                      styles.filterButton,
                      selectedStatus === status &&
                        styles.selectedFilter,
                    ]}
                    onPress={() =>
                      setSelectedStatus(status)
                    }
                  >
                    <Text
                      style={[
                        styles.filterText,
                        selectedStatus === status &&
                          styles.selectedFilterText,
                      ]}
                    >
                      {status}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Results Heading */}

              <View style={styles.resultsHeader}>
                <Text style={styles.heading}>
                  {selectedStatus === "All"
                    ? "All Students"
                    : `${selectedStatus} Students`}
                </Text>

                <Text style={styles.resultCount}>
                  {filteredStudents.length} results
                </Text>
              </View>

            </View>
          }

          /* Student Cards */

          renderItem={({ item }) => (
            <StudentCard
              student={item}
              onPress={() =>
                router.push(
                  `/admin/student-details/${item.id}`
                )
              }
            />
          )}

          /* Empty State */

          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <SymbolView
                name={{
                  ios: "person.crop.circle.badge.questionmark",
                  android: "person_search",
                  web: "person_search",
                }}
                size={48}
                tintColor={COLORS.muted}
              />

              <Text style={styles.emptyTitle}>
                No Students Found
              </Text>

              <Text style={styles.emptyText}>
                No students match your search or
                selected filter.
              </Text>

              <Pressable
                style={styles.clearButton}
                onPress={clearFilters}
              >
                <Text style={styles.clearText}>
                  Clear Filters
                </Text>
              </Pressable>
            </View>
          }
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
    paddingHorizontal: 16,
    overflow: "hidden",
  },

  listContent: {
    paddingTop: 16,
    paddingBottom: 20,
  },

  listHeader: {
    gap: 16,
    marginBottom: 14,
  },

  statsRow: {
    flexDirection: "row",
    gap: 8,
  },

  registerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.secondary,
    padding: 15,
    borderRadius: 10,
    gap: 10,
  },

  registerText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.text,
  },

  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  filterButton: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  selectedFilter: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },

  filterText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "600",
  },

  selectedFilterText: {
    color: COLORS.white,
  },

  resultsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  heading: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "bold",
  },

  resultCount: {
    color: COLORS.muted,
    fontSize: 12,
  },

  emptyBox: {
    backgroundColor: COLORS.white,
    padding: 25,
    borderRadius: 12,
    alignItems: "center",
    gap: 12,
  },

  emptyTitle: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: "bold",
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },

  clearButton: {
    backgroundColor: "#E0F2F1",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },

  clearText: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: "600",
  },
});