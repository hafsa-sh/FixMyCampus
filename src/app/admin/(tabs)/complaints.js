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

import ComplaintCard from "../../../components/ComplaintCard";
import CustomButton from "../../../components/CustomButton";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import useRealtime from "../../../hooks/useRealtime";
import { getAllComplaints } from "../../../services/complaintService";

const statuses = [
  "All",
  "Pending",
  "In Progress",
  "Resolved",
];

export default function ManageComplaints() {
  const router = useRouter();
  const { user } = useAuth();

  const isAdmin =
    user?.role === "admin" &&
    user?.status === "Active";

  const [isFocused, setIsFocused] = useState(false);

  const [complaints, setComplaints] = useState([]);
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

  // Subscribe to complaint changes

  useRealtime(
    "complaints",
    handleRealtimeChange,
    isFocused && isAdmin && !!user?.id
  );

  // Load complaints

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadComplaints() {
        try {
          if (!user?.id || !isAdmin) {
            if (active) {
              setComplaints([]);
              setError(
                "You are not authorized to access complaints."
              );
            }

            return;
          }

          const data = await getAllComplaints();

          if (active) {
            setComplaints(data);
            setError("");
          }
        } catch (error) {
          if (active) {
            setError(
              "Unable to load complaints. Please try again."
            );
          }

          console.warn(
            "Complaints loading failed:",
            error.message
          );
        } finally {
          if (active) {
            setLoading(false);
            setRefreshing(false);
          }
        }
      }

      loadComplaints();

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

  // Reset search and status filters

  function clearFilters() {
    setSearch("");
    setSelectedStatus("All");
  }

  // Search and filter complaints

  const query = search.trim().toLowerCase();

  const filteredComplaints = complaints.filter((item) => {
    const matchesSearch = [
      item.complaintNo,
      item.id,
      item.title,
      item.category,
      item.building,
      item.location,
    ].some((value) =>
      String(value ?? "").toLowerCase().includes(query)
    );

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
      {/* Screen Header */}

      <View style={styles.header}>
        <Text style={styles.title}>
          Manage Complaints
        </Text>

        <Text style={styles.subtitle}>
          Review and manage all campus issues.
        </Text>
      </View>

      <View style={styles.content}>
        {/* Search Bar */}

        <View style={styles.searchBox}>
          <SymbolView
            name={{
              ios: "magnifyingglass",
              android: "search",
              web: "search",
            }}
            size={22}
            tintColor={COLORS.muted}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Search complaints..."
            placeholderTextColor={COLORS.muted}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            accessibilityLabel="Search complaints"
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
                  ios: "xmark.circle",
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

        <View style={styles.filters}>
          {statuses.map((status) => (
            <Pressable
              key={status}
              style={[
                styles.filterButton,
                selectedStatus === status &&
                  styles.activeFilter,
              ]}
              onPress={() => setSelectedStatus(status)}
              accessibilityRole="button"
              accessibilityState={{
                selected: selectedStatus === status,
              }}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedStatus === status &&
                    styles.activeFilterText,
                ]}
              >
                {status}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Complaints Section Header */}

        <View style={styles.sectionHeader}>
          <Text style={styles.heading}>
            {selectedStatus === "All"
              ? "All Complaints"
              : `${selectedStatus} Complaints`}
          </Text>

          <Pressable
            onPress={handleRefresh}
            disabled={loading || refreshing}
            accessibilityRole="button"
            accessibilityLabel="Refresh complaints"
          >
            <Text style={styles.refreshText}>
              {refreshing ? "Refreshing..." : "Refresh"}
            </Text>
          </Pressable>
        </View>

        {/* Result Count */}

        {!loading && !error && (
          <Text style={styles.resultCount}>
            {filteredComplaints.length}{" "}
            {filteredComplaints.length === 1
              ? "complaint"
              : "complaints"}{" "}
            found
          </Text>
        )}

        {/* Loading, Error and Complaint List */}

        {loading ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator
              size="large"
              color={COLORS.secondary}
            />

            <Text style={styles.emptyText}>
              Loading complaints...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              Unable to Load Complaints
            </Text>

            <Text style={styles.errorText}>
              {error}
            </Text>

            <View style={styles.retryButton}>
              <CustomButton
                title="Try Again"
                onPress={handleRetry}
              />
            </View>
          </View>
        ) : (
          <FlatList
            data={filteredComplaints}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            renderItem={({ item }) => (
              <ComplaintCard
                complaint={item}
                onPress={() =>
                  router.push({
                    pathname: "/admin/complaint/[id]",
                    params: { id: item.id },
                  })
                }
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyCard}>
                <SymbolView
                  name={{
                    ios: "tray",
                    android: "inbox",
                    web: "inbox",
                  }}
                  size={45}
                  tintColor={COLORS.muted}
                />

                <Text style={styles.emptyTitle}>
                  {complaints.length === 0
                    ? "No Complaints Available"
                    : "No Complaints Found"}
                </Text>

                <Text style={styles.emptyText}>
                  {complaints.length === 0
                    ? "No campus complaints have been submitted yet."
                    : "Try changing your search or selected status."}
                </Text>

                {(search.length > 0 ||
                  selectedStatus !== "All") && (
                  <Pressable
                    style={styles.resetButton}
                    onPress={clearFilters}
                    accessibilityRole="button"
                  >
                    <Text style={styles.resetText}>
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
    backgroundColor: COLORS.dark,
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
    padding: 16,
    gap: 14,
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
    minHeight: 50,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: 12,
  },

  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  filterButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },

  activeFilter: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },

  filterText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "600",
  },

  activeFilterText: {
    color: COLORS.white,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  heading: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "bold",
  },

  refreshText: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: "600",
  },

  resultCount: {
    color: COLORS.muted,
    fontSize: 13,
  },

  listContent: {
    paddingBottom: 10,
  },

  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 25,
    alignItems: "center",
    gap: 12,
    marginTop: 10,
  },

  emptyTitle: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },

  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },

  retryButton: {
    width: "100%",
    maxWidth: 300,
  },

  resetButton: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 5,
  },

  resetText: {
    color: COLORS.white,
    fontWeight: "600",
    fontSize: 14,
  },
});