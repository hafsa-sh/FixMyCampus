import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  useFocusEffect,
  useIsFocused,
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "../../../components/CustomButton";
import StatusBadge from "../../../components/StatusBadge";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import useRealtime from "../../../hooks/useRealtime";

import { getComplaintById } from "../../../services/complaintService";
import { getComplaintFeedback } from "../../../services/feedbackService";
import { getComplaintPhotoUrl } from "../../../services/photoService";

import {
  hasReportedSimilarIssue,
  reportSimilarIssue,
} from "../../../services/similarReportService";

const statuses = ["Pending", "In Progress", "Resolved"];

export default function ComplaintDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const isFocused = useIsFocused();

  const complaintId = Array.isArray(id) ? id[0] : id;

  const isStudent =
    user?.role === "student" &&
    user?.status === "Active";

  const validId =
    typeof complaintId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      complaintId
    );

  const realtimeEnabled =
    isFocused && isStudent && !!user?.id && validId;

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [photoUrl, setPhotoUrl] = useState(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [photoReloadKey, setPhotoReloadKey] = useState(0);

  const [similarReported, setSimilarReported] = useState(false);
  const [similarLoading, setSimilarLoading] = useState(true);
  const [similarError, setSimilarError] = useState("");
  const [similarReloadKey, setSimilarReloadKey] = useState(0);
  const [isReporting, setIsReporting] = useState(false);

  const [feedback, setFeedback] = useState(null);
  const [feedbackLoading, setFeedbackLoading] = useState(true);
  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackReloadKey, setFeedbackReloadKey] = useState(0);

  const reportingRef = useRef(false);
  const confirmingRef = useRef(false);

  const currentStatus = statuses.indexOf(complaint?.status);

  const isOwner =
    !!complaint && complaint.studentId === user?.id;

  const canReportSimilar =
    !!complaint &&
    complaint.id === complaintId &&
    !!user?.id &&
    isStudent &&
    !isOwner &&
    complaint.status !== "Resolved";

  const canGiveFeedback =
    !!complaint &&
    complaint.id === complaintId &&
    isOwner &&
    isStudent &&
    complaint.status === "Resolved";

  const photoPath =
    complaint?.id === complaintId
      ? complaint.photoPath
      : null;

  // Realtime callbacks

  const handleComplaintChange = useCallback(() => {
    setReloadKey((previous) => previous + 1);
  }, []);

  const handleSimilarChange = useCallback(() => {
    setSimilarReloadKey((previous) => previous + 1);
  }, []);

  const handleFeedbackChange = useCallback(() => {
    setFeedbackReloadKey((previous) => previous + 1);
  }, []);

  // Realtime subscriptions

  useRealtime(
    "complaints",
    handleComplaintChange,
    realtimeEnabled,
    validId ? `id=eq.${complaintId}` : null
  );

  useRealtime(
    "similar_reports",
    handleSimilarChange,
    realtimeEnabled && canReportSimilar,
    validId ? `complaint_id=eq.${complaintId}` : null
  );

  useRealtime(
    "feedback",
    handleFeedbackChange,
    realtimeEnabled && canGiveFeedback,
    validId ? `complaint_id=eq.${complaintId}` : null
  );

  // Load complaint details

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadComplaint() {
        if (!validId || !user?.id || !isStudent) {
          setComplaint(null);
          setLoading(false);
          setError("");
          return;
        }

        try {
          const data = await getComplaintById(complaintId);

          if (active) {
            setComplaint(data);
            setError("");
          }
        } catch (error) {
          if (active) {
            setError(
              "Unable to load complaint details. Please try again."
            );
          }

          console.error(
            "Complaint details loading failed:",
            error.message
          );
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadComplaint();

      return () => {
        active = false;
      };
    }, [
      complaintId,
      user?.id,
      isStudent,
      validId,
      reloadKey,
    ])
  );

  // Load attached photo

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setPhotoUrl(null);
      setPhotoError("");
      setPhotoLoading(false);

      async function loadPhoto() {
        if (
          loading ||
          !photoPath ||
          !user?.id ||
          !isStudent
        ) {
          return;
        }

        setPhotoLoading(true);

        try {
          const url = await getComplaintPhotoUrl(photoPath);

          if (!url) {
            throw new Error("Photo URL is unavailable.");
          }

          if (active) {
            setPhotoUrl(url);
          }
        } catch (error) {
          if (active) {
            setPhotoError(
              "Unable to load the attached photo."
            );

            setPhotoLoading(false);
          }

          console.error(
            "Complaint photo loading failed:",
            error.message
          );
        }
      }

      loadPhoto();

      return () => {
        active = false;
      };
    }, [
      photoPath,
      complaintId,
      user?.id,
      isStudent,
      loading,
      photoReloadKey,
    ])
  );

  // Load similar reporting status

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setSimilarReported(false);
      setSimilarError("");
      setSimilarLoading(true);

      async function loadSimilarReportStatus() {
        if (loading || !canReportSimilar) {
          if (active) {
            setSimilarLoading(false);
          }

          return;
        }

        try {
          const reported = await hasReportedSimilarIssue(
            complaintId,
            user.id
          );

          if (active) {
            setSimilarReported(reported);
          }
        } catch (error) {
          if (active) {
            setSimilarError(
              "Unable to check your reporting status."
            );
          }

          console.error(
            "Similar report status loading failed:",
            error.message
          );
        } finally {
          if (active) {
            setSimilarLoading(false);
          }
        }
      }

      loadSimilarReportStatus();

      return () => {
        active = false;
      };
    }, [
      complaintId,
      user?.id,
      loading,
      canReportSimilar,
      similarReloadKey,
    ])
  );

  // Load feedback status

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setFeedback(null);
      setFeedbackError("");
      setFeedbackLoading(true);

      async function loadFeedbackStatus() {
        if (loading || !canGiveFeedback) {
          if (active) {
            setFeedbackLoading(false);
          }

          return;
        }

        try {
          const data = await getComplaintFeedback(
            complaintId,
            user.id
          );

          if (active) {
            setFeedback(data);
          }
        } catch (error) {
          if (active) {
            setFeedbackError(
              "Unable to check feedback status."
            );
          }

          console.error(
            "Feedback status loading failed:",
            error.message
          );
        } finally {
          if (active) {
            setFeedbackLoading(false);
          }
        }
      }

      loadFeedbackStatus();

      return () => {
        active = false;
      };
    }, [
      complaintId,
      user?.id,
      loading,
      canGiveFeedback,
      feedbackReloadKey,
    ])
  );

  // Navigation

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/student/complaints");
    }
  }

  // Cross-platform alert

  function showAlert(title, message) {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  }

  // Retry handlers

  function handleRetry() {
    setLoading(true);
    setError("");
    setReloadKey((previous) => previous + 1);
  }

  function handlePhotoRetry() {
    setPhotoUrl(null);
    setPhotoError("");
    setPhotoLoading(true);
    setPhotoReloadKey((previous) => previous + 1);
  }

  function handleSimilarRetry() {
    setSimilarError("");
    setSimilarLoading(true);
    setSimilarReloadKey((previous) => previous + 1);
  }

  function handleFeedbackRetry() {
    setFeedbackError("");
    setFeedbackLoading(true);
    setFeedbackReloadKey((previous) => previous + 1);
  }

  // Submit similar report

  async function submitSimilarReport() {
    if (
      reportingRef.current ||
      similarReported ||
      similarLoading ||
      similarError ||
      !canReportSimilar
    ) {
      return;
    }

    reportingRef.current = true;
    setIsReporting(true);

    try {
      await reportSimilarIssue(complaintId, user.id);

      setSimilarReported(true);

      showAlert(
        "Similar Issue Reported",
        "Your report has been recorded successfully."
      );
    } catch (error) {
      if (error.code === "23505") {
        setSimilarReported(true);

        showAlert(
          "Already Reported",
          "You have already reported this issue."
        );
      } else if (error.code === "42501") {
        showAlert(
          "Reporting Not Allowed",
          "This complaint may no longer be eligible for similar reporting."
        );

        handleRetry();
      } else {
        console.error(
          "Similar issue reporting failed:",
          error.message
        );

        showAlert(
          "Submission Failed",
          "Unable to confirm your submission. Please try again."
        );

        handleSimilarRetry();
      }
    } finally {
      reportingRef.current = false;
      setIsReporting(false);
    }
  }

  // Similar report confirmation

  function handleSimilarReport() {
    if (
      confirmingRef.current ||
      reportingRef.current ||
      similarReported ||
      similarLoading ||
      similarError ||
      !canReportSimilar
    ) {
      return;
    }

    confirmingRef.current = true;

    const message =
      "Are you also facing this issue? Your report will be linked to the existing complaint instead of creating a duplicate.";

    if (Platform.OS === "web") {
      try {
        const confirmed = window.confirm(message);

        if (confirmed) {
          submitSimilarReport();
        }
      } finally {
        confirmingRef.current = false;
      }

      return;
    }

    Alert.alert(
      "Report Similar Issue",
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
          text: "Confirm",
          onPress: () => {
            confirmingRef.current = false;
            submitSimilarReport();
          },
        },
      ],
      {
        cancelable: false,
      }
    );
  }

  const details = complaint
    ? [
        {
          label: "Category",
          value: complaint.category,
        },
        {
          label: "Building",
          value: complaint.building,
        },
        {
          label: "Location",
          value: complaint.location,
        },
        {
          label: "Reported On",
          value: complaint.date,
        },
      ]
    : [];

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <View style={styles.header}>
        <Pressable onPress={handleBack}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>

        <Text style={styles.title}>
          Complaint Details
        </Text>

        <Text style={styles.subtitle}>
          Track issue information and progress.
        </Text>
      </View>

      {loading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.secondary}
          />

          <Text style={styles.stateText}>
            Loading complaint details...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.stateContainer}>
          <Text style={styles.heading}>
            Unable to Load Complaint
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
      ) : !complaint ||
        complaint.id !== complaintId ||
        !isStudent ? (
        <View style={styles.stateContainer}>
          <Text style={styles.heading}>
            Complaint Not Found
          </Text>

          <Text style={styles.stateText}>
            This complaint does not exist or is unavailable.
          </Text>

          <View style={styles.stateButton}>
            <CustomButton
              title="Go Back"
              onPress={handleBack}
            />
          </View>
        </View>
      ) : (
        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Complaint Information */}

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

            <View style={styles.divider} />

            {details.map((item) => (
              <View
                key={item.label}
                style={styles.detail}
              >
                <Text style={styles.label}>
                  {item.label}
                </Text>

                <Text style={styles.value}>
                  {item.value}
                </Text>
              </View>
            ))}

            <View style={styles.divider} />

            <Text style={styles.heading}>
              Description
            </Text>

            <Text style={styles.description}>
              {complaint.description}
            </Text>
          </View>

          {/* Attached Photo */}

          <View style={styles.card}>
            <Text style={styles.heading}>
              Attached Photo
            </Text>

            {!complaint.photoPath ? (
              <View style={styles.noPhotoBox}>
                <Text style={styles.noPhotoText}>
                  No photo was attached to this complaint.
                </Text>
              </View>
            ) : photoError ? (
              <View style={styles.photoState}>
                <Text style={styles.errorText}>
                  {photoError}
                </Text>

                <Pressable
                  style={styles.retryPhotoButton}
                  onPress={handlePhotoRetry}
                  accessibilityRole="button"
                >
                  <Text style={styles.retryPhotoText}>
                    Try Again
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.photoContainer}>
                {photoUrl && (
                  <Image
                    key={`${photoReloadKey}-${photoUrl}`}
                    source={{ uri: photoUrl }}
                    style={styles.attachedImage}
                    resizeMode="contain"
                    accessibilityLabel="Photo attached to complaint"
                    onLoad={() =>
                      setPhotoLoading(false)
                    }
                    onError={() => {
                      setPhotoLoading(false);

                      setPhotoError(
                        "Unable to display the attached photo."
                      );
                    }}
                  />
                )}

                {(photoLoading || !photoUrl) && (
                  <View style={styles.photoLoadingOverlay}>
                    <ActivityIndicator
                      size="large"
                      color={COLORS.secondary}
                    />

                    <Text style={styles.stateText}>
                      Loading photo...
                    </Text>
                  </View>
                )}
              </View>
            )}

            {!!complaint.photoPath &&
              !!photoUrl &&
              !photoLoading &&
              !photoError && (
                <Text style={styles.photoCaption}>
                  Photo submitted with the original complaint.
                </Text>
              )}
          </View>

          {/* Complaint Progress */}

          <View style={styles.card}>
            <Text style={styles.heading}>
              Complaint Progress
            </Text>

            {statuses.map((status, index) => (
              <View
                key={status}
                style={styles.statusRow}
              >
                <View
                  style={[
                    styles.circle,
                    index <= currentStatus &&
                      styles.completedCircle,
                  ]}
                >
                  <Text
                    style={[
                      styles.circleText,
                      index <= currentStatus &&
                        styles.completedCircleText,
                    ]}
                  >
                    {index <= currentStatus
                      ? "✓"
                      : index + 1}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.statusText,
                    index <= currentStatus &&
                      styles.completedText,
                  ]}
                >
                  {status}
                </Text>

                {index === currentStatus && (
                  <Text style={styles.current}>
                    Current
                  </Text>
                )}
              </View>
            ))}
          </View>

          {/* Similar Issue Reporting */}

          {canReportSimilar && (
            <View style={styles.infoBox}>
              <Text style={styles.heading}>
                Facing the same issue?
              </Text>

              <Text style={styles.description}>
                Flag this report instead of creating
                a duplicate complaint.
              </Text>

              {isReporting ? (
                <View style={styles.similarState}>
                  <ActivityIndicator
                    size="small"
                    color={COLORS.secondary}
                  />

                  <Text style={styles.stateText}>
                    Submitting your report...
                  </Text>
                </View>
              ) : similarLoading ? (
                <View style={styles.similarState}>
                  <ActivityIndicator
                    size="small"
                    color={COLORS.secondary}
                  />

                  <Text style={styles.stateText}>
                    Checking reporting status...
                  </Text>
                </View>
              ) : similarError ? (
                <View style={styles.similarState}>
                  <Text style={styles.errorText}>
                    {similarError}
                  </Text>

                  <Pressable
                    style={styles.retryPhotoButton}
                    onPress={handleSimilarRetry}
                    accessibilityRole="button"
                  >
                    <Text style={styles.retryPhotoText}>
                      Try Again
                    </Text>
                  </Pressable>
                </View>
              ) : similarReported ? (
                <View style={styles.reportedBox}>
                  <Text style={styles.reportedTitle}>
                    ✓ Already Reported
                  </Text>

                  <Text style={styles.reportedText}>
                    You have already reported that you
                    face this issue.
                  </Text>
                </View>
              ) : (
                <CustomButton
                  title="I Have the Same Issue"
                  onPress={handleSimilarReport}
                />
              )}
            </View>
          )}

          {/* Student Feedback */}

          {canGiveFeedback && (
            <View style={styles.card}>
              <Text style={styles.heading}>
                {feedback
                  ? "Your Feedback"
                  : "Share Your Feedback"}
              </Text>

              {feedbackLoading ? (
                <View style={styles.similarState}>
                  <ActivityIndicator
                    size="small"
                    color={COLORS.secondary}
                  />

                  <Text style={styles.stateText}>
                    Checking feedback status...
                  </Text>
                </View>
              ) : feedbackError ? (
                <View style={styles.similarState}>
                  <Text style={styles.errorText}>
                    {feedbackError}
                  </Text>

                  <Pressable
                    style={styles.retryPhotoButton}
                    onPress={handleFeedbackRetry}
                    accessibilityRole="button"
                  >
                    <Text style={styles.retryPhotoText}>
                      Try Again
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <>
                  {feedback ? (
                    <View style={styles.reportedBox}>
                      <Text style={styles.reportedTitle}>
                        ✓ Feedback Submitted
                      </Text>

                      <Text style={styles.reportedText}>
                        Your rating: {feedback.rating}/5
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.description}>
                      Tell us whether your issue has been
                      resolved satisfactorily.
                    </Text>
                  )}

                  <CustomButton
                    title={
                      feedback
                        ? "View Feedback"
                        : "Give Feedback"
                    }
                    onPress={() =>
                      router.push({
                        pathname: "/student/feedback",
                        params: { id: complaint.id },
                      })
                    }
                  />
                </>
              )}
            </View>
          )}
        </ScrollView>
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
    color: "#CBD5E1",
    fontSize: 14,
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
    fontSize: 23,
    fontWeight: "bold",
    color: COLORS.text,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  detail: {
    gap: 5,
  },

  label: {
    color: COLORS.muted,
    fontSize: 13,
  },

  value: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "500",
  },

  heading: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.primary,
  },

  description: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 22,
  },

  photoContainer: {
    width: "100%",
    height: 260,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },

  attachedImage: {
    width: "100%",
    height: "100%",
  },

  photoLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },

  photoCaption: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 18,
  },

  noPhotoBox: {
    backgroundColor: COLORS.background,
    padding: 20,
    borderRadius: 10,
    alignItems: "center",
  },

  noPhotoText: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },

  photoState: {
    backgroundColor: COLORS.background,
    padding: 20,
    borderRadius: 10,
    alignItems: "center",
    gap: 12,
  },

  retryPhotoButton: {
    borderWidth: 1,
    borderColor: COLORS.secondary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },

  retryPhotoText: {
    color: COLORS.secondary,
    fontWeight: "600",
    fontSize: 14,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 5,
  },

  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  completedCircle: {
    backgroundColor: COLORS.secondary,
  },

  circleText: {
    color: COLORS.dark,
    fontWeight: "bold",
  },

  completedCircleText: {
    color: COLORS.white,
  },

  statusText: {
    color: COLORS.muted,
    fontSize: 15,
    flex: 1,
  },

  completedText: {
    color: COLORS.text,
    fontWeight: "600",
  },

  current: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "600",
  },

  infoBox: {
    backgroundColor: "#E0F2F1",
    padding: 18,
    borderRadius: 12,
    gap: 12,
  },

  similarState: {
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 10,
    alignItems: "center",
    gap: 12,
  },

  reportedBox: {
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    padding: 15,
    borderRadius: 10,
    gap: 8,
  },

  reportedTitle: {
    color: COLORS.resolved,
    fontSize: 16,
    fontWeight: "bold",
  },

  reportedText: {
    color: "#166534",
    fontSize: 13,
    lineHeight: 20,
  },

  stateContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    gap: 18,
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
  },

  stateButton: {
    width: "100%",
    maxWidth: 300,
  },
});