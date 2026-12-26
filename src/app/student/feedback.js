import { useCallback, useRef, useState } from "react";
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

import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "../../components/CustomButton";
import StatusBadge from "../../components/StatusBadge";
import { COLORS } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";

import { getComplaintById } from "../../services/complaintService";

import {
  getComplaintFeedback,
  submitFeedback,
} from "../../services/feedbackService";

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

  const complaintId = Array.isArray(id) ? id[0] : id;

  const [complaint, setComplaint] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [rating, setRating] = useState(0);
  const [comments, setComments] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submittingRef = useRef(false);
  const confirmingRef = useRef(false);

  const canGiveFeedback =
    !!complaint &&
    complaint.id === complaintId &&
    complaint.studentId === user?.id &&
    complaint.status === "Resolved" &&
    user?.role === "student" &&
    user?.status === "Active";

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadFeedback() {
        setLoading(true);
        setError("");
        setComplaint(null);
        setFeedback(null);

        try {
          const validId =
            typeof complaintId === "string" &&
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
              complaintId
            );

          if (
            !validId ||
            !user?.id ||
            user.role !== "student" ||
            user.status !== "Active"
          ) {
            return;
          }

          const complaintData =
            await getComplaintById(complaintId);

          if (
            !complaintData ||
            complaintData.studentId !== user.id ||
            complaintData.status !== "Resolved"
          ) {
            return;
          }

          const feedbackData = await getComplaintFeedback(
            complaintId,
            user.id
          );

          if (active) {
            setComplaint(complaintData);
            setFeedback(feedbackData);

            if (feedbackData) {
              setRating(feedbackData.rating);
              setComments(feedbackData.comments || "");
            } else {
              setRating(0);
              setComments("");
            }
          }
        } catch (error) {
          if (active) {
            setError(
              "Unable to load feedback details. Please try again."
            );
          }

          console.error(
            "Feedback loading failed:",
            error.message
          );
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadFeedback();

      return () => {
        active = false;
      };
    }, [
      complaintId,
      user?.id,
      user?.role,
      user?.status,
      reloadKey,
    ])
  );

  function handleBack() {
    if (submittingRef.current) {
      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/student/complaints");
    }
  }

  function showAlert(title, message) {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  }

  function handleRetry() {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
  }

  async function saveFeedback() {
    if (
      submittingRef.current ||
      feedback ||
      loading ||
      error ||
      !canGiveFeedback
    ) {
      return;
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      showAlert(
        "Rating Required",
        "Please select a rating."
      );

      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const savedFeedback = await submitFeedback(
        complaintId,
        user.id,
        rating,
        comments
      );

      setFeedback(savedFeedback);
      setRating(savedFeedback.rating);
      setComments(savedFeedback.comments || "");

      showAlert(
        "Feedback Submitted",
        "Thank you! Your feedback has been submitted successfully."
      );
    } catch (error) {
      if (error.code === "23505") {
        showAlert(
          "Already Submitted",
          "Feedback has already been submitted for this complaint."
        );

        handleRetry();
      } else if (error.code === "42501") {
        showAlert(
          "Submission Not Allowed",
          "You can only submit feedback on your own resolved complaints."
        );

        handleRetry();
      } else {
        console.error(
          "Feedback submission failed:",
          error.message
        );

        try {
          const existingFeedback = await getComplaintFeedback(
            complaintId,
            user.id
          );

          if (existingFeedback) {
            setFeedback(existingFeedback);
            setRating(existingFeedback.rating);
            setComments(existingFeedback.comments || "");

            showAlert(
              "Feedback Recorded",
              "Your feedback has already been saved successfully."
            );

            return;
          }
        } catch (checkError) {
          console.warn(
            "Feedback verification failed:",
            checkError.message
          );
        }

        showAlert(
          "Submission Failed",
          "Unable to confirm your feedback submission. Please try again."
        );
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  function handleSubmit() {
    if (
      confirmingRef.current ||
      submittingRef.current ||
      feedback ||
      loading ||
      error ||
      !canGiveFeedback
    ) {
      return;
    }

    if (rating < 1 || rating > 5) {
      showAlert(
        "Rating Required",
        "Please select a rating."
      );

      return;
    }

    confirmingRef.current = true;

    const message =
      "Are you sure you want to submit your feedback? Once submitted, it cannot be edited.";

    if (Platform.OS === "web") {
      try {
        const confirmed = window.confirm(message);

        if (confirmed) {
          saveFeedback();
        }
      } finally {
        confirmingRef.current = false;
      }

      return;
    }

    Alert.alert(
      "Submit Feedback",
      message,
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => {
            confirmingRef.current = false;
          },
        },
        {
          text: "Submit",
          onPress: () => {
            confirmingRef.current = false;
            saveFeedback();
          },
        },
      ],
      {
        cancelable: false,
      }
    );
  }

  const isReadOnly = !!feedback;

  const submittedDate = feedback
    ? new Date(feedback.created_at).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    )
    : "";

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          disabled={isSubmitting}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.back}>← Back</Text>
        </Pressable>

        <Text style={styles.title}>
          {isReadOnly ? "Your Feedback" : "Share Feedback"}
        </Text>

        <Text style={styles.subtitle}>
          Help us improve our campus services.
        </Text>
      </View>

      {loading ? (
        <View style={styles.empty}>
          <ActivityIndicator
            size="large"
            color={COLORS.secondary}
          />

          <Text style={styles.stateText}>
            Loading feedback details...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.empty}>
          <Text style={styles.heading}>
            Unable to Load Feedback
          </Text>

          <Text style={styles.errorText}>
            {error}
          </Text>

          <View style={styles.stateButton}>
            <CustomButton
              title="Try Again"
              onPress={handleRetry}
            />
          </View>
        </View>
      ) : !canGiveFeedback ? (
        <View style={styles.empty}>
          <Text style={styles.heading}>
            Feedback Not Available
          </Text>

          <Text style={styles.stateText}>
            You can only provide feedback on your own
            resolved complaints.
          </Text>

          <View style={styles.stateButton}>
            <CustomButton
              title="Go Back"
              onPress={handleBack}
            />
          </View>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.body}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : Platform.OS === "android"
                ? "height"
                : undefined
          }
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <View style={styles.topRow}>
                <Text style={styles.id}>
                  {complaint.complaintNo}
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

            {isReadOnly && (
              <View style={styles.successBox}>
                <Text style={styles.successTitle}>
                  ✓ Feedback Submitted
                </Text>

                <Text style={styles.successText}>
                  Thank you for sharing your experience.
                  Your feedback has been recorded.
                </Text>

                <Text style={styles.submittedDate}>
                  Submitted on {submittedDate}
                </Text>
              </View>
            )}

            <View style={styles.card}>
              <Text style={styles.heading}>
                {isReadOnly
                  ? "Your Experience"
                  : "Rate Your Experience"}
              </Text>

              <Text style={styles.description}>
                {isReadOnly
                  ? "Your satisfaction with the resolution."
                  : "How satisfied are you with the resolution?"}
              </Text>

              <View style={styles.stars}>
                {[1, 2, 3, 4, 5].map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setRating(item)}
                    disabled={isReadOnly || isSubmitting}
                    accessibilityRole="button"
                    accessibilityLabel={`${item} out of 5 stars`}
                    accessibilityState={{
                      selected: item === rating,
                      disabled: isReadOnly || isSubmitting,
                    }}
                  >
                    <Text
                      style={[
                        styles.star,
                        item <= rating &&
                        styles.selectedStar,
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
                  : `${rating}/5 - ${ratings[rating - 1]}`}
              </Text>

              <View style={styles.divider} />

              <Text style={styles.label}>
                {isReadOnly
                  ? "Your Comments"
                  : "Additional Comments (Optional)"}
              </Text>

              {isReadOnly ? (
                <View style={styles.readOnlyComments}>
                  <Text style={styles.commentText}>
                    {comments || "No additional comments."}
                  </Text>
                </View>
              ) : (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Tell us about your experience..."
                    placeholderTextColor={COLORS.muted}
                    value={comments}
                    onChangeText={setComments}
                    editable={!isSubmitting}
                    multiline
                    maxLength={1000}
                    textAlignVertical="top"
                    accessibilityLabel="Additional comments"
                  />

                  <Text style={styles.characterCount}>
                    {comments.length}/1000
                  </Text>
                </>
              )}

              {isReadOnly ? (
                <CustomButton
                  title="Go Back"
                  onPress={handleBack}
                />
              ) : isSubmitting ? (
                <View style={styles.submittingBox}>
                  <ActivityIndicator
                    size="small"
                    color={COLORS.secondary}
                  />

                  <Text style={styles.stateText}>
                    Submitting feedback...
                  </Text>
                </View>
              ) : (
                <CustomButton
                  title="Submit Feedback"
                  onPress={handleSubmit}
                />
              )}

              <Text style={styles.note}>
                {isReadOnly
                  ? "Submitted feedback cannot be edited."
                  : "Your feedback helps us improve campus maintenance services."}
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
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

  body: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    flexGrow: 1,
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
    flexWrap: "wrap",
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

  characterCount: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: "right",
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
    alignItems: "center",
    backgroundColor: COLORS.background,
    padding: 25,
    gap: 15,
  },

  stateText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },

  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },

  stateButton: {
    width: "100%",
    maxWidth: 300,
  },

  successBox: {
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    borderRadius: 12,
    padding: 18,
    gap: 10,
  },

  successTitle: {
    color: COLORS.resolved,
    fontSize: 18,
    fontWeight: "bold",
  },

  successText: {
    color: "#166534",
    fontSize: 14,
    lineHeight: 21,
  },

  submittedDate: {
    color: "#166534",
    fontSize: 12,
  },

  readOnlyComments: {
    backgroundColor: COLORS.background,
    padding: 15,
    borderRadius: 10,
    minHeight: 70,
  },

  commentText: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 22,
  },

  submittingBox: {
    backgroundColor: COLORS.background,
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    gap: 10,
  },
});