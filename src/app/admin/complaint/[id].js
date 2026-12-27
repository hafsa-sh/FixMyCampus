import { useCallback, useState } from "react";

import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "../../../constants/colors";
import { useAuth } from "../../../context/AuthContext";
import useRealtime from "../../../hooks/useRealtime";

import { getComplaintById } from "../../../services/complaintService";
import { getComplaintPhotoUrl } from "../../../services/photoService";

import {
  getAdminComplaintFeedback,
  getComplaintReporter,
  getComplaintStatusHistory,
  getSimilarReportsCount,
} from "../../../services/adminComplaintService";

import CustomButton from "../../../components/CustomButton";
import StatusBadge from "../../../components/StatusBadge";

const statuses = [
  "Pending",
  "In Progress",
  "Resolved",
];

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatDate(value) {
  if (!value) return "Not Available";

  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.label}>{label}</Text>

      <Text style={styles.value}>
        {value ?? "Not Available"}
      </Text>
    </View>
  );
}

function LoadingSection({ message }) {
  return (
    <View style={styles.centerBox}>
      <ActivityIndicator
        size="small"
        color={COLORS.secondary}
      />

      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );
}

function ErrorSection({ message, onRetry }) {
  return (
    <View style={styles.centerBox}>
      <Text style={styles.errorText}>{message}</Text>

      <View style={styles.retryButton}>
        <CustomButton
          title="Try Again"
          onPress={onRetry}
        />
      </View>
    </View>
  );
}

