import { useState } from "react";

import {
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
import { students } from "../../data/students";
import { users } from "../../data/users";

import CustomButton from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";

const departments = [
  "Software Engineering",
  "Computer Science",
  "Information Technology",
  "Data Science",
];

const semesters = [1, 2, 3, 4, 5, 6, 7, 8];

export default function RegisterStudent() {
  const router = useRouter();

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

  // Registration validation

  function handleRegister() {
    if (
      !name.trim() ||
      !rollNo.trim() ||
      !email.trim() ||
      !department ||
      !semester ||
      !password.trim() ||
      !confirmPassword.trim()
    ) {
      Alert.alert(
        "Required Fields",
        "Please complete all fields."
      );
      return;
    }

    const normalizedEmail =
      email.trim().toLowerCase();

    const normalizedRollNo =
      rollNo.trim().toUpperCase();

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      Alert.alert(
        "Invalid Email",
        "Please enter a valid email address."
      );
      return;
    }

    const existingRollNo = students.some(
      (item) =>
        item.rollNo.toUpperCase() ===
        normalizedRollNo
    );

    if (existingRollNo) {
      Alert.alert(
        "Duplicate Roll Number",
        "A student with this roll number already exists."
      );
      return;
    }

    const existingEmail =
      students.some(
        (item) =>
          item.email.toLowerCase() === normalizedEmail
      ) ||
      users.some(
        (item) =>
          item.email.toLowerCase() === normalizedEmail
      );

    if (existingEmail) {
      Alert.alert(
        "Duplicate Email",
        "This email address is already registered."
      );
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        "Weak Password",
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        "Password Mismatch",
        "Passwords do not match."
      );
      return;
    }

    Alert.alert(
      "Confirm Registration",
      `Name: ${name.trim()}\n` +
        `Roll No: ${normalizedRollNo}\n` +
        `Email: ${normalizedEmail}\n` +
        `Department: ${department}\n` +
        `Semester: ${semester}`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Confirm",
          onPress: () => {
            Alert.alert(
              "Registration Preview",
              "Student information has been validated successfully. Account creation will be available after backend integration.",
              [
                {
                  text: "OK",
                  onPress: () => router.back(),
                },
              ]
            );
          },
        },
      ]
    );
  }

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

            {/* Personal Information */}

            <View style={styles.card}>
              <Text style={styles.heading}>
                Personal Information
              </Text>

              <CustomInput
                label="Full Name"
                placeholder="Enter student full name"
                value={name}
                onChangeText={setName}
              />

              <CustomInput
                label="Roll Number"
                placeholder="Enter university roll number"
                value={rollNo}
                onChangeText={setRollNo}
              />

              <CustomInput
                label="Email Address"
                placeholder="Enter student email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
              />
            </View>

            {/* Academic Information */}

            <View style={styles.card}>
              <Text style={styles.heading}>
                Academic Information
              </Text>

              <Text style={styles.label}>
                Department
              </Text>

              {departments.map((item) => (
                <Pressable
                  key={item}
                  style={[
                    styles.departmentOption,
                    department === item &&
                      styles.selectedDepartment,
                  ]}
                  onPress={() => setDepartment(item)}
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
                    style={[
                      styles.semesterButton,
                      semester === item &&
                        styles.selectedSemester,
                    ]}
                    onPress={() => setSemester(item)}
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

            <View style={styles.card}>
              <Text style={styles.heading}>
                Login Credentials
              </Text>

              <CustomInput
                label="Password"
                placeholder="Create temporary password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />

              <CustomInput
                label="Confirm Password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
              />

              <Pressable
                style={styles.passwordToggle}
                onPress={() =>
                  setShowPassword((previous) => !previous)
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

            {/* Registration Button */}

            <CustomButton
              title="Register Student"
              onPress={handleRegister}
            />

            <Text style={styles.footer}>
              New accounts will be assigned the
              Student role.
            </Text>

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

  footer: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
  },
});
