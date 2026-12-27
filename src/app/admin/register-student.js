import { useRef, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";
import { registerStudent } from "../../services/studentService";

import CustomInput from "../../components/CustomInput";

const departments = [
  "Software Engineering",
  "Computer Science",
  "Information Technology",
  "Data Science",
];

const semesters = [1, 2, 3, 4, 5, 6, 7, 8];

// Cross-platform alert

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

// Cross-platform confirmation

function confirmAction(title, message, onConfirm, onCancel) {
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    } else {
      onCancel?.();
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

export default function RegisterStudent() {
  const router = useRouter();
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState(null);
  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  const submittingRef = useRef(false);
  const confirmingRef = useRef(false);

  const isAdmin =
    user?.role === "admin" &&
    user?.status === "Active";

  const hasUnsavedChanges =
    name !== "" ||
    rollNo !== "" ||
    email !== "" ||
    department !== "" ||
    semester !== null ||
    password !== "" ||
    confirmPassword !== "";

  // Navigate back to students listing

  function navigateBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/admin/students");
    }
  }

  // Handle unsaved form data

  function handleBack() {
    if (
      submittingRef.current ||
      confirmingRef.current
    ) {
      return;
    }

    if (!hasUnsavedChanges) {
      navigateBack();
      return;
    }

    confirmingRef.current = true;

    confirmAction(
      "Discard Changes?",
      "Student information has not been saved. Do you want to leave this screen?",
      () => {
        confirmingRef.current = false;
        navigateBack();
      },
      () => {
        confirmingRef.current = false;
      }
    );
  }

  // Clear registration form

  function resetForm() {
    setName("");
    setRollNo("");
    setEmail("");
    setDepartment("");
    setSemester(null);
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setError("");
  }

  // Submit registration to backend

  async function submitRegistration(studentData) {
    if (submittingRef.current) {
      return;
    }

    if (!isAdmin) {
      showAlert(
        "Access Denied",
        "Only active administrators can register students."
      );
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setError("");
    setShowPassword(false);

    try {
      const student = await registerStudent(studentData);

      resetForm();

      showAlert(
        "Registration Successful",
        `${student.name} has been registered successfully.\n\n` +
          `Roll Number: ${student.rollNo}\n` +
          `Email: ${student.email}\n\n` +
          "The student can now log in using the registered credentials.",
        () => {
          router.replace("/admin/students");
        }
      );
    } catch (registrationError) {
      const message =
        registrationError?.message ||
        "Unable to register student. Please try again.";

      setError(message);

      showAlert(
        "Registration Failed",
        message
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  // Registration validation

  function handleRegister() {
    if (
      submittingRef.current ||
      confirmingRef.current
    ) {
      return;
    }

    if (!isAdmin) {
      showAlert(
        "Access Denied",
        "Only active administrators can register students."
      );
      return;
    }

    setError("");

    const normalizedName = name.trim();

    const normalizedEmail =
      email.trim().toLowerCase();

    const normalizedRollNo =
      rollNo.trim().toUpperCase();

    // Required fields validation

    if (
      !normalizedName ||
      !normalizedRollNo ||
      !normalizedEmail ||
      !department ||
      !semester ||
      !password.trim() ||
      !confirmPassword.trim()
    ) {
      showAlert(
        "Required Fields",
        "Please complete all fields."
      );
      return;
    }

    // Field length validation

    if (
      normalizedName.length > 100 ||
      normalizedRollNo.length > 30 ||
      normalizedEmail.length > 254 ||
      department.length > 100
    ) {
      showAlert(
        "Invalid Information",
        "One or more fields exceed the allowed length."
      );
      return;
    }

    // Email validation

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      showAlert(
        "Invalid Email",
        "Please enter a valid email address."
      );
      return;
    }

    // Department validation

    if (!departments.includes(department)) {
      showAlert(
        "Invalid Department",
        "Please select a valid department."
      );
      return;
    }

    // Semester validation

    if (!semesters.includes(semester)) {
      showAlert(
        "Invalid Semester",
        "Please select a semester between 1 and 8."
      );
      return;
    }

    // Password validation

    if (password.length < 8) {
      showAlert(
        "Weak Password",
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      showAlert(
        "Password Mismatch",
        "Passwords do not match."
      );
      return;
    }

    // Prepare validated student information

    const studentData = {
      name: normalizedName,
      rollNo: normalizedRollNo,
      email: normalizedEmail,
      department,
      semester,
      password,
    };

    // Confirm before registration

    confirmingRef.current = true;

    confirmAction(
      "Confirm Registration",
      `Name: ${studentData.name}\n` +
        `Roll No: ${studentData.rollNo}\n` +
        `Email: ${studentData.email}\n` +
        `Department: ${studentData.department}\n` +
        `Semester: ${studentData.semester}\n\n` +
        "Do you want to create this student account?",
      () => {
        confirmingRef.current = false;
        submitRegistration(studentData);
      },
      () => {
        confirmingRef.current = false;
      }
    );
  }

  // Prevent form changes during registration

  function updateField(setter, value) {
    if (
      submittingRef.current ||
      confirmingRef.current
    ) {
      return;
    }

    setter(value);
    setError("");
  }

  return (
    <SafeAreaView style={styles.container}>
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
          {/* Header */}

          <View style={styles.header}>
            <Pressable
              style={[
                styles.backButton,
                isSubmitting && styles.disabledControl,
              ]}
              onPress={handleBack}
              disabled={isSubmitting}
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
              Register Student
            </Text>

            <Text style={styles.subtitle}>
              Create an authorized student account.
            </Text>
          </View>

          <View style={styles.content}>
            {/* Authorization Notice */}

            <View style={styles.infoBox}>
              <SymbolView
                name={{
                  ios: "checkmark.shield",
                  android: "verified_user",
                  web: "verified_user",
                }}
                size={28}
                tintColor={COLORS.secondary}
              />

              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>
                  Authorized Registration
                </Text>

                <Text style={styles.infoText}>
                  Only administrators can register
                  students and provide login credentials.
                </Text>
              </View>
            </View>

            {!isAdmin ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorTitle}>
                  Access Denied
                </Text>

                <Text style={styles.errorText}>
                  Only active administrators can
                  register student accounts.
                </Text>
              </View>
            ) : (
              <>
                {/* Personal Information */}

                <View
                  style={[
                    styles.card,
                    isSubmitting && styles.disabledControl,
                  ]}
                  pointerEvents={
                    isSubmitting ? "none" : "auto"
                  }
                >
                  <Text style={styles.heading}>
                    Personal Information
                  </Text>

                  <CustomInput
                    label="Full Name"
                    placeholder="Enter student full name"
                    value={name}
                    onChangeText={(value) =>
                      updateField(setName, value)
                    }
                  />

                  <CustomInput
                    label="Roll Number"
                    placeholder="Enter university roll number"
                    value={rollNo}
                    onChangeText={(value) =>
                      updateField(setRollNo, value)
                    }
                  />

                  <CustomInput
                    label="Email Address"
                    placeholder="Enter student email"
                    value={email}
                    onChangeText={(value) =>
                      updateField(setEmail, value)
                    }
                    keyboardType="email-address"
                  />
                </View>

                {/* Academic Information */}

                <View
                  style={[
                    styles.card,
                    isSubmitting && styles.disabledControl,
                  ]}
                >
                  <Text style={styles.heading}>
                    Academic Information
                  </Text>

                  <Text style={styles.label}>
                    Department
                  </Text>

                  {departments.map((item) => (
                    <Pressable
                      key={item}
                      disabled={isSubmitting}
                      style={[
                        styles.departmentOption,
                        department === item &&
                          styles.selectedDepartment,
                      ]}
                      onPress={() =>
                        updateField(setDepartment, item)
                      }
                    >
                      <View
                        style={[
                          styles.radio,
                          department === item &&
                            styles.selectedRadio,
                        ]}
                      >
                        {department === item && (
                          <View style={styles.radioInner} />
                        )}
                      </View>

                      <Text
                        style={[
                          styles.departmentText,
                          department === item &&
                            styles.selectedDepartmentText,
                        ]}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  ))}

                  <Text style={styles.label}>
                    Semester
                  </Text>

                  <View style={styles.semesterGrid}>
                    {semesters.map((item) => (
                      <Pressable
                        key={item}
                        disabled={isSubmitting}
                        style={[
                          styles.semesterButton,
                          semester === item &&
                            styles.selectedSemester,
                        ]}
                        onPress={() =>
                          updateField(setSemester, item)
                        }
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
                </View>

                {/* Login Credentials */}

                <View
                  style={[
                    styles.card,
                    isSubmitting && styles.disabledControl,
                  ]}
                  pointerEvents={
                    isSubmitting ? "none" : "auto"
                  }
                >
                  <Text style={styles.heading}>
                    Login Credentials
                  </Text>

                  <CustomInput
                    label="Password"
                    placeholder="Create temporary password"
                    value={password}
                    onChangeText={(value) =>
                      updateField(setPassword, value)
                    }
                    secureTextEntry={!showPassword}
                  />

                  <CustomInput
                    label="Confirm Password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChangeText={(value) =>
                      updateField(setConfirmPassword, value)
                    }
                    secureTextEntry={!showPassword}
                  />

                  <Pressable
                    style={styles.passwordToggle}
                    disabled={isSubmitting}
                    onPress={() =>
                      setShowPassword(
                        (previous) => !previous
                      )
                    }
                  >
                    <SymbolView
                      name={
                        showPassword
                          ? {
                              ios: "eye.slash",
                              android: "visibility_off",
                              web: "visibility_off",
                            }
                          : {
                              ios: "eye",
                              android: "visibility",
                              web: "visibility",
                            }
                      }
                      size={22}
                      tintColor={COLORS.secondary}
                    />

                    <Text style={styles.toggleText}>
                      {showPassword
                        ? "Hide Passwords"
                        : "Show Passwords"}
                    </Text>
                  </Pressable>

                  <Text style={styles.passwordHint}>
                    Password must contain at least
                    8 characters.
                  </Text>
                </View>

                {/* Backend Error Message */}

                {error !== "" && (
                  <View style={styles.errorBox}>
                    <SymbolView
                      name={{
                        ios: "exclamationmark.circle",
                        android: "error_outline",
                        web: "error_outline",
                      }}
                      size={24}
                      tintColor={COLORS.danger}
                    />

                    <View style={styles.errorContent}>
                      <Text style={styles.errorTitle}>
                        Registration Failed
                      </Text>

                      <Text style={styles.errorText}>
                        {error}
                      </Text>
                    </View>
                  </View>
                )}

                {/* Registration Button */}

                <Pressable
                  style={[
                    styles.registerButton,
                    isSubmitting &&
                      styles.disabledButton,
                  ]}
                  onPress={handleRegister}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <ActivityIndicator
                        size="small"
                        color={COLORS.white}
                      />

                      <Text style={styles.registerButtonText}>
                        Registering Student...
                      </Text>
                    </>
                  ) : (
                    <Text style={styles.registerButtonText}>
                      Register Student
                    </Text>
                  )}
                </Pressable>

                {isSubmitting && (
                  <Text style={styles.loadingText}>
                    Creating the student account securely.
                    Please wait.
                  </Text>
                )}

                <Text style={styles.footer}>
                  New accounts will be assigned the
                  Student role and activated automatically.
                </Text>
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

  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#E0F2F1",
    padding: 15,
    borderRadius: 10,
    gap: 12,
  },

  infoContent: {
    flex: 1,
    gap: 6,
  },

  infoTitle: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "bold",
  },

  infoText: {
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 20,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 18,
    gap: 12,
    elevation: 2,
  },

  heading: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
  },

  label: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
  },

  departmentOption: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    borderRadius: 9,
    gap: 10,
  },

  selectedDepartment: {
    backgroundColor: "#E0F2F1",
    borderColor: COLORS.secondary,
  },

  departmentText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
  },

  selectedDepartmentText: {
    color: COLORS.secondary,
    fontWeight: "600",
  },

  radio: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },

  selectedRadio: {
    borderColor: COLORS.secondary,
  },

  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.secondary,
  },

  semesterGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  semesterButton: {
    width: "22%",
    paddingVertical: 13,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    alignItems: "center",
  },

  selectedSemester: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },

  semesterText: {
    color: COLORS.muted,
    fontSize: 16,
    fontWeight: "600",
  },

  selectedSemesterText: {
    color: COLORS.white,
  },

  passwordToggle: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
  },

  toggleText: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: "600",
  },

  passwordHint: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 19,
  },

  errorBox: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 14,
    borderRadius: 10,
    gap: 10,
  },

  errorContent: {
    flex: 1,
    gap: 5,
  },

  errorTitle: {
    color: COLORS.danger,
    fontSize: 15,
    fontWeight: "bold",
  },

  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    lineHeight: 20,
  },

  registerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.secondary,
    borderRadius: 10,
    padding: 15,
    gap: 10,
  },

  registerButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },

  disabledButton: {
    opacity: 0.7,
  },

  disabledControl: {
    opacity: 0.6,
  },

  loadingText: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },

  footer: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
  },
});