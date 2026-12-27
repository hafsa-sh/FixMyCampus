import {
  useFocusEffect,
  useIsFocused,
  useRouter,
} from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ComplaintCard from "../../../components/ComplaintCard";
import StatsCard from "../../../components/StatsCard";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import useRealtime from "../../../hooks/useRealtime";
import { getStudentComplaints } from "../../../services/complaintService";

export default function StudentHome() {
  const router = useRouter();
  const { user } = useAuth();
  const isFocused = useIsFocused();

  const isStudent =
    user?.role === "student" &&
    user?.status === "Active";

  const [myComplaints, setMyComplaints] = useState([]);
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
          if (active) {
            setMyComplaints([]);
            setLoading(false);
            setRefreshing(false);
          }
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
              "Unable to load complaints. Please try again."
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

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.secondary]}
            tintColor={COLORS.secondary}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.brand}>FixMyCampus</Text>

          <Text style={styles.welcome}>
            Welcome, {user?.name}
          </Text>

          <Text style={styles.subtitle}>
            Let's build a better campus together.
          </Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.heading}>
            Complaint Overview
          </Text>

          {loading ? (
            <View style={styles.stateBox}>
              <ActivityIndicator
                size="large"
                color={COLORS.secondary}
              />

              <Text style={styles.stateText}>
                Loading your complaints...
              </Text>
            </View>
          ) : error ? (
            <View style={styles.stateBox}>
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
            <>
              <View style={styles.statsRow}>
                <StatsCard
                  title="Total Complaints"
                  count={myComplaints.length}
                  color={COLORS.primary}
                />

                <StatsCard
                  title="Pending"
                  count={pending}
                  color={COLORS.pending}
                />
              </View>

              <View style={styles.statsRow}>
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
            </>
          )}

          <Pressable
            style={styles.reportButton}
            onPress={() => router.push("/student/report")}
          >
            <Text style={styles.reportTitle}>
              + Report a New Issue
            </Text>

            <Text style={styles.reportDescription}>
              Help us improve your campus facilities.
            </Text>
          </Pressable>

          {!loading && !error && (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.heading}>
                  Recent Complaints
                </Text>

                <Pressable
                  onPress={() =>
                    router.push("/student/complaints")
                  }
                >
                  <Text style={styles.viewAll}>
                    View All
                  </Text>
                </Pressable>
              </View>

              {myComplaints.length === 0 ? (
                <View style={styles.stateBox}>
                  <Text style={styles.emptyTitle}>
                    No complaints yet
                  </Text>

                  <Text style={styles.stateText}>
                    Your submitted complaints will appear here.
                  </Text>
                </View>
              ) : (
                myComplaints.slice(0, 2).map((item) => (
                  <ComplaintCard
                    key={item.id}
                    complaint={item}
                    onPress={() =>
                      router.push(
                        `/student/complaint/${item.id}`
                      )
                    }
                  />
                ))
              )}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },

  scrollContent: {
    flexGrow: 1,
  },

  header: {
    backgroundColor: COLORS.dark,
    padding: 24,
    paddingBottom: 30,
    gap: 10,
  },

  brand: {
    color: "#99F6E4",
    fontSize: 16,
    fontWeight: "600",
  },

  welcome: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#CBD5E1",
    fontSize: 14,
  },

  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 18,
    paddingBottom: 25,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    gap: 15,
  },

  heading: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "bold",
  },

  statsRow: {
    flexDirection: "row",
    gap: 12,
  },

  reportButton: {
    backgroundColor: COLORS.secondary,
    padding: 20,
    borderRadius: 12,
    gap: 8,
    marginVertical: 5,
  },

  reportTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "bold",
  },

  reportDescription: {
    color: "#CCFBF1",
    fontSize: 13,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  viewAll: {
    color: COLORS.secondary,
    fontWeight: "600",
  },

  stateBox: {
    backgroundColor: COLORS.white,
    padding: 25,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  stateText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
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

  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "600",
  },
});