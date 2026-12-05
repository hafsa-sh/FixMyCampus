import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    useLocalSearchParams,
    useRouter,
} from "expo-router";

import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "../../../constants/colors";
import { complaints } from "../../../data/complaints";
import { students } from "../../../data/students";

import ComplaintCard from "../../../components/ComplaintCard";
import CustomButton from "../../../components/CustomButton";
import StatsCard from "../../../components/StatsCard";

// Reusable information row

function DetailRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.label}>
        {label}
      </Text>

      <Text style={styles.value}>
        {value}
      </Text>
    </View>
  );
}

export default function StudentDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  // Find selected student

  const student = students.find(
    (item) => item.id === Number(id)
  );

  // Invalid student ID

  if (!student) {
    return (
      <SafeAreaView style={styles.notFound}>
        <Text style={styles.notFoundTitle}>
          Student Not Found
        </Text>

        <Text style={styles.notFoundText}>
          The requested student is unavailable.
        </Text>

        <CustomButton
          title="Back to Students"
          onPress={() =>
            router.replace("/admin/students")
          }
        />
      </SafeAreaView>
    );
  }

  const isActive = student.status === "Active";

  // Find complaints reported by this student

  const studentComplaints = complaints.filter(
    (item) => item.studentId === student.id
  );

  // Complaint statistics

  const total = studentComplaints.length;

  const pending = studentComplaints.filter(
    (item) => item.status === "Pending"
  ).length;

  const inProgress = studentComplaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolved = studentComplaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* Header */}

        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <SymbolView
              name={{
                ios: "arrow.left",
                android: "arrow_back",
                web: "arrow_back",
              }}
              size={22}
              tintColor={COLORS.white}
            />

            <Text style={styles.backText}>
              Back
            </Text>
          </Pressable>

          <Text style={styles.title}>
            Student Details
          </Text>

          {/* Student Profile Summary */}

          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {student.name.charAt(0).toUpperCase()}
              </Text>
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.name}>
                {student.name}
              </Text>

              <Text style={styles.rollNo}>
                {student.rollNo}
              </Text>

              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: isActive
                        ? "#5EEAD4"
                        : "#FCA5A5",
                    },
                  ]}
                />

                <Text
                  style={[
                    styles.statusText,
                    {
                      color: isActive
                        ? "#5EEAD4"
                        : "#FCA5A5",
                    },
                  ]}
                >
                  {student.status} Account
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.content}>

          {/* Personal Information */}

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <SymbolView
                name={{
                  ios: "person.crop.circle",
                  android: "account_circle",
                  web: "account_circle",
                }}
                size={24}
                tintColor={COLORS.secondary}
              />

              <Text style={styles.heading}>
                Personal Information
              </Text>
            </View>

            <DetailRow
              label="Student ID"
              value={student.id}
            />

            <DetailRow
              label="Full Name"
              value={student.name}
            />

            <DetailRow
              label="Email Address"
              value={student.email}
            />

            <DetailRow
              label="Registered On"
              value={student.registeredOn}
            />
          </View>

          {/* Academic Information */}

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <SymbolView
                name={{
                  ios: "graduationcap",
                  android: "school",
                  web: "school",
                }}
                size={24}
                tintColor={COLORS.secondary}
              />

              <Text style={styles.heading}>
                Academic Information
              </Text>
            </View>

            <DetailRow
              label="Roll Number"
              value={student.rollNo}
            />

            <DetailRow
              label="Department"
              value={student.department}
            />

            <DetailRow
              label="Semester"
              value={student.semester}
            />
          </View>

          {/* Account Information */}

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <SymbolView
                name={{
                  ios: "checkmark.shield",
                  android: "verified_user",
                  web: "verified_user",
                }}
                size={24}
                tintColor={COLORS.secondary}
              />

              <Text style={styles.heading}>
                Account Information
              </Text>
            </View>

            <DetailRow
              label="Account Role"
              value="Student"
            />

            <View style={styles.accountStatusRow}>
              <Text style={styles.label}>
                Account Status
              </Text>

              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: isActive
                      ? "#F0FDF4"
                      : "#FEF2F2",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    {
                      color: isActive
                        ? COLORS.resolved
                        : COLORS.danger,
                    },
                  ]}
                >
                  {student.status}
                </Text>
              </View>
            </View>
          </View>

          {/* Complaint Statistics */}

          <Text style={styles.heading}>
            Complaint Statistics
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

          {/* Reported Complaints */}

          <View style={styles.resultsHeader}>
            <Text style={styles.heading}>
              Reported Complaints
            </Text>

            <Text style={styles.resultCount}>
              {total} reports
            </Text>
          </View>

          {studentComplaints.length > 0 ? (
            studentComplaints.map((item) => (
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
          ) : (
            <View style={styles.emptyBox}>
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
                No Complaints Reported
              </Text>

              <Text style={styles.emptyText}>
                This student has not reported
                any campus issues yet.
              </Text>
            </View>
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
    padding: 20,
    gap: 12,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
  },

  backText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "500",
  },

  title: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: "bold",
  },

  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 10,
  },

  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.secondary,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "bold",
  },

  profileInfo: {
    flex: 1,
    gap: 6,
  },

  name: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "bold",
  },

  rollNo: {
    color: "#CBD5E1",
    fontSize: 14,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },

  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 16,
    paddingBottom: 25,
    gap: 16,
  },

  card: {
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 12,
    elevation: 2,
    gap: 12,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 5,
  },

  heading: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "bold",
  },

  detailRow: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 10,
    gap: 6,
  },

  label: {
    color: COLORS.muted,
    fontSize: 13,
  },

  value: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "500",
  },

  accountStatusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 5,
  },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },

  badgeText: {
    fontSize: 13,
    fontWeight: "600",
  },

  statsRow: {
    flexDirection: "row",
    gap: 12,
  },

  resultsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
    fontSize: 17,
    fontWeight: "bold",
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },

  notFound: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },

  notFoundTitle: {
    color: COLORS.primary,
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },

  notFoundText: {
    color: COLORS.muted,
    fontSize: 15,
    textAlign: "center",
  },
});