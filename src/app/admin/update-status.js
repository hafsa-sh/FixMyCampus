import { useState } from "react";

import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";

import {
    useLocalSearchParams,
    useRouter,
} from "expo-router";

import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "../../constants/colors";
import { complaints } from "../../data/complaints";

import CustomButton from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";
import StatusBadge from "../../components/StatusBadge";

const statuses = [
  {
    name: "In Progress",
    color: COLORS.inProgress,
    background: "#EFF6FF",
    description: "Maintenance work is underway.",
  },
  {
    name: "Resolved",
    color: COLORS.resolved,
    background: "#F0FDF4",
    description: "The reported issue has been fixed.",
  },
];

export default function UpdateStatus() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const complaint = complaints.find(
    (item) => item.id === id
  );

  const [selectedStatus, setSelectedStatus] =
    useState("");

  const [staffName, setStaffName] =
    useState("");

  const [remarks, setRemarks] =
    useState("");

  const [verified, setVerified] =
    useState(false);

  function handleUpdate() {
    if (!selectedStatus) {
      Alert.alert(
        "Status Required",
        "Please select a new complaint status."
      );
      return;
    }

    if (selectedStatus === complaint.status) {
      Alert.alert(
        "Invalid Status",
        "Please select a different status."
      );
      return;
    }

    if (!staffName.trim()) {
      Alert.alert(
        "Staff Name Required",
        "Please enter the maintenance staff name."
      );
      return;
    }

    if (!remarks.trim()) {
      Alert.alert(
        "Remarks Required",
        "Please enter the maintenance staff remarks."
      );
      return;
    }

    if (
      selectedStatus === "Resolved" &&
      !verified
    ) {
      Alert.alert(
        "Verification Required",
        "Verify the maintenance staff response before resolving this complaint."
      );
      return;
    }

    Alert.alert(
      "Confirm Status Update",
      `Complaint: ${complaint.id}\n\n` +
        `Current Status: ${complaint.status}\n` +
        `New Status: ${selectedStatus}\n\n` +
        `Staff: ${staffName.trim()}\n` +
        `Verified: ${verified ? "Yes" : "No"}`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Confirm",
          onPress: () => {
            Alert.alert(
              "Status Update Preview",
              "The form has been validated successfully. Permanent status updates will be available in the next version.",
              [
                {
                  text: "OK",
                  onPress: () =>
                    router.back(),
                },
              ]
            );
          },
        },
      ]
    );
  }

  if (!complaint) {
    return (
      <SafeAreaView style={styles.notFound}>
        <Text style={styles.notFoundTitle}>
          Complaint Not Found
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

  if (complaint.status === "Resolved") {
    return (
      <SafeAreaView style={styles.notFound}>
        <Text style={styles.notFoundTitle}>
          Complaint Already Resolved
        </Text>

        <Text style={styles.notFoundText}>
          This complaint cannot be updated.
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

  const availableStatuses = statuses.filter(
    (item) => item.name !== complaint.status
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : "height"
        }
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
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
              Update Status
            </Text>

            <Text style={styles.subtitle}>
              Review and update complaint progress.
            </Text>
          </View>

          <View style={styles.content}>

            {/* Complaint Summary */}

            <View style={styles.card}>
              <Text style={styles.complaintId}>
                {complaint.id}
              </Text>

              <Text style={styles.complaintTitle}>
                {complaint.title}
              </Text>

              <View style={styles.statusRow}>
                <Text style={styles.label}>
                  Current Status
                </Text>

                <StatusBadge
                  status={complaint.status}
                />
              </View>
            </View>

            {/* New Status Selection */}

            <View style={styles.card}>
              <Text style={styles.heading}>
                Select New Status
              </Text>

              {availableStatuses.map((item) => {
                const isSelected =
                  selectedStatus === item.name;

                return (
                  <Pressable
                    key={item.name}
                    style={[
                      styles.statusOption,
                      isSelected && {
                        borderColor: item.color,
                        backgroundColor:
                          item.background,
                      },
                    ]}
                    onPress={() =>
                      setSelectedStatus(item.name)
                    }
                  >
                    <View
                      style={[
                        styles.radio,
                        {
                          borderColor: item.color,
                        },
                      ]}
                    >
                      {isSelected && (
                        <View
                          style={[
                            styles.radioInner,
                            {
                              backgroundColor:
                                item.color,
                            },
                          ]}
                        />
                      )}
                    </View>

                    <View style={styles.optionInfo}>
                      <Text
                        style={[
                          styles.optionTitle,
                          { color: item.color },
                        ]}
                      >
                        {item.name}
                      </Text>

                      <Text
                        style={
                          styles.optionDescription
                        }
                      >
                        {item.description}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {/* Maintenance Information */}

            <View style={styles.card}>
              <Text style={styles.heading}>
                Maintenance Information
              </Text>

              <CustomInput
                label="Staff Name"
                placeholder="Enter maintenance staff name"
                value={staffName}
                onChangeText={setStaffName}
              />

              <View style={styles.remarksSection}>
                <Text style={styles.inputLabel}>
                  Staff Remarks
                </Text>

                <TextInput
                  style={styles.remarksInput}
                  placeholder="Enter maintenance staff response..."
                  placeholderTextColor={COLORS.muted}
                  value={remarks}
                  onChangeText={setRemarks}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {/* Verification Switch */}

              <View style={styles.verificationRow}>
                <View style={styles.verificationInfo}>
                  <Text
                    style={styles.verificationTitle}
                  >
                    Maintenance Verified
                  </Text>

                  <Text
                    style={styles.verificationText}
                  >
                    Confirm that you have verified
                    the maintenance staff response.
                  </Text>
                </View>

                <Switch
                  value={verified}
                  onValueChange={setVerified}
                  trackColor={{
                    false: "#CBD5E1",
                    true: "#99F6E4",
                  }}
                  thumbColor={
                    verified
                      ? COLORS.secondary
                      : "#F1F5F9"
                  }
                />
              </View>

              {verified && (
                <View style={styles.verifiedBox}>
                  <SymbolView
                    name={{
                      ios: "checkmark.circle.fill",
                      android: "check_circle",
                      web: "check_circle",
                    }}
                    size={22}
                    tintColor={COLORS.resolved}
                  />

                  <Text style={styles.verifiedText}>
                    Maintenance response verified.
                  </Text>
                </View>
              )}
            </View>

            {/* Verification Notice */}

            <View style={styles.warningBox}>
              <SymbolView
                name={{
                  ios: "info.circle",
                  android: "info",
                  web: "info",
                }}
                size={24}
                tintColor={COLORS.pending}
              />

              <Text style={styles.warningText}>
                Maintenance verification is required
                before marking a complaint as resolved.
              </Text>
            </View>

            {/* Submit Button */}

            <CustomButton
              title="Update Status"
              onPress={handleUpdate}
            />

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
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
    gap: 14,
  },

  complaintId: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "600",
  },

  complaintTitle: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: "bold",
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },

  label: {
    color: COLORS.muted,
    fontSize: 14,
  },

  heading: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "bold",
  },

  statusOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    borderRadius: 10,
    gap: 12,
  },

  radio: {
    width: 23,
    height: 23,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },

  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },

  optionInfo: {
    flex: 1,
    gap: 5,
  },

  optionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },

  optionDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
  },

  remarksSection: {
    gap: 8,
  },

  inputLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
  },

  remarksInput: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    minHeight: 110,
    fontSize: 15,
    color: COLORS.text,
  },

  verificationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 14,
    gap: 10,
  },

  verificationInfo: {
    flex: 1,
    gap: 6,
  },

  verificationTitle: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "600",
  },

  verificationText: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 19,
  },

  verifiedBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },

  verifiedText: {
    flex: 1,
    color: COLORS.resolved,
    fontSize: 13,
    fontWeight: "500",
  },

  warningBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF7ED",
    padding: 14,
    borderRadius: 10,
    gap: 10,
  },

  warningText: {
    flex: 1,
    color: "#92400E",
    fontSize: 13,
    lineHeight: 20,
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
    fontSize: 14,
    textAlign: "center",
  },
});