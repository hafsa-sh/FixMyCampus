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

import CustomButton from "../../../components/CustomButton";
import StatusBadge from "../../../components/StatusBadge";

const statuses = [
  "Pending",
  "In Progress",
  "Resolved",
];

export default function AdminComplaintDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const complaint = complaints.find(
    (item) => item.id === id
  );

  // Handle invalid complaint ID

  if (!complaint) {
    return (
      <SafeAreaView style={styles.notFound}>
        <Text style={styles.notFoundTitle}>
          Complaint Not Found
        </Text>

        <Text style={styles.notFoundText}>
          The requested complaint is unavailable.
        </Text>

        <CustomButton
          title="Back to Complaints"
          onPress={() =>
            router.replace("/admin/complaints")
          }
        />
      </SafeAreaView>
    );
  }

  const currentStatusIndex = statuses.indexOf(
    complaint.status
  );

  // Find student who reported the complaint

  const reportedBy = students.find(
    (item) => item.id === complaint.studentId
  );

  // Complaint and student information

  const details = [
    {
      label: "Reported By",
      value: reportedBy?.name || "Unknown Student",
    },
    {
      label: "Student ID",
      value: complaint.studentId,
    },
    {
      label: "Roll Number",
      value: reportedBy?.rollNo || "Not Available",
    },
    {
      label: "Category",
      value: complaint.category,
    },
    {
      label: "Building",
      value: complaint.building,
    },
    {
      label: "Location",
      value: complaint.location,
    },
    {
      label: "Reported On",
      value: complaint.date,
    },
  ];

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
            Complaint Details
          </Text>

          <Text style={styles.subtitle}>
            Review complaint information.
          </Text>
        </View>

        <View style={styles.content}>

          {/* Complaint Information */}

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.complaintId}>
                {complaint.id}
              </Text>

              <StatusBadge
                status={complaint.status}
              />
            </View>

            <Text style={styles.complaintTitle}>
              {complaint.title}
            </Text>

            {details.map((item) => (
              <View
                key={item.label}
                style={styles.detail}
              >
                <Text style={styles.label}>
                  {item.label}
                </Text>

                <Text style={styles.value}>
                  {item.value}
                </Text>
              </View>
            ))}

            <View style={styles.descriptionBox}>
              <Text style={styles.label}>
                Description
              </Text>

              <Text style={styles.description}>
                {complaint.description}
              </Text>
            </View>
          </View>

          {/* Complaint Progress */}

          <View style={styles.card}>
            <Text style={styles.heading}>
              Complaint Progress
            </Text>

            {statuses.map((status, index) => {
              const isCompleted =
                index <= currentStatusIndex;

              const isCurrent =
                index === currentStatusIndex;

              return (
                <View
                  key={status}
                  style={styles.progressRow}
                >
                  <View
                    style={[
                      styles.progressCircle,
                      isCompleted &&
                        styles.completedCircle,
                    ]}
                  >
                    {isCompleted && (
                      <Text style={styles.checkmark}>
                        ✓
                      </Text>
                    )}
                  </View>

                  <Text
                    style={[
                      styles.progressText,
                      isCompleted &&
                        styles.completedText,
                    ]}
                  >
                    {status}
                  </Text>

                  {isCurrent && (
                    <Text style={styles.currentText}>
                      Current Status
                    </Text>
                  )}
                </View>
              );
            })}
          </View>

          {/* Maintenance Verification */}

          {complaint.status !== "Resolved" && (
            <View style={styles.infoBox}>
              <View style={styles.infoHeader}>
                <SymbolView
                  name={{
                    ios: "checkmark.shield",
                    android: "verified_user",
                    web: "verified_user",
                  }}
                  size={24}
                  tintColor={COLORS.primary}
                />

                <Text style={styles.infoTitle}>
                  Maintenance Verification
                </Text>
              </View>

              <Text style={styles.infoText}>
                Confirm the maintenance staff's
                response before marking this
                complaint as resolved.
              </Text>
            </View>
          )}

          {/* Update Status Button */}

          {complaint.status !== "Resolved" ? (
            <CustomButton
              title="Update Complaint Status"
              onPress={() =>
                router.push({
                  pathname: "/admin/update-status",
                  params: {
                    id: complaint.id,
                  },
                })
              }
            />
          ) : (
            <View style={styles.resolvedBox}>
              <SymbolView
                name={{
                  ios: "checkmark.circle.fill",
                  android: "check_circle",
                  web: "check_circle",
                }}
                size={26}
                tintColor={COLORS.resolved}
              />

              <Text style={styles.resolvedText}>
                This complaint has been resolved.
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
    backgroundColor: COLORS.dark,
    padding: 20,
    gap: 10,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    marginBottom: 5,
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

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  complaintId: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: "600",
  },

  complaintTitle: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: "bold",
  },

  detail: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 10,
    gap: 5,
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

  descriptionBox: {
    gap: 6,
  },

  description: {
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 23,
  },

  heading: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 5,
  },

  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 5,
  },

  progressCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  completedCircle: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },

  checkmark: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },

  progressText: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 15,
  },

  completedText: {
    color: COLORS.secondary,
    fontWeight: "600",
  },

  currentText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "600",
  },

  infoBox: {
    backgroundColor: "#E0F2F1",
    padding: 16,
    borderRadius: 10,
    gap: 10,
  },

  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  infoTitle: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "bold",
  },

  infoText: {
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 21,
  },

  resolvedBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    padding: 16,
    borderRadius: 10,
    gap: 10,
  },

  resolvedText: {
    flex: 1,
    color: COLORS.resolved,
    fontSize: 14,
    fontWeight: "600",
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