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

import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "../../components/CustomButton";
import StatusBadge from "../../components/StatusBadge";
import { COLORS } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";
import { complaints } from "../../data/complaints";

const ratings = [
  "Very Dissatisfied",
  "Dissatisfied",
  "Neutral",
  "Satisfied",
  "Very Satisfied",
];

export default function FeedbackScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();

  const [rating, setRating] = useState(0);
  const [comments, setComments] = useState("");

  const complaint = complaints.find(
    (item) =>
      item.id === id &&
      item.studentId === user?.id &&
      item.status === "Resolved"
  );

  function handleSubmit() {
    if (rating === 0) {
      Alert.alert("Rating Required", "Please select a rating.");
      return;
    }

    Alert.alert(
      "Feedback Preview",
      "Your feedback is ready. Saving feedback will be available in the next version.",
      [
        {
          text: "OK",
          onPress: () =>
            router.navigate("/student/complaints"),
        },
      ]
    );
  }

  if (!complaint) {
    return (
      <SafeAreaView style={styles.empty}>
        <Text style={styles.heading}>
          Feedback Not Available
        </Text>

        <Text style={styles.description}>
          You can only provide feedback on your own
          resolved complaints.
        </Text>

        <CustomButton
          title="Go Back"
          onPress={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>

        <Text style={styles.title}>
          Share Feedback
        </Text>

        <Text style={styles.subtitle}>
          Help us improve our campus services.
        </Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.topRow}>
              <Text style={styles.id}>
                {complaint.id}
              </Text>

              <StatusBadge status={complaint.status} />
            </View>

            <Text style={styles.complaintTitle}>
              {complaint.title}
            </Text>

            <Text style={styles.description}>
              {complaint.building} - {complaint.location}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>
              Rate Your Experience
            </Text>

            <Text style={styles.description}>
              How satisfied are you with the resolution?
            </Text>

            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setRating(item)}
                >
                  <Text
                    style={[
                      styles.star,
                      item <= rating && styles.selectedStar,
                    ]}
                  >
                    ★
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.ratingText}>
              {rating === 0
                ? "Select a rating"
                : ratings[rating - 1]}
            </Text>

            <View style={styles.divider} />

            <Text style={styles.label}>
              Additional Comments (Optional)
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Tell us about your experience..."
              placeholderTextColor={COLORS.muted}
              value={comments}
              onChangeText={setComments}
              multiline
              textAlignVertical="top"
            />

            <CustomButton
              title="Submit Feedback"
              onPress={handleSubmit}
            />

            <Text style={styles.note}>
              Your feedback helps us improve campus
              maintenance services.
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
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.dark,
    padding: 24,
    gap: 10,
  },
  back: {
    color: COLORS.white,
    fontSize: 15,
    marginBottom: 5,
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
  content: {
    padding: 16,
    paddingBottom: 30,
    gap: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 12,
    gap: 15,
    elevation: 2,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  id: {
    fontSize: 13,
    color: COLORS.muted,
  },
  complaintTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: COLORS.text,
  },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  description: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  stars: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  star: {
    fontSize: 38,
    color: COLORS.border,
  },
  selectedStar: {
    color: "#F59E0B",
  },
  ratingText: {
    color: COLORS.secondary,
    textAlign: "center",
    fontSize: 15,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  label: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    minHeight: 120,
    fontSize: 15,
    color: COLORS.text,
  },
  note: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: COLORS.background,
    padding: 25,
    gap: 15,
  },
});