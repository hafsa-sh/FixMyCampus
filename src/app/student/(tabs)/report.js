import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  deleteComplaintPhoto,
  uploadComplaintPhoto,
} from "../../../services/photoService";

import * as ImagePicker from "expo-image-picker";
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

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function ReportIssue() {
  const router = useRouter();
  const { user } = useAuth();
  const [cameraPermission, requestCameraPermission] =
  ImagePicker.useCameraPermissions();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [building, setBuilding] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPickingPhoto, setIsPickingPhoto] = useState(false);

  const submittingRef = useRef(false);
  const pickingRef = useRef(false);

  function showAlert(title, message, onConfirm) {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
      onConfirm?.();
    } else {
      Alert.alert(
        title,
        message,
        [
          {
            text: "OK",
            onPress: onConfirm,
          },
        ],
        { cancelable: false }
      );
    }
  }

  function handleSelectedPhoto(result) {
    if (result.canceled || !result.assets?.length) {
      return;
    }

    const selectedPhoto = result.assets[0];

    if (!selectedPhoto.uri) {
      showAlert(
        "Invalid Photo",
        "Unable to read the selected photo."
      );
      return;
    }

    if (!allowedImageTypes.includes(selectedPhoto.mimeType)) {
      showAlert(
        "Unsupported Format",
        "Please select a JPEG, PNG or WebP image."
      );
      return;
    }

    if (selectedPhoto.fileSize > MAX_FILE_SIZE) {
      showAlert(
        "Photo Too Large",
        "Photo size must not exceed 5 MB."
      );
      return;
    }

    setPhoto(selectedPhoto);
  }

async function handleCamera() {
  if (submittingRef.current || pickingRef.current) {
    return;
  }

  if (Platform.OS === "web") {
    showAlert(
      "Camera Unavailable",
      "Please use the gallery option on web."
    );
    return;
  }

  pickingRef.current = true;
  setIsPickingPhoto(true);

  try {
    let permission =
      await ImagePicker.getCameraPermissionsAsync();

    if (!permission.granted && permission.canAskAgain) {
      permission = await requestCameraPermission();
    }

    if (!permission.granted) {
      if (!permission.canAskAgain) {
        Alert.alert(
          "Camera Permission Required",
          "Please enable camera access in your device settings.",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            {
              text: "Open Settings",
              onPress: async () => {
                try {
                  await Linking.openSettings();
                } catch {
                  showAlert(
                    "Settings Error",
                    "Please open your device settings manually."
                  );
                }
              },
            },
          ]
        );
      } else {
        showAlert(
          "Permission Required",
          "Camera permission is required to capture a photo."
        );
      }

      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.7,
    });

    handleSelectedPhoto(result);
  } catch (error) {
    console.error("Camera error:", error.message);

    showAlert(
      "Camera Error",
      "Unable to open the camera. Please try again."
    );
  } finally {
    pickingRef.current = false;
    setIsPickingPhoto(false);
  }
}




  async function handleGallery() {
    if (submittingRef.current || pickingRef.current) {
      return;
    }

    pickingRef.current = true;
    setIsPickingPhoto(true);

    try {
      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: false,
          allowsMultipleSelection: false,
          quality: 0.7,
        });

      handleSelectedPhoto(result);
    } catch (error) {
      console.error("Gallery error:", error.message);

      showAlert(
        "Gallery Error",
        "Unable to select a photo. Please try again."
      );
    } finally {
      pickingRef.current = false;
      setIsPickingPhoto(false);
    }
  }

  function resetForm() {
    setTitle("");
    setCategory("");
    setBuilding("");
    setLocation("");
    setDescription("");
    setPhoto(null);
  }

  async function handleSubmit() {
  if (submittingRef.current || pickingRef.current) {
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

  let photoPath = null;
  let complaintSaved = false;

  try {
    if (photo) {
      photoPath = await uploadComplaintPhoto(
        photo,
        user.id
      );
    }

    const complaint = await createComplaint({
      studentId: user.id,
      title,
      category,
      building,
      location,
      description,
      photoPath,
    });

    complaintSaved = true;

    resetForm();

    showAlert(
      "Complaint Submitted",
      `Your complaint has been submitted successfully.\n\nComplaint ID: ${complaint.complaintNo}\nStatus: ${complaint.status}`,
      () => router.navigate("/student/complaints")
    );
  } catch (error) {
    console.error(
      "Complaint submission failed:",
      error.message
    );

    if (photoPath && !complaintSaved) {
      try {
        await deleteComplaintPhoto(photoPath);
      } catch (cleanupError) {
        console.error(
          "Photo cleanup failed:",
          cleanupError.message
        );
      }
    }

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

            <View style={styles.photoBox}>
              {photo ? (
                <View style={styles.previewContainer}>
                  <Image
                    source={{ uri: photo.uri }}
                    style={styles.previewImage}
                    resizeMode="contain"
                    accessibilityLabel="Selected complaint photo"
                  />

                  <Text style={styles.selectedPhotoText}>
                    Photo selected successfully
                  </Text>

                  <Pressable
                    style={styles.removeButton}
                    disabled={isPickingPhoto || isSubmitting}
                    onPress={() => setPhoto(null)}
                    accessibilityRole="button"
                  >
                    <Text style={styles.removeButtonText}>
                      Remove Photo
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <>
                  <Text style={styles.photoTitle}>
                    + Add a Photo
                  </Text>

                  <Text style={styles.photoText}>
                    Attach a picture of the issue
                  </Text>
                </>
              )}

              <View style={styles.photoActions}>
                {Platform.OS !== "web" && (
                  <Pressable
                    style={[
                      styles.photoButton,
                      (isPickingPhoto || isSubmitting) &&
                        styles.disabledButton,
                    ]}
                    onPress={handleCamera}
                    disabled={isPickingPhoto || isSubmitting}
                    accessibilityRole="button"
                  >
                    <Text style={styles.photoButtonText}>
                      Camera
                    </Text>
                  </Pressable>
                )}

                <Pressable
                  style={[
                    styles.photoButton,
                    (isPickingPhoto || isSubmitting) &&
                      styles.disabledButton,
                  ]}
                  onPress={handleGallery}
                  disabled={isPickingPhoto || isSubmitting}
                  accessibilityRole="button"
                >
                  <Text style={styles.photoButtonText}>
                    Gallery
                  </Text>
                </Pressable>
              </View>

              {isPickingPhoto && (
                <ActivityIndicator
                  size="small"
                  color={COLORS.secondary}
                />
              )}

              <Text style={styles.photoHint}>
                JPEG, PNG or WebP • Maximum 5 MB
              </Text>
            </View>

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
    padding: 16,
    alignItems: "center",
    gap: 12,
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
    textAlign: "center",
  },

  photoActions: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },

  photoButton: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  photoButtonText: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: "600",
  },

  disabledButton: {
    opacity: 0.5,
  },

  photoHint: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: "center",
  },

  previewContainer: {
    width: "100%",
    alignItems: "center",
    gap: 10,
  },

  previewImage: {
    width: "100%",
    height: 220,
    borderRadius: 8,
    backgroundColor: COLORS.white,
  },

  selectedPhotoText: {
    color: COLORS.resolved,
    fontSize: 13,
    fontWeight: "600",
  },

  removeButton: {
    backgroundColor: "#FEE2E2",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  removeButtonText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: "600",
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
