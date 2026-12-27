import { useEffect, useRef, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import { SymbolView } from "expo-symbols";

import { COLORS } from "../constants/colors";
import { useAuth } from "../context/AuthContext";

import {
    getCurrentProfilePhotoPath,
    getProfilePhotoUrl,
    removeProfilePhoto,
    updateProfilePhoto,
    uploadProfilePhoto,
} from "../services/profilePhotoService";


export default function ProfileAvatar({ size = 88 }) {
  const { user } = useAuth();

  const userId = user?.id;
  const savedPath = user?.avatar_path ?? null;

  const [photoPath, setPhotoPath] = useState(savedPath);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const actionRef = useRef(false);
  const mountedRef = useRef(false);
  const currentUserRef = useRef(userId);

  currentUserRef.current = userId;


  // Component lifecycle
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);


  // Synchronize with authentication context
  useEffect(() => {
    setPhotoPath(savedPath);
  }, [userId, savedPath]);


  // Load and periodically refresh signed image URL
  useEffect(() => {
    let active = true;
    let loadingUrl = false;

    setPhotoUrl(null);
    setImageError(false);

    if (!photoPath || !userId) {
      setIsLoading(false);
      return;
    }

    if (!photoPath.startsWith(`${userId}/`)) {
      setImageError(true);
      setIsLoading(false);
      return;
    }

    async function loadPhoto(initial = false) {
      if (loadingUrl) return;

      loadingUrl = true;

      if (initial) {
        setIsLoading(true);
      }

      try {
        const url = await getProfilePhotoUrl(photoPath);

        if (active) {
          setPhotoUrl(url);
          setImageError(false);
        }
      } catch {
        if (active) {
          setImageError(true);
        }
      } finally {
        loadingUrl = false;

        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadPhoto(true);

    // Refresh before the 10-minute URL expires
    const interval = setInterval(() => {
      loadPhoto();
    }, 8 * 60 * 1000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [userId, photoPath, reloadKey]);


  // Generate initials from the user's name
  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "U";


  function showAlert(title, message) {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  }


  function isCurrentUser(expectedId) {
    return (
      mountedRef.current &&
      currentUserRef.current === expectedId
    );
  }


  // Recover current database state after a failed request
  async function recoverPhotoPath(expectedId) {
    try {
      const currentPath =
        await getCurrentProfilePhotoPath(expectedId);

      if (isCurrentUser(expectedId)) {
        setPhotoPath(currentPath);
      }

      return {
        verified: true,
        path: currentPath,
      };
    } catch {
      return {
        verified: false,
        path: null,
      };
    }
  }


  // Select and upload a profile picture
  async function handleSelectPhoto(source) {
    if (
      actionRef.current ||
      !userId ||
      user?.status !== "Active"
    ) {
      return;
    }

    const expectedId = userId;

    actionRef.current = true;

    setMenuVisible(false);
    setIsSaving(true);

    let uploadedPath = null;

    try {
      let result;

      if (source === "camera") {
        const permission =
          await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
          showAlert(
            "Permission Required",
            "Please allow camera access to take a photo."
          );

          return;
        }

        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });
      } else {
        if (Platform.OS !== "web") {
          const permission =
            await ImagePicker.requestMediaLibraryPermissionsAsync();

          if (!permission.granted) {
            showAlert(
              "Permission Required",
              "Please allow gallery access to select a photo."
            );

            return;
          }
        }

        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });
      }

      if (
        result.canceled ||
        !result.assets?.length ||
        !isCurrentUser(expectedId)
      ) {
        return;
      }

      const selectedPhoto = result.assets[0];

      uploadedPath = await uploadProfilePhoto(
        selectedPhoto,
        expectedId
      );

      if (!isCurrentUser(expectedId)) {
        return;
      }

      await updateProfilePhoto(uploadedPath);

      if (isCurrentUser(expectedId)) {
        setPhotoPath(uploadedPath);

        showAlert(
          "Success",
          "Profile picture updated successfully."
        );
      }
    } catch (error) {
      if (!isCurrentUser(expectedId)) return;

      // Check whether the update succeeded despite
      // a lost or failed network response
      if (uploadedPath) {
        const recovery =
          await recoverPhotoPath(expectedId);

        if (
          recovery.verified &&
          recovery.path === uploadedPath
        ) {
          showAlert(
            "Success",
            "Profile picture updated successfully."
          );

          return;
        }
      }

      showAlert(
        "Unable to Update Photo",
        error?.message ||
          "Please check your connection and try again."
      );
    } finally {
      actionRef.current = false;

      if (mountedRef.current) {
        setIsSaving(false);
      }
    }
  }


  // Remove profile picture reference
  async function performRemovePhoto() {
    if (
      actionRef.current ||
      !userId ||
      user?.status !== "Active"
    ) {
      return;
    }

    const expectedId = userId;

    actionRef.current = true;
    setIsSaving(true);
    setMenuVisible(false);

    try {
      await removeProfilePhoto();

      if (isCurrentUser(expectedId)) {
        setPhotoPath(null);
        setPhotoUrl(null);

        showAlert(
          "Success",
          "Profile picture removed successfully."
        );
      }
    } catch (error) {
      if (!isCurrentUser(expectedId)) return;

      const recovery =
        await recoverPhotoPath(expectedId);

      if (
        recovery.verified &&
        recovery.path === null
      ) {
        showAlert(
          "Success",
          "Profile picture removed successfully."
        );

        return;
      }

      showAlert(
        "Unable to Remove Photo",
        error?.message || "Please try again."
      );
    } finally {
      actionRef.current = false;

      if (mountedRef.current) {
        setIsSaving(false);
      }
    }
  }


  // Confirm picture removal
  function handleRemovePhoto() {
    setMenuVisible(false);

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Are you sure you want to remove your profile picture?"
      );

      if (confirmed) {
        performRemovePhoto();
      }

      return;
    }

    Alert.alert(
      "Remove Profile Picture",
      "Are you sure you want to remove your profile picture?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: performRemovePhoto,
        },
      ]
    );
  }


  function handleRetry() {
    setMenuVisible(false);
    setReloadKey((previous) => previous + 1);
  }


  return (
    <View style={styles.container}>
      <Pressable
        style={[
          styles.avatarWrapper,
          {
            width: size,
            height: size,
          },
        ]}
        onPress={() => setMenuVisible(true)}
        disabled={isSaving || !userId}
        accessibilityRole="button"
        accessibilityLabel="Manage profile picture"
        accessibilityHint="Opens profile picture options"
        accessibilityState={{
          disabled: isSaving || !userId,
          busy: isSaving,
        }}
      >
        <View
          style={[
            styles.avatar,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
          ]}
        >
          {isSaving || isLoading ? (
            <ActivityIndicator
              size="small"
              color={COLORS.white}
            />
          ) : photoUrl && !imageError ? (
            <Image
              source={{ uri: photoUrl }}
              style={styles.image}
              resizeMode="cover"
              accessible
              accessibilityLabel="Your profile picture"
              onError={() => setImageError(true)}
            />
          ) : (
            <Text
              style={[
                styles.initials,
                { fontSize: size * 0.34 },
              ]}
            >
              {initials}
            </Text>
          )}
        </View>

        <View style={styles.cameraBadge}>
          <SymbolView
            name={{
              ios: "camera.fill",
              android: "photo_camera",
              web: "photo_camera",
            }}
            size={17}
            tintColor={COLORS.primary}
          />
        </View>
      </Pressable>

      <Text style={styles.helperText}>
        {isSaving
          ? "Updating..."
          : photoPath
          ? "Change photo"
          : "Add photo"}
      </Text>

      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setMenuVisible(false)}
            accessibilityLabel="Close photo options"
          />

          <View
            style={styles.modalCard}
            accessibilityViewIsModal
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Profile Picture
              </Text>

              <Pressable
                onPress={() => setMenuVisible(false)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <SymbolView
                  name={{
                    ios: "xmark",
                    android: "close",
                    web: "close",
                  }}
                  size={23}
                  tintColor={COLORS.muted}
                />
              </Pressable>
            </View>

            <Text style={styles.modalSubtitle}>
              Choose how you want to manage your photo.
            </Text>

            {Platform.OS !== "web" && (
              <Pressable
                style={styles.option}
                onPress={() => handleSelectPhoto("camera")}
                accessibilityRole="button"
              >
                <SymbolView
                  name={{
                    ios: "camera",
                    android: "photo_camera",
                    web: "photo_camera",
                  }}
                  size={24}
                  tintColor={COLORS.secondary}
                />

                <Text style={styles.optionText}>
                  Take Photo
                </Text>
              </Pressable>
            )}

            <Pressable
              style={styles.option}
              onPress={() => handleSelectPhoto("gallery")}
              accessibilityRole="button"
            >
              <SymbolView
                name={{
                  ios: "photo.on.rectangle",
                  android: "photo_library",
                  web: "photo_library",
                }}
                size={24}
                tintColor={COLORS.secondary}
              />

              <Text style={styles.optionText}>
                Choose from Gallery
              </Text>
            </Pressable>

            {photoPath && imageError && (
              <Pressable
                style={styles.option}
                onPress={handleRetry}
                accessibilityRole="button"
              >
                <SymbolView
                  name={{
                    ios: "arrow.clockwise",
                    android: "refresh",
                    web: "refresh",
                  }}
                  size={24}
                  tintColor={COLORS.secondary}
                />

                <Text style={styles.optionText}>
                  Retry Loading Photo
                </Text>
              </Pressable>
            )}

            {photoPath && (
              <Pressable
                style={[
                  styles.option,
                  styles.removeOption,
                ]}
                onPress={handleRemovePhoto}
                accessibilityRole="button"
              >
                <SymbolView
                  name={{
                    ios: "trash",
                    android: "delete",
                    web: "delete",
                  }}
                  size={24}
                  tintColor={COLORS.danger}
                />

                <Text style={styles.removeText}>
                  Remove Photo
                </Text>
              </Pressable>
            )}

            <Text style={styles.fileHint}>
              JPEG, PNG or WebP • Maximum 5 MB
            </Text>

            <Pressable
              style={styles.cancelButton}
              onPress={() => setMenuVisible(false)}
              accessibilityRole="button"
            >
              <Text style={styles.cancelText}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 8,
  },

  avatarWrapper: {
    position: "relative",
  },

  avatar: {
    backgroundColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#5EEAD4",
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  initials: {
    color: COLORS.white,
    fontWeight: "bold",
  },

  cameraBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.dark,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },

  helperText: {
    fontSize: 11,
    color: "#CBD5E1",
    fontWeight: "500",
    textAlign: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },

  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 22,
    gap: 12,
    elevation: 8,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  modalTitle: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 21,
    fontWeight: "bold",
  },

  modalSubtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 5,
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 15,
    minHeight: 54,
  },

  optionText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "500",
  },

  removeOption: {
    backgroundColor: "#FEF2F2",
  },

  removeText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 15,
    fontWeight: "600",
  },

  fileHint: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: "center",
    marginVertical: 4,
  },

  cancelButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 13,
    alignItems: "center",
  },

  cancelText: {
    color: COLORS.muted,
    fontSize: 15,
    fontWeight: "600",
  },
});