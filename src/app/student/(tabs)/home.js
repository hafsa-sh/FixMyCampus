import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ComplaintCard from "../../../components/ComplaintCard";
import StatsCard from "../../../components/StatsCard";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import { complaints } from "../../../data/complaints";

export default function StudentHome() {
  const router = useRouter();
  const { user } = useAuth();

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

  return (
    <SafeAreaView style={styles.container}  edges={["top", "left", "right"]}>
      <ScrollView showsVerticalScrollIndicator={false}>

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

          <View style={styles.sectionHeader}>
            <Text style={styles.heading}>
              Recent Complaints
            </Text>

            <Pressable
              onPress={() => router.push("/student/complaints")}
            >
              <Text style={styles.viewAll}>View All</Text>
            </Pressable>
          </View>

          {myComplaints.slice(0, 2).map((item) => (
            <ComplaintCard
              key={item.id}
              complaint={item}
              onPress={() =>
                router.push(`/student/complaint/${item.id}`)
              }
            />
          ))}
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
});