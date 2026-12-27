import { useCallback, useState } from "react";

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useFocusEffect, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import useRealtime from "../../../hooks/useRealtime";
import { getAllStudents } from "../../../services/studentService";

import CustomButton from "../../../components/CustomButton";
import StatsCard from "../../../components/StatsCard";
import StudentCard from "../../../components/StudentCard";

const statuses = ["All", "Active", "Inactive"];

export default function ManageStudents() {
  const router = useRouter();
  const { user } = useAuth();

  const isAdmin =
    user?.role === "admin" &&
    user?.status === "Active";

  const [isFocused, setIsFocused] = useState(false);

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Track screen focus

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);

      return () => {
        setIsFocused(false);
      };
    }, [])
  );

  // Realtime callback

  const handleRealtimeChange = useCallback(() => {
    setReloadKey((previous) => previous + 1);
  }, []);

  // Subscribe to student profile changes

  useRealtime(
    "profiles",
    handleRealtimeChange,
    isFocused && isAdmin && !!user?.id,
    "role=eq.student"
  );

  // Load student records

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadStudents() {
        try {
          if (!user?.id || !isAdmin) {
            if (active) {
              setStudents([]);
              setError(
                "You are not authorized to access students."
              );
            }

            return;
          }

          const data = await getAllStudents();

          if (active) {
            setStudents(data);
            setError("");
          }
        } catch (err) {
          console.error("Load students error:", err);

          if (active) {
            setError(
              "Unable to load students. Please try again."
            );
          }
        } finally {
          if (active) {
            setLoading(false);
            setRefreshing(false);
          }
        }
      }

      loadStudents();

      return () => {
        active = false;
      };
    }, [
      user?.id,
      isAdmin,
      reloadKey,
    ])
  );

  // Retry failed request

  function handleRetry() {
    setLoading(true);
    setError("");
    setReloadKey((previous) => previous + 1);
  }

  // Manual refresh

  function handleRefresh() {
    if (loading || refreshing) {
      return;
    }

    setRefreshing(true);
    setReloadKey((previous) => previous + 1);
  }

  // Student statistics

  const totalStudents = students.length;

  const activeStudents = students.filter(
    (item) => item.status === "Active"
  ).length;

  const inactiveStudents = students.filter(
    (item) => item.status === "Inactive"
  ).length;

  // Search and filter students

  const searchText = search.trim().toLowerCase();

  const filteredStudents = students.filter((item) => {
    const matchesSearch = [
      item.name,
      item.rollNo,
      item.email,
      item.department,
    ].some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(searchText)
    );

    const matchesStatus =
      selectedStatus === "All" ||
      item.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  // Reset search and filters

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
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator
              size="large"
              color={COLORS.secondary}
            />

            <Text style={styles.loadingText}>
              Loading students...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.centerBox}>
            <SymbolView
              name={{
                ios: "exclamationmark.triangle",
                android: "warning",
                web: "warning",
              }}
              size={48}
              tintColor={COLORS.danger}
            />

            <Text style={styles.emptyTitle}>
              Unable to Load Students
            </Text>

            <Text style={styles.emptyText}>
              {error}
            </Text>

            <View style={styles.retryButton}>
              <CustomButton
                title="Retry"
                onPress={handleRetry}
              />
            </View>
          </View>
        ) : (
          <FlatList
            data={filteredStudents}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
            refreshing={refreshing}
            onRefresh={handleRefresh}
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
                  accessibilityRole="button"
                  accessibilityLabel="Register new student"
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
                    accessibilityLabel="Search students"
                  />

                  {search.length > 0 && (
                    <Pressable
                      onPress={() => setSearch("")}
                      accessibilityRole="button"
                      accessibilityLabel="Clear search"
                      hitSlop={8}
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
                      accessibilityRole="button"
                      accessibilityState={{
                        selected: selectedStatus === status,
                      }}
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

                  <Pressable
                    style={styles.refreshButton}
                    onPress={handleRefresh}
                    disabled={refreshing}
                    accessibilityRole="button"
                    accessibilityLabel="Refresh students"
                  >
                    {refreshing ? (
                      <ActivityIndicator
                        size="small"
                        color={COLORS.secondary}
                      />
                    ) : (
                      <SymbolView
                        name={{
                          ios: "arrow.clockwise",
                          android: "refresh",
                          web: "refresh",
                        }}
                        size={19}
                        tintColor={COLORS.secondary}
                      />
                    )}

                    <Text style={styles.refreshText}>
                      {refreshing
                        ? "Refreshing..."
                        : "Refresh"}
                    </Text>
                  </Pressable>
                </View>

                <Text style={styles.resultCount}>
                  {filteredStudents.length} results
                </Text>
              </View>
            }

            /* Student Cards */

            renderItem={({ item }) => (
              <StudentCard
                student={item}
                onPress={() =>
                  router.push({
                    pathname:
                      "/admin/student-details/[id]",
                    params: {
                      id: item.id,
                    },
                  })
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
                  {students.length === 0
                    ? "No Registered Students"
                    : "No Students Found"}
                </Text>

                <Text style={styles.emptyText}>
                  {students.length === 0
                    ? "No student accounts have been registered yet."
                    : "No students match your search or selected filter."}
                </Text>

                {(search.length > 0 ||
                  selectedStatus !== "All") && (
                  <Pressable
                    style={styles.clearButton}
                    onPress={clearFilters}
                    accessibilityRole="button"
                  >
                    <Text style={styles.clearText}>
                      Clear Filters
                    </Text>
                  </Pressable>
                )}
              </View>
            }
          />
        )}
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

  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 6,
  },

  refreshText: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: "600",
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
    textAlign: "center",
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

  centerBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    gap: 15,
  },

  loadingText: {
    color: COLORS.muted,
    fontSize: 15,
  },

  retryButton: {
    width: "100%",
    maxWidth: 240,
  },
});