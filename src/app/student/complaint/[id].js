import { useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "../../../components/CustomButton";
import StatusBadge from "../../../components/StatusBadge";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import { complaints } from "../../../data/complaints";

const statuses = [
  "Pending",
  "In Progress",
  "Resolved",
];

export default function ComplaintDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();

  const [flagged, setFlagged] = useState(false);

  const complaint = complaints.find(
    (item) => item.id === id
  );

  if (!complaint) {
    return (
      <SafeAreaView style={styles.empty}>
        <Text style={styles.heading}>
          Complaint Not Found
        </Text>

        <CustomButton
          title="Go Back"
          onPress={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  const currentStatus = statuses.indexOf(complaint.status);

  const isOwner = complaint.studentId === user?.id;

  const details = [
    { label: "Category", value: complaint.category },
    { label: "Building", value: complaint.building },
    { label: "Location", value: complaint.location },
    { label: "Reported On", value: complaint.date },
  ];

  function handleFlag() {
    setFlagged(true);

    Alert.alert(
      "Issue Flagged",
      "You have indicated that you are facing the same issue."
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>

        <Text style={styles.title}>
          Complaint Details
        </Text>

        <Text style={styles.subtitle}>
          Track issue information and progress.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.topRow}>
            <Text style={styles.id}>
              {complaint.id}
            </Text>

            <StatusBadge status={complaint.status} />
          </View>

          <Text style={styles.complaintTitle}>
            {complaint.title}
          </Text>

          <View style={styles.divider} />

          {details.map((item) => (
            <View key={item.label} style={styles.detail}>
              <Text style={styles.label}>
                {item.label}
              </Text>

              <Text style={styles.value}>
                {item.value}
              </Text>
            </View>
          ))}

          <View style={styles.divider} />

          <Text style={styles.heading}>
            Description
          </Text>

          <Text style={styles.description}>
            {complaint.description}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>
            Complaint Progress
          </Text>

          {statuses.map((status, index) => (
            <View key={status} style={styles.statusRow}>
              <View
                style={[
                  styles.circle,
                  index <= currentStatus &&
                    styles.completedCircle,
                ]}
              >
                <Text style={styles.circleText}>
                  {index <= currentStatus ? "✓" : index + 1}
                </Text>
              </View>

              <Text
                style={[
                  styles.statusText,
                  index <= currentStatus &&
                    styles.completedText,
                ]}
              >
                {status}
              </Text>

              {index === currentStatus && (
                <Text style={styles.current}>
                  Current
                </Text>
              )}
            </View>
          ))}
        </View>

        {!isOwner && complaint.status !== "Resolved" && (
          <View style={styles.infoBox}>
            <Text style={styles.heading}>
              Facing the same issue?
            </Text>

            <Text style={styles.description}>
              Flag this report instead of creating
              a duplicate complaint.
            </Text>

            <CustomButton
              title={
                flagged
                  ? "Already Flagged"
                  : "I Have the Same Issue"
              }
              onPress={() => {
                if (!flagged) {
                  handleFlag();
                }
              }}
            />
          </View>
        )}

        {isOwner && complaint.status === "Resolved" && (
          <View style={styles.card}>
            <Text style={styles.heading}>
              Share Your Feedback
            </Text>

            <Text style={styles.description}>
              Tell us whether your issue has been
              resolved satisfactorily.
            </Text>

            <CustomButton
              title="Give Feedback"
              onPress={() =>
                router.push({
                  pathname: "/student/feedback",
                  params: { id: complaint.id },
                })
              }
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.dark,
    padding: 24,
    gap: 10,
  },
  back: {
    color: COLORS.white,
    fontSize: 15,
    marginBottom: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.white,
  },
  subtitle: {
    color: "#CBD5E1",
    fontSize: 14,
  },
  content: {
    padding: 16,
    paddingBottom: 30,
    gap: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 12,
    gap: 15,
    elevation: 2,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  id: {
    fontSize: 13,
    color: COLORS.muted,
  },
  complaintTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  detail: {
    gap: 5,
  },
  label: {
    color: COLORS.muted,
    fontSize: 13,
  },
  value: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "500",
  },
  heading: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  description: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 22,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 5,
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  completedCircle: {
    backgroundColor: COLORS.secondary,
  },
  circleText: {
    color: COLORS.dark,
    fontWeight: "bold",
  },
  statusText: {
    color: COLORS.muted,
    fontSize: 15,
    flex: 1,
  },
  completedText: {
    color: COLORS.text,
    fontWeight: "600",
  },
  current: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "600",
  },
  infoBox: {
    backgroundColor: "#E0F2F1",
    padding: 18,
    borderRadius: 12,
    gap: 12,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    padding: 25,
    gap: 20,
  },
});