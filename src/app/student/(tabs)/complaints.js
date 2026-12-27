import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  useFocusEffect,
  useIsFocused,
  useRouter,
} from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import ComplaintCard from "../../../components/ComplaintCard";
import StatsCard from "../../../components/StatsCard";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import useRealtime from "../../../hooks/useRealtime";
import { getStudentComplaints } from "../../../services/complaintService";

const filters = [
  "All",
  "Pending",
  "In Progress",
  "Resolved",
];

export default function MyComplaints() {
  const router = useRouter();
  const { user } = useAuth();
  const isFocused = useIsFocused();

  const isStudent =
    user?.role === "student" &&
    user?.status === "Active";

  const [myComplaints, setMyComplaints] = useState([]);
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
    isFocused && isStudent && !!user?.id,
    user?.id ? `student_id=eq.${user.id}` : null
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadComplaints() {
        if (!user?.id || !isStudent) {
          setMyComplaints([]);
          setLoading(false);
          setRefreshing(false);
          return;
        }

        try {
          const data = await getStudentComplaints(user.id);

          if (active) {
            setMyComplaints(data);
            setError("");
          }
        } catch (error) {
          if (active) {
            setError(
              "Unable to load your complaints. Please try again."
            );
          }

          console.error(
            "Complaint loading failed:",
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
        data={loading || error ? [] : filteredComplaints}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListHeaderComponent={
          <View>
            {!loading && !error && (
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
            )}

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
                  ? "complaint found"
                  : "complaints found"}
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
                Loading your complaints...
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
                No Complaints Found
              </Text>

              <Text style={styles.emptyText}>
                {myComplaints.length === 0
                  ? "You have not submitted any complaints yet."
                  : "No complaints match the selected status."}
              </Text>

              <Pressable
                onPress={() =>
                  router.navigate("/student/report")
                }
              >
                <Text style={styles.reportLink}>
                  Report a New Issue
                </Text>
              </Pressable>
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