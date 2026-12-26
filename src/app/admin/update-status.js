
import { useCallback, useRef, useState } from "react";

import {
  ActivityIndicator,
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
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";
import { getComplaintById } from "../../services/complaintService";

import {
  getComplaintStatusHistory,
  updateComplaintStatus,
} from "../../services/adminComplaintService";

import CustomButton from "../../components/CustomButton";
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

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function showAlert(title, message, onClose) {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
    onClose?.();
  } else {
    Alert.alert(
      title,
      message,
      [
        {
          text: "OK",
          onPress: onClose,
        },
      ],
      { cancelable: false }
    );
  }
}

export default function UpdateStatus() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();

  const complaintId = Array.isArray(id) ? id[0] : id;

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedStatus, setSelectedStatus] = useState("");
  const [staffName, setStaffName] = useState("");
  const [remarks, setRemarks] = useState("");
  const [verified, setVerified] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submittingRef = useRef(false);
  const confirmingRef = useRef(false);
  const activeRef = useRef(false);

  const isAdmin =
    !!user?.id &&
    user.role === "admin" &&
    user.status === "Active";

  const currentComplaint =
    isAdmin && complaint?.id === complaintId
      ? complaint
      : null;

  useFocusEffect(
    useCallback(() => {
      let active = true;
      activeRef.current = true;

      async function loadComplaint() {
        setLoading(true);
        setError("");
        setComplaint(null);

        try {
          if (!isAdmin) {
            throw new Error("Unauthorized access.");
          }

          if (
            !complaintId ||
            !uuidPattern.test(complaintId)
          ) {
            return;
          }

          const data = await getComplaintById(complaintId);

          if (active) {
            setComplaint(data);

            setSelectedStatus((previous) =>
              previous === data?.status ? "" : previous
            );
          }
        } catch (error) {
          if (active) {
            setError(
              isAdmin
                ? "Unable to load complaint information."
                : "You are not authorized to update complaints."
            );
          }

          console.warn(
            "Complaint loading failed:",
            error.message
          );
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadComplaint();

      return () => {
        active = false;
        activeRef.current = false;
      };
    }, [complaintId, user?.id, isAdmin, reloadKey])
  );

  function handleBack() {
    if (
      submittingRef.current ||
      confirmingRef.current
    ) {
      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/admin/complaints");
    }
  }

  function handleRetry() {
    if (submittingRef.current) return;

    setLoading(true);
    setReloadKey((previous) => previous + 1);
  }

  function handleSuccess() {
    if (!activeRef.current) return;

    showAlert(
      "Status Updated",
      "The complaint status and maintenance history have been saved successfully.",
      () => {
        if (!activeRef.current) return;

        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace({
            pathname: "/admin/complaint/[id]",
            params: { id: complaintId },
          });
        }
      }
    );
  }

  async function submitStatusUpdate() {
    if (
      submittingRef.current ||
      !isAdmin ||
      !currentComplaint ||
      !activeRef.current
    ) {
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    const newStatus = selectedStatus;
    const cleanStaffName = staffName.trim();
    const cleanRemarks = remarks.trim();
    const maintenanceVerified = verified;

    let previousHistoryIds = null;

    try {
      const previousHistory =
        await getComplaintStatusHistory(complaintId);

      previousHistoryIds = new Set(
        previousHistory.map((item) => item.id)
      );

      if (!activeRef.current) return;

      await updateComplaintStatus(
        complaintId,
        newStatus,
        cleanStaffName,
        cleanRemarks,
        maintenanceVerified
      );

      handleSuccess();
    } catch (error) {
      console.warn(
        "Status update failed:",
        error.message
      );

      if (!activeRef.current) return;

      try {
        const [latestComplaint, latestHistory] =
          await Promise.all([
            getComplaintById(complaintId),
            getComplaintStatusHistory(complaintId),
          ]);

        if (!activeRef.current) return;

        const matchingUpdate =
          previousHistoryIds !== null &&
          latestHistory.some(
            (item) =>
              !previousHistoryIds.has(item.id) &&
              item.updated_by === user.id &&
              item.old_status === currentComplaint.status &&
              item.new_status === newStatus &&
              item.staff_name === cleanStaffName &&
              item.remarks === cleanRemarks &&
              item.verified === maintenanceVerified
          );

        if (
          matchingUpdate &&
          latestComplaint?.status === newStatus
        ) {
          handleSuccess();
          return;
        }

        if (!latestComplaint) {
          setComplaint(null);

          showAlert(
            "Complaint Not Found",
            "The complaint is no longer available."
          );

          return;
        }

        if (
          latestComplaint.status !==
          currentComplaint.status
        ) {
          setComplaint(latestComplaint);
          setSelectedStatus("");

          showAlert(
            "Complaint Status Changed",
            "The complaint status has changed. Review its latest status before continuing."
          );

          return;
        }
      } catch (checkError) {
        console.warn(
          "Unable to verify update result:",
          checkError.message
        );
      }

      if (activeRef.current) {
        showAlert(
          "Status Update Failed",
          "Unable to confirm the status update. Please check your connection and try again. Your entered information has been preserved."
        );
      }
    } finally {
      submittingRef.current = false;

      if (activeRef.current) {
        setIsSubmitting(false);
      }
    }
  }

  function handleUpdate() {
    if (
      submittingRef.current ||
      confirmingRef.current
    ) {
      return;
    }

    if (!isAdmin || !currentComplaint) {
      showAlert(
        "Unauthorized Access",
        "You are not authorized to update this complaint."
      );

      return;
    }

    if (currentComplaint.status === "Resolved") {
      showAlert(
        "Complaint Already Resolved",
        "This complaint cannot be updated."
      );

      return;
    }

    if (!selectedStatus) {
      showAlert(
        "Status Required",
        "Please select a new complaint status."
      );

      return;
    }

    if (
      !statuses.some(
        (item) => item.name === selectedStatus
      ) ||
      selectedStatus === currentComplaint.status
    ) {
      showAlert(
        "Invalid Status",
        "Please select a valid new status."
      );

      return;
    }

    if (!staffName.trim()) {
      showAlert(
        "Staff Name Required",
        "Please enter the maintenance staff name."
      );

      return;
    }

    if (staffName.trim().length > 100) {
      showAlert(
        "Staff Name Too Long",
        "Staff name cannot exceed 100 characters."
      );

      return;
    }

    if (!remarks.trim()) {
      showAlert(
        "Remarks Required",
        "Please enter the maintenance staff remarks."
      );

      return;
    }

    if (remarks.trim().length > 1000) {
      showAlert(
        "Remarks Too Long",
        "Remarks cannot exceed 1000 characters."
      );

      return;
    }

    if (
      selectedStatus === "Resolved" &&
      !verified
    ) {
      showAlert(
        "Verification Required",
        "Verify the maintenance staff response before resolving this complaint."
      );

      return;
    }

    const message =
      `Complaint: ${currentComplaint.complaintNo}\n\n` +
      `Current Status: ${currentComplaint.status}\n` +
      `New Status: ${selectedStatus}\n\n` +
      `Staff: ${staffName.trim()}\n` +
      `Verified: ${verified ? "Yes" : "No"}`;

    confirmingRef.current = true;

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        `Confirm Status Update\n\n${message}`
      );

      confirmingRef.current = false;

      if (confirmed) {
        submitStatusUpdate();
      }
    } else {
      Alert.alert(
        "Confirm Status Update",
        message,
        [
          {
            text: "Cancel",
            style: "cancel",
            onPress: () => {
              confirmingRef.current = false;
            },
          },
          {
            text: "Confirm",
            onPress: () => {
              confirmingRef.current = false;
              submitStatusUpdate();
            },
          },
        ],
        { cancelable: false }
      );
    }
  }

  const availableStatuses = statuses.filter(
    (item) => item.name !== currentComplaint?.status
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : Platform.OS === "android"
              ? "height"
              : undefined
        }
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View style={styles.header}>
            <Pressable
              style={styles.backButton}
              onPress={handleBack}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityLabel="Go back"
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

              <Text style={styles.backText}>Back</Text>
            </Pressable>

            <Text style={styles.title}>
              Update Status
            </Text>

            <Text style={styles.subtitle}>
              Review and update complaint progress.
            </Text>
          </View>

          <View style={styles.content}>
            {loading ? (
              <View style={styles.card}>
                <View style={styles.centerBox}>
                  <ActivityIndicator
                    size="large"
                    color={COLORS.secondary}
                  />

                  <Text style={styles.notFoundText}>
                    Loading complaint information...
                  </Text>
                </View>
              </View>
            ) : error ? (
              <View style={styles.card}>
                <Text style={styles.notFoundTitle}>
                  Unable to Load Complaint
                </Text>

                <Text style={styles.errorText}>
                  {error}
                </Text>

                <CustomButton
                  title="Try Again"
                  onPress={handleRetry}
                />
              </View>
            ) : !currentComplaint ? (
              <View style={styles.card}>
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
              </View>
            ) : currentComplaint.status === "Resolved" ? (
              <View style={styles.card}>
                <SymbolView
                  name={{
                    ios: "checkmark.circle.fill",
                    android: "check_circle",
                    web: "check_circle",
                  }}
                  size={44}
                  tintColor={COLORS.resolved}
                  style={{ alignSelf: "center" }}
                />

                <Text style={styles.notFoundTitle}>
                  Complaint Already Resolved
                </Text>

                <Text style={styles.notFoundText}>
                  This complaint cannot be updated.
                </Text>

                <CustomButton
                  title="View Complaint Details"
                  onPress={() =>
                    router.replace({
                      pathname: "/admin/complaint/[id]",
                      params: { id: complaintId },
                    })
                  }
                />
              </View>
            ) : (
              <>
                <View style={styles.card}>
                  <Text style={styles.complaintId}>
                    {currentComplaint.complaintNo}
                  </Text>

                  <Text style={styles.complaintTitle}>
                    {currentComplaint.title}
                  </Text>

                  <View style={styles.statusRow}>
                    <Text style={styles.label}>
                      Current Status
                    </Text>

                    <StatusBadge
                      status={currentComplaint.status}
                    />
                  </View>
                </View>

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
                        disabled={isSubmitting}
                        accessibilityRole="radio"
                        accessibilityState={{
                          checked: isSelected,
                          disabled: isSubmitting,
                        }}
                        style={[
                          styles.statusOption,
                          isSelected && {
                            borderColor: item.color,
                            backgroundColor: item.background,
                          },
                        ]}
                        onPress={() =>
                          setSelectedStatus(item.name)
                        }
                      >
                        <View
                          style={[
                            styles.radio,
                            { borderColor: item.color },
                          ]}
                        >
                          {isSelected && (
                            <View
                              style={[
                                styles.radioInner,
                                {
                                  backgroundColor: item.color,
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
                            style={styles.optionDescription}
                          >
                            {item.description}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.card}>
                  <Text style={styles.heading}>
                    Maintenance Information
                  </Text>

                  <View style={styles.remarksSection}>
                    <Text style={styles.inputLabel}>
                      Staff Name
                    </Text>

                    <TextInput
                      style={styles.staffInput}
                      placeholder="Enter maintenance staff name"
                      placeholderTextColor={COLORS.muted}
                      value={staffName}
                      onChangeText={setStaffName}
                      editable={!isSubmitting}
                      maxLength={100}
                      accessibilityLabel="Maintenance staff name"
                    />
                  </View>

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
                      editable={!isSubmitting}
                      maxLength={1000}
                      multiline
                      numberOfLines={4}
                      textAlignVertical="top"
                      accessibilityLabel="Maintenance staff remarks"
                    />

                    <Text style={styles.characterCount}>
                      {remarks.length}/1000
                    </Text>
                  </View>

                  <View style={styles.verificationRow}>
                    <View style={styles.verificationInfo}>
                      <Text style={styles.verificationTitle}>
                        Maintenance Verified
                      </Text>

                      <Text style={styles.verificationText}>
                        Confirm that you have verified
                        the maintenance staff response.
                      </Text>
                    </View>

                    <Switch
                      value={verified}
                      onValueChange={setVerified}
                      disabled={isSubmitting}
                      accessibilityLabel="Maintenance verified"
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
                    Resolved complaints cannot be reopened.
                  </Text>
                </View>

                <Pressable
                  style={[
                    styles.submitButton,
                    isSubmitting && styles.disabledButton,
                  ]}
                  onPress={handleUpdate}
                  disabled={isSubmitting}
                  accessibilityRole="button"
                  accessibilityState={{
                    disabled: isSubmitting,
                    busy: isSubmitting,
                  }}
                >
                  {isSubmitting && (
                    <ActivityIndicator
                      size="small"
                      color={COLORS.white}
                    />
                  )}

                  <Text style={styles.submitButtonText}>
                    {isSubmitting
                      ? "Updating Status..."
                      : "Update Status"}
                  </Text>
                </Pressable>
              </>
            )}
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
    paddingBottom: 30,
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

  staffInput: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: COLORS.text,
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

  characterCount: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: "right",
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

  centerBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    gap: 14,
  },

  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },

  submitButton: {
    backgroundColor: COLORS.secondary,
    borderRadius: 10,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  disabledButton: {
    opacity: 0.6,
  },

  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },
});
