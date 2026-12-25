
import { decode } from "base64-arraybuffer";
import { File } from "expo-file-system";
import { Platform } from "react-native";
import { supabase } from "../lib/supabase";

const BUCKET_NAME = "complaint-photos";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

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
        reject(new Error("Unable to read the selected photo."));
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

export async function uploadComplaintPhoto(photo, studentId) {
  if (!photo?.uri || !studentId) {
    throw new Error("Invalid photo or student.");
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
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const filePath =
    `${studentId}/${uniqueName}.${extension}`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, imageData, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) throw error;

  return data.path;
}

export async function getComplaintPhotoUrl(photoPath) {
  if (!photoPath) return null;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(photoPath, 600);

  if (error) throw error;

  return data.signedUrl;
}

export async function deleteComplaintPhoto(photoPath) {
  if (!photoPath) return;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([photoPath]);

  if (error) throw error;
}
