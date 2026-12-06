import { useState } from "react";
import {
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

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [building, setBuilding] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  function handleSubmit() {
    if (
      !title.trim() ||
      !category ||
      !building.trim() ||
      !location.trim() ||
      !description.trim()
    ) {
      Alert.alert("Required Fields", "Please fill all required fields.");
      return;
    }

    Alert.alert(
      "Form Validated",
      "Your complaint form is complete. Saving complaints will be available in the next version.",
      [
        {
          text: "OK",
          onPress: () => {
            setTitle("");
            setCategory("");
            setBuilding("");
            setLocation("");
            setDescription("");
            router.navigate("/student/complaints");
          },
        },
      ]
    );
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
          <View style={styles.form}>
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
              multiline
              textAlignVertical="top"
            />

            <Text style={styles.label}>
              Attach Photo (Optional)
            </Text>

            <Pressable
              style={styles.photoBox}
              onPress={() =>
                Alert.alert(
                  "Photo Attachment",
                  "Photo attachment will be available in the next version."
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

            <CustomButton
              title="Submit Complaint"
              onPress={handleSubmit}
            />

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

  note: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 15,
  },
});