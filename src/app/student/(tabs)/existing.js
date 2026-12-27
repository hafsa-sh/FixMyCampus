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

import {
  useFocusEffect,
  useIsFocused,
  useRouter,
} from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import ComplaintCard from "../../../components/ComplaintCard";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import useRealtime from "../../../hooks/useRealtime";
import { getAllComplaints } from "../../../services/complaintService";

const filters = [
  "All",
  "Pending",
  "In Progress",
  "Resolved",
];

export default function ExistingReports() {
  const router = useRouter();
  const { user } = useAuth();
  const isFocused = useIsFocused();

  const isStudent =
    user?.role === "student" &&
    user?.status === "Active";

  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const handleRealtimeChange = useCallback(() => {
    setReloadKey((previous) => previous + 1);
  }, []);

  useRealtime(
    "complaints",
    handleRealtimeChange,
    isFocused && isStudent && !!user?.id
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadComplaints() {
        if (!user?.id || !isStudent) {
          setComplaints([]);
          setLoading(false);
          setRefreshing(false);
          return;
        }

        try {
          const data = await getAllComplaints();

          if (active) {
            setComplaints(data);
            setError("");
          }
        } catch (error) {
          if (active) {
            setError(
              "Unable to load campus reports. Please try again."
            );
          }

          console.error(
            "Reports loading failed:",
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
    }, [user?.id, isStudent, reloadKey])
  );

  function handleRefresh() {
    if (refreshing || loading) return;

    setRefreshing(true);
    setReloadKey((previous) => previous + 1);
  }

  function handleRetry() {
    setLoading(true);
    setError("");
    setReloadKey((previous) => previous + 1);
  }

  const query = search.trim().toLowerCase();

  const filteredComplaints = complaints.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.building.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.complaintNo.toLowerCase().includes(query);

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
        data={loading || error ? [] : filteredComplaints}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        refreshing={refreshing}
        onRefresh={handleRefresh}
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

            {!loading && !error && (
              <Text style={styles.resultCount}>
                {filteredComplaints.length}{" "}
                {filteredComplaints.length === 1
                  ? "report found"
                  : "reports found"}
              </Text>
            )}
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
          loading ? (
            <View style={styles.emptyBox}>
              <ActivityIndicator
                size="large"
                color={COLORS.secondary}
              />

              <Text style={styles.emptyText}>
                Loading campus reports...
              </Text>
            </View>
          ) : error ? (
            <View style={styles.emptyBox}>
              <Text style={styles.errorText}>
                {error}
              </Text>

              <Pressable
                style={styles.retryButton}
                onPress={handleRetry}
              >
                <Text style={styles.retryText}>
                  Try Again
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>
                No Reports Found
              </Text>

              <Text style={styles.emptyText}>
                {complaints.length === 0
                  ? "No campus issues have been reported yet."
                  : "Try a different search or status filter."}
              </Text>
            </View>
          )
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

  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    textAlign: "center",
  },

  retryButton: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },

  retryText: {
    color: COLORS.white,
    fontWeight: "600",
  },
});