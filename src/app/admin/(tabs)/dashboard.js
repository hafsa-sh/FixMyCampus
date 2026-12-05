import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import { complaints } from "../../../data/complaints";

import ComplaintCard from "../../../components/ComplaintCard";
import StatsCard from "../../../components/StatsCard";

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();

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

  const recentComplaints = [...complaints]
    .sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    )
    .slice(0, 3);

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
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

          {/* Complaint Statistics */}

          <Text style={styles.heading}>
            Complaints Overview
          </Text>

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

          <View style={styles.sectionHeader}>
            <Text style={styles.heading}>
              Recent Complaints
            </Text>

            <Pressable
              onPress={() =>
                router.push("/admin/complaints")
              }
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
                  router.push(
                    `/admin/complaint/${item.id}`
                  )
                }
              />
            ))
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
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
  },
});