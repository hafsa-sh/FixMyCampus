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

import { useFocusEffect, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import useRealtime from "../../../hooks/useRealtime";
import { getAllComplaints } from "../../../services/complaintService";

import ComplaintCard from "../../../components/ComplaintCard";
import CustomButton from "../../../components/CustomButton";
import StatsCard from "../../../components/StatsCard";

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  const isAdmin =
    user?.role === "admin" &&
    user?.status === "Active";

  const [isFocused, setIsFocused] = useState(false);

  const [complaints, setComplaints] = useState([]);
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

  // Load dashboard data

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadComplaints() {
        try {
          if (!user?.id || !isAdmin) {
            if (active) {
              setComplaints([]);
              setError(
                "You are not authorized to access this dashboard."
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
              "Unable to load dashboard data. Please try again."
            );
          }

          console.warn(
            "Dashboard loading failed:",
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

  // Dashboard statistics

  const total = complaints.length;

  const pending = complaints.filter(
    (item) => item.status === "Pending"
  ).length;

  const inProgress = complaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  const recentComplaints = complaints.slice(0, 3);

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.secondary]}
            tintColor={COLORS.secondary}
          />
        }
      >
        {/* Dashboard Header */}

        <View style={styles.header}>
          <Text style={styles.brand}>
            FixMyCampus • Admin
          </Text>

          <Text style={styles.title}>
            Welcome, {user?.name}
          </Text>

          <Text style={styles.subtitle}>
            Monitor and manage campus issues.
          </Text>
        </View>

        <View style={styles.content}>
          {/* Complaints Overview */}

          <View style={styles.sectionHeader}>
            <Text style={styles.heading}>
              Complaints Overview
            </Text>

            <Pressable
              onPress={handleRefresh}
              disabled={loading || refreshing}
              accessibilityRole="button"
              accessibilityLabel="Refresh dashboard"
            >
              <Text style={styles.viewAll}>
                {refreshing ? "Refreshing..." : "Refresh"}
              </Text>
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.emptyCard}>
              <ActivityIndicator
                size="large"
                color={COLORS.secondary}
              />

              <Text style={styles.emptyText}>
                Loading dashboard...
              </Text>
            </View>
          ) : error ? (
            <View style={styles.emptyCard}>
              <Text style={styles.errorTitle}>
                Unable to Load Dashboard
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
            <>
              <View style={styles.statsRow}>
                <StatsCard
                  title="Total Complaints"
                  count={total}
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

          {/* Quick Actions */}

          <Text style={styles.heading}>
            Quick Actions
          </Text>

          <View style={styles.actionsRow}>
            <Pressable
              style={[
                styles.actionCard,
                {
                  backgroundColor: COLORS.secondary,
                },
              ]}
              onPress={() =>
                router.push("/admin/complaints")
              }
              accessibilityRole="button"
              accessibilityLabel="Manage complaints"
            >
              <SymbolView
                name={{
                  ios: "list.clipboard",
                  android: "assignment",
                  web: "assignment",
                }}
                size={30}
                tintColor={COLORS.white}
              />

              <Text style={styles.actionText}>
                Manage Complaints
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.actionCard,
                {
                  backgroundColor: COLORS.primary,
                },
              ]}
              onPress={() =>
                router.push("/admin/students")
              }
              accessibilityRole="button"
              accessibilityLabel="Manage students"
            >
              <SymbolView
                name={{
                  ios: "person.2",
                  android: "groups",
                  web: "groups",
                }}
                size={30}
                tintColor={COLORS.white}
              />

              <Text style={styles.actionText}>
                Manage Students
              </Text>
            </Pressable>
          </View>

          {/* Recent Complaints */}

          {!loading && !error && (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.heading}>
                  Recent Complaints
                </Text>

                <Pressable
                  onPress={() =>
                    router.push("/admin/complaints")
                  }
                  accessibilityRole="button"
                  accessibilityLabel="View all complaints"
                >
                  <Text style={styles.viewAll}>
                    View All
                  </Text>
                </Pressable>
              </View>

              {recentComplaints.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyText}>
                    No complaints available.
                  </Text>
                </View>
              ) : (
                recentComplaints.map((item) => (
                  <ComplaintCard
                    key={item.id}
                    complaint={item}
                    onPress={() =>
                      router.push({
                        pathname: "/admin/complaint/[id]",
                        params: { id: item.id },
                      })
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

  header: {
    backgroundColor: COLORS.dark,
    padding: 24,
    gap: 8,
  },

  brand: {
    color: "#5EEAD4",
    fontSize: 16,
    fontWeight: "bold",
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
    padding: 18,
    paddingBottom: 25,
    gap: 15,
  },

  heading: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: "bold",
  },

  statsRow: {
    flexDirection: "row",
    gap: 12,
  },

  actionsRow: {
    flexDirection: "row",
    gap: 12,
  },

  actionCard: {
    flex: 1,
    minHeight: 100,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    elevation: 2,
  },

  actionText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 5,
    gap: 8,
  },

  viewAll: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: "600",
  },

  emptyCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    gap: 12,
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
  },

  errorTitle: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: "bold",
    textAlign: "center",
  },

  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },

  retryButton: {
    width: "100%",
    maxWidth: 300,
  },
});