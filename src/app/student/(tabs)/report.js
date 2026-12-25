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
  TextInput,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "../../../components/CustomButton";
import CustomInput from "../../../components/CustomInput";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import { createComplaint } from "../../../services/complaintService";

const categories = [
  "Electrical",
  "Water Supply",
  "Cleanliness",
  "Classroom Equipment",
  "Internet",
  "Other",
];

export default function ReportIssue() {
  const router = useRouter();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [building, setBuilding] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submittingRef = useRef(false);

  function showAlert(title, message, onConfirm) {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
      onConfirm?.();
    } else {
      Alert.alert(title, message, [
        {
          text: "OK",
          onPress: onConfirm,
        },
      ], { cancelable: false });
    }
  }

  function resetForm() {
    setTitle("");
    setCategory("");
    setBuilding("");
    setLocation("");
    setDescription("");
  }

  async function handleSubmit() {
    if (submittingRef.current) {
      return;
    }

    if (
      !title.trim() ||
      !category ||
      !building.trim() ||
      !location.trim() ||
      !description.trim()
    ) {
      showAlert(
        "Required Fields",
        "Please fill all required fields."
      );
      return;
    }

    if (
      !user?.id ||
      user.role !== "student" ||
      user.status !== "Active"
    ) {
      showAlert(
        "Access Denied",
        "Only authorized active students can submit complaints."
      );
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const complaint = await createComplaint({
        studentId: user.id,
        title,
        category,
        building,
        location,
        description,
      });

      resetForm();

      showAlert(
        "Complaint Submitted",
        `Your complaint has been submitted successfully.\n\nComplaint ID: ${complaint.complaintNo}\nStatus: ${complaint.status}`,
        () => router.navigate("/student/complaints")
      );
    } catch (error) {
      console.error("Complaint submission failed:", error.message);

      showAlert(
        "Submission Failed",
        "Unable to submit your complaint. Please try again."
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Report an Issue</Text>

        <Text style={styles.subtitle}>
          Tell us what needs to be fixed.
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.body}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View
            style={styles.form}
            pointerEvents={isSubmitting ? "none" : "auto"}
          >
            <Text style={styles.heading}>
              Issue Information
            </Text>

            <CustomInput
              label="Issue Title *"
              placeholder="Enter a short title"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Category *</Text>

            <View style={styles.categories}>
              {categories.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[
                    styles.category,
                    category === item && styles.selectedCategory,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      category === item && styles.selectedText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <CustomInput
              label="Building Name *"
              placeholder="e.g. Academic Block"
              value={building}
              onChangeText={setBuilding}
            />

            <CustomInput
              label="Room / Location *"
              placeholder="e.g. Room 204"
              value={location}
              onChangeText={setLocation}
            />

            <Text style={styles.label}>Description *</Text>

            <TextInput
              style={styles.description}
              placeholder="Describe the issue in detail..."
              placeholderTextColor={COLORS.muted}
              value={description}
              onChangeText={setDescription}
              editable={!isSubmitting}
              multiline
              textAlignVertical="top"
            />

            <Text style={styles.label}>
              Attach Photo (Optional)
            </Text>

            <Pressable
              style={styles.photoBox}
              onPress={() =>
                showAlert(
                  "Photo Attachment",
                  "Photo attachment will be available after photo storage integration."
                )
              }
            >
              <Text style={styles.photoTitle}>
                + Add a Photo
              </Text>

              <Text style={styles.photoText}>
                Attach a picture of the issue
              </Text>
            </Pressable>

            {isSubmitting ? (
              <View style={styles.loadingButton}>
                <ActivityIndicator
                  size="small"
                  color={COLORS.white}
                />

                <Text style={styles.loadingText}>
                  Submitting Complaint...
                </Text>
              </View>
            ) : (
              <CustomButton
                title="Submit Complaint"
                onPress={handleSubmit}
              />
            )}

            <Text style={styles.note}>
              Please provide accurate information to help
              the administration resolve your issue.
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
    backgroundColor: COLORS.dark,
    padding: 24,
    gap: 8,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.white,
  },

  subtitle: {
    fontSize: 14,
    color: "#CBD5E1",
  },

  body: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 30,
  },

  form: {
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 14,
    elevation: 2,
  },

  heading: {
    fontSize: 19,
    fontWeight: "bold",
    color: COLORS.primary,
    marginBottom: 22,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
  },

  categories: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },

  category: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },

  selectedCategory: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },

  categoryText: {
    fontSize: 13,
    color: COLORS.text,
  },

  selectedText: {
    color: COLORS.white,
  },

  description: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    minHeight: 110,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 20,
  },

  photoBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.muted,
    backgroundColor: COLORS.background,
    borderRadius: 10,
    padding: 25,
    alignItems: "center",
    gap: 8,
    marginBottom: 22,
  },

  photoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.secondary,
  },

  photoText: {
    fontSize: 12,
    color: COLORS.muted,
  },

  loadingButton: {
    backgroundColor: COLORS.secondary,
    padding: 15,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    opacity: 0.8,
  },

  loadingText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },

  note: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 15,
  },
});