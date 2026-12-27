import { decode } from "base64-arraybuffer";
import { File } from "expo-file-system";
import { Platform } from "react-native";
import { supabase } from "../lib/supabase";

const BUCKET_NAME = "profile-pictures";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const SIGNED_URL_DURATION = 600;

const IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};


// Read selected photo on web and mobile
async function readPhotoAsBase64(photo) {
  if (Platform.OS === "web") {
    const response = await fetch(photo.uri);

    if (!response.ok) {
      throw new Error("Unable to read the selected photo.");
    }

    const blob = await response.blob();

    if (blob.size > MAX_FILE_SIZE) {
      throw new Error("Photo size must not exceed 5 MB.");
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const base64 = reader.result.split(",")[1];
        resolve(base64);
      };

      reader.onerror = () => {
        reject(
          new Error("Unable to read the selected photo.")
        );
      };

      reader.readAsDataURL(blob);
    });
  }

  const file = new File(photo.uri);

  if (!file.exists) {
    throw new Error("Selected photo does not exist.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Photo size must not exceed 5 MB.");
  }

  return await file.base64();
}


// Upload a new profile picture
export async function uploadProfilePhoto(photo, userId) {
  if (!photo?.uri || !userId) {
    throw new Error("Invalid photo or user.");
  }

  const mimeType = photo.mimeType;

  if (!IMAGE_TYPES[mimeType]) {
    throw new Error(
      "Only JPEG, PNG and WebP images are allowed."
    );
  }

  if (photo.fileSize > MAX_FILE_SIZE) {
    throw new Error("Photo size must not exceed 5 MB.");
  }

  const base64 = await readPhotoAsBase64(photo);

  if (!base64) {
    throw new Error("Unable to read image data.");
  }

  const imageData = decode(base64);

  if (imageData.byteLength > MAX_FILE_SIZE) {
    throw new Error("Photo size must not exceed 5 MB.");
  }

  if (imageData.byteLength === 0) {
    throw new Error("The selected photo is empty.");
  }

  const extension = IMAGE_TYPES[mimeType];

  const uniqueName =
    `profile-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`;

  const filePath =
    `${userId}/${uniqueName}.${extension}`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, imageData, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) throw error;

  return data.path;
}


// Generate a temporary URL for a private profile picture
export async function getProfilePhotoUrl(photoPath) {
  if (!photoPath) return null;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(
      photoPath,
      SIGNED_URL_DURATION
    );

  if (error) throw error;

  return data.signedUrl;
}


// Get the currently saved profile picture path
export async function getCurrentProfilePhotoPath(userId) {
  if (!userId) {
    throw new Error("Invalid user.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("avatar_path")
    .eq("id", userId)
    .single();

  if (error) throw error;

  return data.avatar_path;
}


// Update profile picture through the secure RPC
export async function updateProfilePhoto(photoPath) {
  if (
    photoPath !== null &&
    (
      typeof photoPath !== "string" ||
      !photoPath.trim()
    )
  ) {
    throw new Error("Invalid profile picture path.");
  }

  const { data, error } = await supabase.rpc(
    "update_profile_avatar",
    {
      p_avatar_path: photoPath,
    }
  );

  if (error) throw error;

  // RPC returns the previous picture path
  return data;
}


// Remove the picture reference from the user profile
export async function removeProfilePhoto() {
  return await updateProfilePhoto(null);
}