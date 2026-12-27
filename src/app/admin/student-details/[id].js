import { useCallback, useRef, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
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

import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import useRealtime from "../../../hooks/useRealtime";

import { getStudentComplaints } from "../../../services/complaintService";

import {
  getStudentById,
  updateStudentProfile,
  updateStudentStatus,
} from "../../../services/studentService";

import ComplaintCard from "../../../components/ComplaintCard";
import CustomButton from "../../../components/CustomButton";
import StatsCard from "../../../components/StatsCard";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Format registration date

function formatDate(value) {
  if (!value) {
    return "Not available";
  }

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

// Cross-platform alert

function showAlert(title, message) {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

// Cross-platform confirmation

function confirmAction(
  title,
  message,
  onConfirm,
  onCancel
) {
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    } else {
      onCancel();
    }
  } else {
    Alert.alert(
      title,
      message,
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: onCancel,
        },
        {
          text: "Confirm",
          onPress: onConfirm,
        },
      ],
      { cancelable: false }
    );
  }
}

// Reusable information row

function DetailRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.label}>{label}</Text>

      <Text style={styles.value}>
        {value ?? "Not available"}
      </Text>
    </View>
  );
}

// Reusable section heading

function SectionHeader({ title, icon }) {
  return (
    <View style={styles.sectionHeader}>
      <SymbolView
        name={icon}
        size={24}
        tintColor={COLORS.secondary}
      />

      <Text style={styles.heading}>{title}</Text>
    </View>
  );
}