export default function AdminComplaintDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();

  const complaintId = Array.isArray(id) ? id[0] : id;

  const [isFocused, setIsFocused] = useState(false);

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [reporter, setReporter] = useState(null);
  const [similarCount, setSimilarCount] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [history, setHistory] = useState([]);

  const [extraLoading, setExtraLoading] = useState(true);
  const [extraErrors, setExtraErrors] = useState({});
  const [extraReloadKey, setExtraReloadKey] = useState(0);

  const [photoUrl, setPhotoUrl] = useState(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [photoReloadKey, setPhotoReloadKey] = useState(0);

  const isAdmin =
    !!user?.id &&
    user.role === "admin" &&
    user.status === "Active";

  const validId =
    typeof complaintId === "string" &&
    uuidPattern.test(complaintId);

  const currentComplaint =
    isAdmin && complaint?.id === complaintId
      ? complaint
      : null;

  const photoPath = currentComplaint?.photoPath;
  const studentId = currentComplaint?.studentId;

  const realtimeEnabled =
    isFocused && isAdmin && validId;

  const complaintFilter = validId
    ? `complaint_id=eq.${complaintId}`
    : null;

  // Track screen focus

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);

      return () => {
        setIsFocused(false);
      };
    }, [])
  );

  // Realtime callbacks

  const handleComplaintChange = useCallback(() => {
    setReloadKey((previous) => previous + 1);
    setExtraReloadKey((previous) => previous + 1);
  }, []);

  const handleExtraChange = useCallback(() => {
    setExtraReloadKey((previous) => previous + 1);
  }, []);

  // Subscribe to complaint changes

  useRealtime(
    "complaints",
    handleComplaintChange,
    realtimeEnabled,
    validId ? `id=eq.${complaintId}` : null
  );

  // Subscribe to reporter profile changes

  useRealtime(
    "profiles",
    handleExtraChange,
    realtimeEnabled && !!studentId,
    studentId ? `id=eq.${studentId}` : null
  );

  // Subscribe to similar reports

  useRealtime(
    "similar_reports",
    handleExtraChange,
    realtimeEnabled,
    complaintFilter
  );

  // Subscribe to student feedback

  useRealtime(
    "feedback",
    handleExtraChange,
    realtimeEnabled,
    complaintFilter
  );

  // Subscribe to status history

  useRealtime(
    "status_history",
    handleExtraChange,
    realtimeEnabled,
    complaintFilter
  );

  // Load complaint details

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadComplaint() {
        try {
          if (!isAdmin) {
            if (active) {
              setComplaint(null);
              setError(
                "You are not authorized to view this complaint."
              );
            }

            return;
          }

          if (!validId) {
            if (active) {
              setComplaint(null);
              setError("");
            }

            return;
          }

          const data = await getComplaintById(complaintId);

          if (active) {
            setComplaint(data);
            setError("");
          }
        } catch (error) {
          if (active) {
            setError(
              "Unable to load complaint details."
            );
          }

          console.warn(
            "Complaint loading failed:",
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
      isAdmin,
      validId,
      reloadKey,
    ])
  );

  // Load additional complaint information

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setExtraErrors({});
      setExtraLoading(true);

      if (
        loading ||
        !isAdmin ||
        !studentId ||
        !validId
      ) {
        setReporter(null);
        setSimilarCount(null);
        setFeedback(null);
        setHistory([]);
        setExtraLoading(false);

        return () => {
          active = false;
        };
      }

      async function loadAdditionalDetails() {
        const results = await Promise.allSettled([
          getComplaintReporter(studentId),
          getSimilarReportsCount(complaintId),
          getAdminComplaintFeedback(complaintId),
          getComplaintStatusHistory(complaintId),
        ]);

        if (!active) return;

        const errors = {};

        if (results[0].status === "fulfilled") {
          setReporter(results[0].value);
        } else {
          setReporter(null);

          errors.reporter =
            "Unable to load reporter information.";
        }

        if (results[1].status === "fulfilled") {
          setSimilarCount(results[1].value);
        } else {
          setSimilarCount(null);

          errors.similar =
            "Unable to load similar reports count.";
        }

        if (results[2].status === "fulfilled") {
          setFeedback(results[2].value);
        } else {
          setFeedback(null);

          errors.feedback =
            "Unable to load student feedback.";
        }

        if (results[3].status === "fulfilled") {
          setHistory(results[3].value);
        } else {
          setHistory([]);

          errors.history =
            "Unable to load status history.";
        }

        setExtraErrors(errors);
        setExtraLoading(false);
      }

      loadAdditionalDetails();

      return () => {
        active = false;
      };
    }, [
      complaintId,
      studentId,
      user?.id,
      isAdmin,
      validId,
      loading,
      extraReloadKey,
    ])
  );

  // Load complaint photo separately

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setPhotoUrl(null);
      setPhotoError("");
      setPhotoLoading(false);

      if (loading || !isAdmin || !photoPath) {
        return () => {
          active = false;
        };
      }

      setPhotoLoading(true);

      async function loadPhoto() {
        try {
          const url = await getComplaintPhotoUrl(photoPath);

          if (active) {
            if (!url) {
              setPhotoError(
                "Complaint photo is unavailable."
              );
            } else {
              setPhotoUrl(url);
            }
          }
        } catch (error) {
          if (active) {
            setPhotoError(
              "Unable to load complaint photo."
            );
          }

          console.warn(
            "Photo loading failed:",
            error.message
          );
        } finally {
          if (active) {
            setPhotoLoading(false);
          }
        }
      }

      loadPhoto();

      return () => {
        active = false;
      };
    }, [
      complaintId,
      photoPath,
      user?.id,
      isAdmin,
      loading,
      photoReloadKey,
    ])
  );

  // Back navigation

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/admin/complaints");
    }
  }

  // Retry complaint loading

  function handleRetry() {
    setLoading(true);
    setError("");
    setReloadKey((previous) => previous + 1);
  }

  // Retry additional information

  function handleExtraRetry() {
    setExtraLoading(true);
    setExtraErrors({});
    setExtraReloadKey((previous) => previous + 1);
  }

  // Retry photo loading

  function handlePhotoRetry() {
    setPhotoUrl(null);
    setPhotoError("");
    setPhotoLoading(true);
    setPhotoReloadKey((previous) => previous + 1);
  }

  // Current complaint progress

  const currentStatusIndex = statuses.indexOf(
    currentComplaint?.status
  );

  const resolution = history.find(
    (item) => item.new_status === "Resolved"
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* Header */}

        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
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

            <Text style={styles.backText}>Back</Text>
          </Pressable>

          <Text style={styles.title}>
            Complaint Details
          </Text>

          <Text style={styles.subtitle}>
            Review complaint information.
          </Text>
        </View>

        <View style={styles.content}>
          {loading ? (
            <View style={styles.card}>
              <LoadingSection
                message="Loading complaint details..."
              />
            </View>
          ) : error ? (
            <View style={styles.card}>
              <Text style={styles.heading}>
                Unable to Load Complaint
              </Text>

              <ErrorSection
                message={error}
                onRetry={handleRetry}
              />
            </View>
          ) : !currentComplaint ? (
            <View style={styles.card}>
              <Text style={styles.notFoundTitle}>
                Complaint Not Found
              </Text>

              <Text style={styles.emptyText}>
                The requested complaint is unavailable.
              </Text>

              <CustomButton
                title="Back to Complaints"
                onPress={() =>
                  router.replace("/admin/complaints")
                }
              />
            </View>
          ) : (
            <>
              {/* Complaint Information */}

              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.complaintId}>
                    {currentComplaint.complaintNo}
                  </Text>

                  <StatusBadge
                    status={currentComplaint.status}
                  />
                </View>

                <Text style={styles.complaintTitle}>
                  {currentComplaint.title}
                </Text>

                <DetailRow
                  label="Category"
                  value={currentComplaint.category}
                />

                <DetailRow
                  label="Building"
                  value={currentComplaint.building}
                />

                <DetailRow
                  label="Location"
                  value={currentComplaint.location}
                />

                <DetailRow
                  label="Reported On"
                  value={formatDate(
                    currentComplaint.createdAt
                  )}
                />

                <DetailRow
                  label="Last Updated"
                  value={formatDate(
                    currentComplaint.updatedAt
                  )}
                />

                <View style={styles.descriptionBox}>
                  <Text style={styles.label}>
                    Description
                  </Text>

                  <Text style={styles.description}>
                    {currentComplaint.description}
                  </Text>
                </View>
              </View>

              {/* Reporter Information */}

              <View style={styles.card}>
                <Text style={styles.heading}>
                  Reporter Information
                </Text>

                {extraLoading ? (
                  <LoadingSection
                    message="Loading reporter..."
                  />
                ) : extraErrors.reporter ? (
                  <ErrorSection
                    message={extraErrors.reporter}
                    onRetry={handleExtraRetry}
                  />
                ) : reporter ? (
                  <>
                    <DetailRow
                      label="Student Name"
                      value={reporter.name}
                    />

                    <DetailRow
                      label="Roll Number"
                      value={reporter.roll_no}
                    />

                    <DetailRow
                      label="Email"
                      value={reporter.email}
                    />

                    <DetailRow
                      label="Department"
                      value={reporter.department}
                    />

                    <DetailRow
                      label="Semester"
                      value={reporter.semester}
                    />

                    <DetailRow
                      label="Account Status"
                      value={reporter.status}
                    />
                  </>
                ) : (
                  <Text style={styles.emptyText}>
                    Reporter information is unavailable.
                  </Text>
                )}
              </View>

              {/* Complaint Photo */}

              <View style={styles.card}>
                <Text style={styles.heading}>
                  Complaint Photo
                </Text>

                {!photoPath ? (
                  <View style={styles.centerBox}>
                    <SymbolView
                      name={{
                        ios: "photo",
                        android: "image",
                        web: "image",
                      }}
                      size={38}
                      tintColor={COLORS.muted}
                    />

                    <Text style={styles.emptyText}>
                      No photo was attached to this complaint.
                    </Text>
                  </View>
                ) : photoLoading ? (
                  <LoadingSection
                    message="Loading complaint photo..."
                  />
                ) : photoError ? (
                  <ErrorSection
                    message={photoError}
                    onRetry={handlePhotoRetry}
                  />
                ) : photoUrl ? (
                  <Image
                    source={{ uri: photoUrl }}
                    style={styles.complaintPhoto}
                    resizeMode="contain"
                    accessibilityLabel="Uploaded complaint photo"
                    onError={() => {
                      setPhotoError(
                        "Unable to display complaint photo."
                      );
                    }}
                  />
                ) : (
                  <LoadingSection
                    message="Preparing complaint photo..."
                  />
                )}
              </View>

              {/* Similar Reports */}

              <View style={styles.card}>
                <Text style={styles.heading}>
                  Similar Reports
                </Text>

                {extraLoading ? (
                  <LoadingSection
                    message="Loading similar reports..."
                  />
                ) : extraErrors.similar ? (
                  <ErrorSection
                    message={extraErrors.similar}
                    onRetry={handleExtraRetry}
                  />
                ) : (
                  <View style={styles.similarBox}>
                    <SymbolView
                      name={{
                        ios: "person.2",
                        android: "groups",
                        web: "groups",
                      }}
                      size={32}
                      tintColor={COLORS.secondary}
                    />

                    <View style={styles.similarContent}>
                      <Text style={styles.similarCount}>
                        {similarCount ?? 0}
                      </Text>

                      <Text style={styles.infoText}>
                        {similarCount === 1
                          ? "Additional student reported the same issue."
                          : "Additional students reported the same issue."}
                      </Text>
                    </View>
                  </View>
                )}
              </View>

              {/* Complaint Progress */}

              <View style={styles.card}>
                <Text style={styles.heading}>
                  Complaint Progress
                </Text>

                {statuses.map((status, index) => {
                  const isCurrent =
                    index === currentStatusIndex;

                  const isCompleted =
                    status === "Pending" ||
                    isCurrent ||
                    history.some(
                      (item) => item.new_status === status
                    );

                  return (
                    <View
                      key={status}
                      style={styles.progressRow}
                    >
                      <View
                        style={[
                          styles.progressCircle,
                          isCompleted &&
                            styles.completedCircle,
                        ]}
                      >
                        {isCompleted && (
                          <Text style={styles.checkmark}>
                            ✓
                          </Text>
                        )}
                      </View>

                      <Text
                        style={[
                          styles.progressText,
                          isCompleted &&
                            styles.completedText,
                        ]}
                      >
                        {status}
                      </Text>

                      {isCurrent && (
                        <Text style={styles.currentText}>
                          Current Status
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>

              {/* Status History */}

              <View style={styles.card}>
                <Text style={styles.heading}>
                  Status History
                </Text>

                {extraLoading ? (
                  <LoadingSection
                    message="Loading status history..."
                  />
                ) : extraErrors.history ? (
                  <ErrorSection
                    message={extraErrors.history}
                    onRetry={handleExtraRetry}
                  />
                ) : history.length === 0 ? (
                  <Text style={styles.emptyText}>
                    No status updates have been recorded yet.
                  </Text>
                ) : (
                  history.map((item) => (
                    <View
                      key={item.id}
                      style={styles.historyItem}
                    >
                      <View style={styles.historyHeader}>
                        <Text
                          style={styles.historyTransition}
                        >
                          {item.old_status} → {item.new_status}
                        </Text>

                        <StatusBadge
                          status={item.new_status}
                        />
                      </View>

                      <Text style={styles.historyDate}>
                        {formatDate(item.created_at)}
                      </Text>

                      <DetailRow
                        label="Maintenance Staff"
                        value={item.staff_name}
                      />

                      <DetailRow
                        label="Remarks"
                        value={item.remarks}
                      />

                      <Text
                        style={[
                          styles.verificationText,
                          {
                            color: item.verified
                              ? COLORS.resolved
                              : COLORS.muted,
                          },
                        ]}
                      >
                        {item.verified
                          ? "Maintenance verified"
                          : "Maintenance not verified"}
                      </Text>
                    </View>
                  ))
                )}
              </View>

              {/* Student Feedback */}

              <View style={styles.card}>
                <Text style={styles.heading}>
                  Student Feedback
                </Text>

                {extraLoading ? (
                  <LoadingSection
                    message="Loading student feedback..."
                  />
                ) : extraErrors.feedback ? (
                  <ErrorSection
                    message={extraErrors.feedback}
                    onRetry={handleExtraRetry}
                  />
                ) : feedback ? (
                  <>
                    <View style={styles.ratingRow}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Text
                          key={star}
                          style={[
                            styles.star,
                            {
                              color:
                                star <= feedback.rating
                                  ? "#F59E0B"
                                  : COLORS.border,
                            },
                          ]}
                        >
                          ★
                        </Text>
                      ))}

                      <Text style={styles.ratingValue}>
                        {feedback.rating}/5
                      </Text>
                    </View>

                    <View style={styles.descriptionBox}>
                      <Text style={styles.label}>
                        Student Comments
                      </Text>

                      <Text style={styles.description}>
                        {feedback.comments ||
                          "No comments provided."}
                      </Text>
                    </View>

                    <Text style={styles.historyDate}>
                      Submitted on{" "}
                      {formatDate(feedback.created_at)}
                    </Text>
                  </>
                ) : (
                  <Text style={styles.emptyText}>
                    {currentComplaint.status === "Resolved"
                      ? "The student has not submitted feedback yet."
                      : "Feedback becomes available after complaint resolution."}
                  </Text>
                )}
              </View>

              {/* Maintenance Verification */}

              {currentComplaint.status !== "Resolved" ? (
                <>
                  <View style={styles.infoBox}>
                    <View style={styles.infoHeader}>
                      <SymbolView
                        name={{
                          ios: "checkmark.shield",
                          android: "verified_user",
                          web: "verified_user",
                        }}
                        size={24}
                        tintColor={COLORS.primary}
                      />

                      <Text style={styles.infoTitle}>
                        Maintenance Verification
                      </Text>
                    </View>

                    <Text style={styles.infoText}>
                      Confirm the maintenance staff's response
                      before marking this complaint as resolved.
                    </Text>
                  </View>

                  <CustomButton
                    title="Update Complaint Status"
                    onPress={() =>
                      router.push({
                        pathname: "/admin/update-status",
                        params: {
                          id: currentComplaint.id,
                        },
                      })
                    }
                  />
                </>
              ) : (
                <View style={styles.resolvedBox}>
                  <SymbolView
                    name={{
                      ios: "checkmark.circle.fill",
                      android: "check_circle",
                      web: "check_circle",
                    }}
                    size={26}
                    tintColor={COLORS.resolved}
                  />

                  <View style={styles.resolvedContent}>
                    <Text style={styles.resolvedText}>
                      This complaint has been resolved.
                    </Text>

                    {!extraLoading &&
                      !extraErrors.history &&
                      resolution?.verified && (
                        <Text style={styles.infoText}>
                          Maintenance verified by admin.
                        </Text>
                      )}
                  </View>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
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
    padding: 20,
    gap: 10,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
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
    paddingBottom: 30,
    gap: 16,
  },

  card: {
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 12,
    elevation: 2,
    gap: 12,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  complaintId: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: "600",
  },

  complaintTitle: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: "bold",
  },

  detail: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 10,
    gap: 5,
  },

  label: {
    color: COLORS.muted,
    fontSize: 13,
  },

  value: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "500",
  },

  descriptionBox: {
    gap: 6,
  },

  description: {
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 23,
  },

  heading: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 5,
  },

  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 5,
  },

  progressCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  completedCircle: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },

  checkmark: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },

  progressText: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 15,
  },

  completedText: {
    color: COLORS.secondary,
    fontWeight: "600",
  },

  currentText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "600",
  },

  infoBox: {
    backgroundColor: "#E0F2F1",
    padding: 16,
    borderRadius: 10,
    gap: 10,
  },

  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  infoTitle: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "bold",
  },

  infoText: {
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 21,
  },

  resolvedBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    padding: 16,
    borderRadius: 10,
    gap: 10,
  },

  resolvedContent: {
    flex: 1,
    gap: 5,
  },

  resolvedText: {
    color: COLORS.resolved,
    fontSize: 14,
    fontWeight: "600",
  },

  notFoundTitle: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
  },

  centerBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    gap: 12,
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },

  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },

  retryButton: {
    width: "100%",
    maxWidth: 300,
  },

  complaintPhoto: {
    width: "100%",
    height: 260,
    borderRadius: 10,
    backgroundColor: COLORS.background,
  },

  similarBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E0F2F1",
    padding: 16,
    borderRadius: 10,
    gap: 15,
  },

  similarContent: {
    flex: 1,
    gap: 4,
  },

  similarCount: {
    color: COLORS.secondary,
    fontSize: 28,
    fontWeight: "bold",
  },

  historyItem: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    gap: 10,
  },

  historyHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  historyTransition: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "bold",
  },

  historyDate: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
  },

  verificationText: {
    fontSize: 13,
    fontWeight: "600",
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 5,
  },

  star: {
    fontSize: 30,
  },

  ratingValue: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
});