export default function StudentDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();

  const studentId = Array.isArray(id) ? id[0] : id;

  const validId =
    typeof studentId === "string" &&
    UUID_PATTERN.test(studentId);

  const isAdmin =
    !!user?.id &&
    user.role === "admin" &&
    user.status === "Active";

  const [isFocused, setIsFocused] = useState(false);

  // Student and complaint data

  const [student, setStudent] = useState(null);

  const [studentComplaints, setStudentComplaints] =
    useState([]);

  // Loading and error states

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [complaintsLoading, setComplaintsLoading] =
    useState(true);

  const [complaintsError, setComplaintsError] =
    useState("");

  const [reloadKey, setReloadKey] = useState(0);

  const [
    complaintsReloadKey,
    setComplaintsReloadKey,
  ] = useState(0);

  // Profile editing states

  const [isEditing, setIsEditing] = useState(false);

  const [name, setName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");

  // Submission states

  const [isSaving, setIsSaving] = useState(false);

  const [isUpdatingStatus, setIsUpdatingStatus] =
    useState(false);

  const actionRef = useRef(false);
  const confirmingRef = useRef(false);
  const focusRef = useRef(null);
  const editingRef = useRef(false);
  const profileRequestRef = useRef(0);

  const busy = isSaving || isUpdatingStatus;

  // Selected student

  const currentStudent =
    isAdmin && student?.id === studentId
      ? student
      : null;

  const isActive =
    currentStudent?.status === "Active";

  const loadedStudentId = currentStudent?.id;

  // Track screen focus separately from data loading

  useFocusEffect(
    useCallback(() => {
      const focusToken = {};

      focusRef.current = focusToken;
      setIsFocused(true);

      return () => {
        if (focusRef.current === focusToken) {
          focusRef.current = null;
        }

        setIsFocused(false);
      };
    }, [studentId, user?.id, isAdmin])
  );

  // Reset data when the selected student changes

  useFocusEffect(
    useCallback(() => {
      profileRequestRef.current += 1;

      editingRef.current = false;

      setIsEditing(false);
      setStudent(null);
      setLoading(true);
      setError("");

      setStudentComplaints([]);
      setComplaintsLoading(true);
      setComplaintsError("");
    }, [studentId, user?.id, isAdmin])
  );

  // Realtime subscription eligibility

  const realtimeEnabled =
    isFocused && isAdmin && validId;

  // Profile realtime callback

  const handleProfileChange = useCallback(() => {
    if (
      editingRef.current ||
      actionRef.current ||
      confirmingRef.current
    ) {
      return;
    }

    setReloadKey((previous) => previous + 1);
  }, []);

  // Complaints realtime callback

  const handleComplaintsChange = useCallback(() => {
    setComplaintsReloadKey(
      (previous) => previous + 1
    );
  }, []);

  // Subscribe to selected student profile changes

  useRealtime(
    "profiles",
    handleProfileChange,
    realtimeEnabled && !isEditing && !busy,
    validId ? `id=eq.${studentId}` : null
  );

  // Subscribe to selected student's complaints

  useRealtime(
    "complaints",
    handleComplaintsChange,
    realtimeEnabled,
    validId ? `student_id=eq.${studentId}` : null
  );

  // Load student profile

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const requestId =
        ++profileRequestRef.current;

      function canApplyResult() {
        return (
          active &&
          requestId === profileRequestRef.current &&
          !editingRef.current &&
          !actionRef.current &&
          !confirmingRef.current
        );
      }

      async function loadStudent() {
        if (
          editingRef.current ||
          actionRef.current ||
          confirmingRef.current
        ) {
          return;
        }

        try {
          if (!isAdmin) {
            throw new Error("Unauthorized access.");
          }

          if (!validId) {
            throw new Error("Invalid student ID.");
          }

          const data = await getStudentById(studentId);

          if (canApplyResult()) {
            setStudent(data);
            setError("");
          }
        } catch (err) {
          console.error("Load student error:", err);

          if (canApplyResult()) {
            setError(
              err.message || "Unable to load student."
            );
          }
        } finally {
          if (canApplyResult()) {
            setLoading(false);
          }
        }
      }

      loadStudent();

      return () => {
        active = false;
      };
    }, [
      studentId,
      user?.id,
      isAdmin,
      validId,
      reloadKey,
    ])
  );

  // Load complaints belonging to selected student

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadComplaints() {
        if (
          loading ||
          !isAdmin ||
          !loadedStudentId ||
          loadedStudentId !== studentId
        ) {
          return;
        }

        try {
          const data = await getStudentComplaints(
            studentId
          );

          if (active) {
            setStudentComplaints(data);
            setComplaintsError("");
          }
        } catch (err) {
          console.error(
            "Load student complaints error:",
            err
          );

          if (active) {
            setComplaintsError(
              err.message ||
                "Unable to load student complaints."
            );
          }
        } finally {
          if (active) {
            setComplaintsLoading(false);
          }
        }
      }

      loadComplaints();

      return () => {
        active = false;
      };
    }, [
      studentId,
      loadedStudentId,
      loading,
      isAdmin,
      user?.id,
      complaintsReloadKey,
    ])
  );

  // Navigate back

  function navigateBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/admin/students");
    }
  }

  // Handle back navigation

  function handleBack() {
    if (actionRef.current || confirmingRef.current) {
      return;
    }

    if (isEditing) {
      const focusToken = focusRef.current;

      confirmingRef.current = true;

      confirmAction(
        "Discard Changes",
        "Are you sure you want to discard unsaved changes?",
        () => {
          confirmingRef.current = false;

          if (focusRef.current !== focusToken) {
            return;
          }

          editingRef.current = false;
          setIsEditing(false);

          navigateBack();
        },
        () => {
          confirmingRef.current = false;
        }
      );

      return;
    }

    navigateBack();
  }

  // Retry student request

  function handleRetry() {
    if (
      actionRef.current ||
      confirmingRef.current ||
      editingRef.current
    ) {
      return;
    }

    setLoading(true);
    setError("");

    setReloadKey((previous) => previous + 1);
  }

  // Retry complaints request

  function handleComplaintsRetry() {
    setComplaintsLoading(true);
    setComplaintsError("");

    setComplaintsReloadKey(
      (previous) => previous + 1
    );
  }

  // Open edit profile form

  function handleEditProfile() {
    if (
      !isAdmin ||
      !currentStudent ||
      actionRef.current ||
      confirmingRef.current
    ) {
      return;
    }

    // Prevent pending profile requests from
    // replacing data during editing.

    profileRequestRef.current += 1;
    editingRef.current = true;

    setName(currentStudent.name ?? "");
    setRollNo(currentStudent.rollNo ?? "");
    setDepartment(currentStudent.department ?? "");

    setSemester(
      String(currentStudent.semester ?? "")
    );

    setIsEditing(true);
  }

  // Cancel editing

  function handleCancelEdit() {
    if (actionRef.current || confirmingRef.current) {
      return;
    }

    editingRef.current = false;
    setIsEditing(false);

    // Retrieve latest profile after editing ends.

    setReloadKey((previous) => previous + 1);
  }

  // Save updated student profile

  async function saveProfile(updatedData, focusToken) {
    if (
      !isAdmin ||
      !currentStudent ||
      !focusToken ||
      focusRef.current !== focusToken ||
      actionRef.current
    ) {
      return;
    }

    profileRequestRef.current += 1;

    actionRef.current = true;
    setIsSaving(true);

    try {
      const updatedStudent =
        await updateStudentProfile(
          currentStudent.id,
          updatedData
        );

      if (focusRef.current === focusToken) {
        setStudent((previous) =>
          previous?.id === updatedStudent.id
            ? updatedStudent
            : previous
        );

        editingRef.current = false;
        setIsEditing(false);

        showAlert(
          "Profile Updated",
          "Student information has been updated successfully."
        );
      }
    } catch (err) {
      console.error("Update profile error:", err);

      if (focusRef.current === focusToken) {
        if (err.code === "23505") {
          showAlert(
            "Duplicate Roll Number",
            "This roll number is already assigned to another student."
          );
        } else {
          showAlert(
            "Update Failed",
            err.message ||
              "Unable to update student information."
          );
        }
      }
    } finally {
      actionRef.current = false;
      setIsSaving(false);

      if (
        focusRef.current === focusToken &&
        !editingRef.current
      ) {
        setReloadKey((previous) => previous + 1);
      }
    }
  }

  // Validate profile information

  function handleSaveProfile() {
    if (
      !isAdmin ||
      !currentStudent ||
      !isEditing ||
      actionRef.current ||
      confirmingRef.current
    ) {
      return;
    }

    const cleanName = name.trim();

    const cleanRollNo =
      rollNo.trim().toUpperCase();

    const cleanDepartment = department.trim();
    const cleanSemester = semester.trim();

    // Required fields validation

    if (
      !cleanName ||
      !cleanRollNo ||
      !cleanDepartment ||
      !cleanSemester
    ) {
      showAlert(
        "Required Fields",
        "Please complete all required fields."
      );

      return;
    }

    // Semester validation

    if (!/^[1-8]$/.test(cleanSemester)) {
      showAlert(
        "Invalid Semester",
        "Semester must be between 1 and 8."
      );

      return;
    }

    // Field length validation

    if (
      cleanName.length > 100 ||
      cleanRollNo.length > 30 ||
      cleanDepartment.length > 100
    ) {
      showAlert(
        "Invalid Information",
        "One or more fields exceed the allowed length."
      );

      return;
    }

    const updatedData = {
      name: cleanName,
      rollNo: cleanRollNo,
      department: cleanDepartment,
      semester: Number(cleanSemester),
    };

    // Check whether information has changed

    const hasChanges =
      updatedData.name !== currentStudent.name ||
      updatedData.rollNo !== currentStudent.rollNo ||
      updatedData.department !==
        currentStudent.department ||
      updatedData.semester !== currentStudent.semester;

    if (!hasChanges) {
      showAlert(
        "No Changes",
        "No student information has been changed."
      );

      return;
    }

    const focusToken = focusRef.current;

    confirmingRef.current = true;

    confirmAction(
      "Save Changes",
      "Are you sure you want to update this student's information?",
      () => {
        confirmingRef.current = false;

        saveProfile(updatedData, focusToken);
      },
      () => {
        confirmingRef.current = false;
      }
    );
  }

  // Update student account status

  async function changeAccountStatus(
    newStatus,
    focusToken
  ) {
    if (
      !isAdmin ||
      !currentStudent ||
      !focusToken ||
      focusRef.current !== focusToken ||
      actionRef.current
    ) {
      return;
    }

    profileRequestRef.current += 1;

    actionRef.current = true;
    setIsUpdatingStatus(true);

    try {
      const updatedStudent =
        await updateStudentStatus(
          currentStudent.id,
          newStatus
        );

      if (focusRef.current === focusToken) {
        setStudent((previous) =>
          previous?.id === updatedStudent.id
            ? updatedStudent
            : previous
        );

        showAlert(
          "Account Updated",
          newStatus === "Active"
            ? "Student account has been activated successfully."
            : "Student account has been deactivated successfully."
        );
      }
    } catch (err) {
      console.error(
        "Update account status error:",
        err
      );

      if (focusRef.current === focusToken) {
        showAlert(
          "Update Failed",
          err.message ||
            "Unable to update account status."
        );
      }
    } finally {
      actionRef.current = false;
      setIsUpdatingStatus(false);

      if (focusRef.current === focusToken) {
        setReloadKey((previous) => previous + 1);
      }
    }
  }

  // Confirm activation or deactivation

  function handleToggleStatus() {
    if (
      !isAdmin ||
      !currentStudent ||
      isEditing ||
      actionRef.current ||
      confirmingRef.current
    ) {
      return;
    }

    const newStatus = isActive
      ? "Inactive"
      : "Active";

    const title = isActive
      ? "Deactivate Account"
      : "Activate Account";

    const message = isActive
      ? `Are you sure you want to deactivate ${currentStudent.name}'s account?\n\nThe student will lose application access. Existing complaint records will be preserved.`
      : `Are you sure you want to activate ${currentStudent.name}'s account?\n\nThe student will regain application access.`;

    const focusToken = focusRef.current;

    confirmingRef.current = true;

    confirmAction(
      title,
      message,
      () => {
        confirmingRef.current = false;

        changeAccountStatus(
          newStatus,
          focusToken
        );
      },
      () => {
        confirmingRef.current = false;

        setReloadKey((previous) => previous + 1);
      }
    );
  }

  // Complaint navigation

  function handleComplaintPress(complaintId) {
    if (
      actionRef.current ||
      confirmingRef.current ||
      isEditing
    ) {
      return;
    }

    router.push({
      pathname: "/admin/complaint/[id]",
      params: {
        id: complaintId,
      },
    });
  }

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
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}

        <View style={styles.header}>
          <Pressable
            style={[
              styles.backButton,
              busy && styles.disabledButton,
            ]}
            onPress={handleBack}
            disabled={busy}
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

            <Text style={styles.backText}>
              Back
            </Text>
          </Pressable>

          <Text style={styles.title}>
            Student Details
          </Text>

          {/* Student Profile Summary */}

          {!loading && !error && currentStudent && (
            <View style={styles.profileRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(currentStudent.name ?? "")
                    .charAt(0)
                    .toUpperCase()}
                </Text>
              </View>

              <View style={styles.profileInfo}>
                <Text style={styles.name}>
                  {currentStudent.name}
                </Text>

                <Text style={styles.rollNo}>
                  {currentStudent.rollNo}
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
                    {currentStudent.status} Account
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Main Content */}

        <View style={styles.content}>
          {loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator
                size="large"
                color={COLORS.secondary}
              />

              <Text style={styles.emptyText}>
                Loading student details...
              </Text>
            </View>
          ) : error ? (
            <View style={styles.centerBox}>
              <SymbolView
                name={{
                  ios: "exclamationmark.triangle",
                  android: "warning",
                  web: "warning",
                }}
                size={48}
                tintColor={COLORS.danger}
              />

              <Text style={styles.notFoundTitle}>
                Unable to Load Student
              </Text>

              <Text style={styles.notFoundText}>
                {error}
              </Text>

              <View style={styles.fullWidth}>
                <CustomButton
                  title="Retry"
                  onPress={handleRetry}
                />
              </View>

              <View style={styles.fullWidth}>
                <CustomButton
                  title="Back to Students"
                  onPress={handleBack}
                />
              </View>
            </View>
          ) : !currentStudent ? (
            <View style={styles.centerBox}>
              <Text style={styles.notFoundTitle}>
                Student Not Found
              </Text>

              <Text style={styles.notFoundText}>
                The requested student is unavailable.
              </Text>

              <View style={styles.fullWidth}>
                <CustomButton
                  title="Back to Students"
                  onPress={handleBack}
                />
              </View>
            </View>
          ) : (
            <>
              {/* Personal Information */}

              <View style={styles.card}>
                <SectionHeader
                  title="Personal Information"
                  icon={{
                    ios: "person.crop.circle",
                    android: "account_circle",
                    web: "account_circle",
                  }}
                />

                <DetailRow
                  label="Student ID"
                  value={currentStudent.id}
                />

                <DetailRow
                  label="Full Name"
                  value={currentStudent.name}
                />

                <DetailRow
                  label="Email Address"
                  value={currentStudent.email}
                />

                <DetailRow
                  label="Registered On"
                  value={formatDate(
                    currentStudent.createdAt
                  )}
                />
              </View>

              {/* Academic Information */}

              <View style={styles.card}>
                <SectionHeader
                  title="Academic Information"
                  icon={{
                    ios: "graduationcap",
                    android: "school",
                    web: "school",
                  }}
                />

                <DetailRow
                  label="Roll Number"
                  value={
                    currentStudent.rollNo ||
                    "Not available"
                  }
                />

                <DetailRow
                  label="Department"
                  value={
                    currentStudent.department ||
                    "Not available"
                  }
                />

                <DetailRow
                  label="Semester"
                  value={currentStudent.semester}
                />
              </View>

              {/* Account Information */}

              <View style={styles.card}>
                <SectionHeader
                  title="Account Information"
                  icon={{
                    ios: "checkmark.shield",
                    android: "verified_user",
                    web: "verified_user",
                  }}
                />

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
                      {currentStudent.status}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Student Account Management */}

              <View style={styles.card}>
                <SectionHeader
                  title="Manage Student Account"
                  icon={{
                    ios: "person.crop.circle.badge.checkmark",
                    android: "manage_accounts",
                    web: "manage_accounts",
                  }}
                />

                {!isEditing ? (
                  <>
                    {/* Edit Profile Button */}

                    <Pressable
                      style={[
                        styles.editButton,
                        busy && styles.disabledButton,
                      ]}
                      onPress={handleEditProfile}
                      disabled={busy}
                      accessibilityRole="button"
                    >
                      <SymbolView
                        name={{
                          ios: "pencil",
                          android: "edit",
                          web: "edit",
                        }}
                        size={21}
                        tintColor={COLORS.white}
                      />

                      <Text
                        style={styles.actionButtonText}
                      >
                        Edit Profile
                      </Text>
                    </Pressable>

                    {/* Activate or Deactivate Button */}

                    <Pressable
                      style={[
                        styles.accountButton,
                        {
                          backgroundColor: isActive
                            ? COLORS.danger
                            : COLORS.resolved,
                        },
                        busy && styles.disabledButton,
                      ]}
                      onPress={handleToggleStatus}
                      disabled={busy}
                      accessibilityRole="button"
                    >
                      {isUpdatingStatus ? (
                        <ActivityIndicator
                          size="small"
                          color={COLORS.white}
                        />
                      ) : (
                        <SymbolView
                          name={{
                            ios: isActive
                              ? "lock.fill"
                              : "lock.open.fill",
                            android: isActive
                              ? "lock"
                              : "lock_open",
                            web: isActive
                              ? "lock"
                              : "lock_open",
                          }}
                          size={21}
                          tintColor={COLORS.white}
                        />
                      )}

                      <Text
                        style={styles.actionButtonText}
                      >
                        {isUpdatingStatus
                          ? "Updating Account..."
                          : isActive
                            ? "Deactivate Account"
                            : "Activate Account"}
                      </Text>
                    </Pressable>

                    {/* Account Notice */}

                    <View style={styles.accountNotice}>
                      <SymbolView
                        name={{
                          ios: "info.circle",
                          android: "info",
                          web: "info",
                        }}
                        size={20}
                        tintColor={COLORS.secondary}
                      />

                      <Text
                        style={styles.accountNoticeText}
                      >
                        {isActive
                          ? "Deactivation prevents the student from accessing the application without deleting existing complaint records."
                          : "This account is currently inactive. Activate the account to restore student access."}
                      </Text>
                    </View>
                  </>
                ) : (
                  <View style={styles.editForm}>
                    {/* Edit Profile Form */}

                    <Text style={styles.heading}>
                      Edit Student Profile
                    </Text>

                    <Text style={styles.formDescription}>
                      Update personal and academic
                      information.
                    </Text>

                    {/* Full Name */}

                    <Text style={styles.inputLabel}>
                      Full Name *
                    </Text>

                    <TextInput
                      style={styles.formInput}
                      value={name}
                      onChangeText={setName}
                      placeholder="Enter full name"
                      placeholderTextColor={COLORS.muted}
                      autoCapitalize="words"
                      maxLength={100}
                      editable={!busy}
                      accessibilityLabel="Full name"
                    />

                    {/* Roll Number */}

                    <Text style={styles.inputLabel}>
                      Roll Number *
                    </Text>

                    <TextInput
                      style={styles.formInput}
                      value={rollNo}
                      onChangeText={setRollNo}
                      placeholder="Enter roll number"
                      placeholderTextColor={COLORS.muted}
                      autoCapitalize="characters"
                      autoCorrect={false}
                      maxLength={30}
                      editable={!busy}
                      accessibilityLabel="Roll number"
                    />

                    {/* Department */}

                    <Text style={styles.inputLabel}>
                      Department *
                    </Text>

                    <TextInput
                      style={styles.formInput}
                      value={department}
                      onChangeText={setDepartment}
                      placeholder="Enter department"
                      placeholderTextColor={COLORS.muted}
                      autoCapitalize="words"
                      maxLength={100}
                      editable={!busy}
                      accessibilityLabel="Department"
                    />

                    {/* Semester */}

                    <Text style={styles.inputLabel}>
                      Semester *
                    </Text>

                    <View style={styles.semesterRow}>
                      {[
                        "1",
                        "2",
                        "3",
                        "4",
                        "5",
                        "6",
                        "7",
                        "8",
                      ].map((item) => (
                        <Pressable
                          key={item}
                          style={[
                            styles.semesterButton,
                            semester === item &&
                              styles.selectedSemester,
                          ]}
                          onPress={() =>
                            setSemester(item)
                          }
                          disabled={busy}
                          accessibilityRole="button"
                          accessibilityLabel={`Semester ${item}`}
                          accessibilityState={{
                            selected: semester === item,
                          }}
                        >
                          <Text
                            style={[
                              styles.semesterText,
                              semester === item &&
                                styles.selectedSemesterText,
                            ]}
                          >
                            {item}
                          </Text>
                        </Pressable>
                      ))}
                    </View>

                    {/* Read-only Email Address */}

                    <Text style={styles.inputLabel}>
                      Email Address
                    </Text>

                    <View style={styles.readOnlyInput}>
                      <Text style={styles.readOnlyText}>
                        {currentStudent.email}
                      </Text>

                      <SymbolView
                        name={{
                          ios: "lock.fill",
                          android: "lock",
                          web: "lock",
                        }}
                        size={18}
                        tintColor={COLORS.muted}
                      />
                    </View>

                    <Text style={styles.helperText}>
                      Email address and account role
                      cannot be changed through profile
                      editing.
                    </Text>

                    {/* Save and Cancel Buttons */}

                    <View style={styles.formActions}>
                      <Pressable
                        style={[
                          styles.cancelButton,
                          busy && styles.disabledButton,
                        ]}
                        onPress={handleCancelEdit}
                        disabled={busy}
                        accessibilityRole="button"
                      >
                        <Text
                          style={styles.cancelButtonText}
                        >
                          Cancel
                        </Text>
                      </Pressable>

                      <Pressable
                        style={[
                          styles.saveButton,
                          busy && styles.disabledButton,
                        ]}
                        onPress={handleSaveProfile}
                        disabled={busy}
                        accessibilityRole="button"
                      >
                        {isSaving && (
                          <ActivityIndicator
                            size="small"
                            color={COLORS.white}
                          />
                        )}

                        <Text
                          style={styles.actionButtonText}
                        >
                          {isSaving
                            ? "Saving..."
                            : "Save Changes"}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>

              {/* Complaint Statistics and History */}

              <Text style={styles.heading}>
                Complaint Statistics
              </Text>

              {complaintsLoading ? (
                <View style={styles.card}>
                  <ActivityIndicator
                    size="large"
                    color={COLORS.secondary}
                  />

                  <Text style={styles.emptyText}>
                    Loading student complaints...
                  </Text>
                </View>
              ) : complaintsError ? (
                <View style={styles.card}>
                  <Text style={styles.emptyTitle}>
                    Unable to Load Complaints
                  </Text>

                  <Text style={styles.emptyText}>
                    {complaintsError}
                  </Text>

                  <CustomButton
                    title="Retry"
                    onPress={handleComplaintsRetry}
                  />
                </View>
              ) : (
                <>
                  {/* Complaint Statistics */}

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
                          handleComplaintPress(item.id)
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
                </>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Complete Screen Styling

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

  // Account Management Styles

  editButton: {
    backgroundColor: COLORS.secondary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 10,
    gap: 8,
  },

  accountButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 10,
    gap: 8,
  },

  actionButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
  },

  disabledButton: {
    opacity: 0.6,
  },

  accountNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#F0FDFA",
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },

  accountNoticeText: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 13,
    lineHeight: 20,
  },

  // Edit Profile Form Styles

  editForm: {
    gap: 12,
  },

  formDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
  },

  inputLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
  },

  formInput: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 13,
    color: COLORS.text,
    fontSize: 15,
  },

  semesterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  semesterButton: {
    minWidth: 42,
    height: 42,
    paddingHorizontal: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
  },

  selectedSemester: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },

  semesterText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
  },

  selectedSemesterText: {
    color: COLORS.white,
  },

  readOnlyInput: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 13,
    gap: 8,
  },

  readOnlyText: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 14,
  },

  helperText: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
  },

  formActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },

  cancelButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
  },

  cancelButtonText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
  },

  saveButton: {
    flex: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.secondary,
    borderRadius: 10,
    padding: 14,
    gap: 8,
  },

  // Complaint Statistics Styles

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

  // Empty State Styles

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
    textAlign: "center",
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },

  // Loading and Error Styles

  centerBox: {
    flex: 1,
    minHeight: 300,
    justifyContent: "center",
    alignItems: "center",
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

  fullWidth: {
    width: "100%",
    maxWidth: 300,
  },
});