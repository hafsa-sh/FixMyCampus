import { supabase } from "../lib/supabase";

export async function getComplaintFeedback(complaintId, studentId) {
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .eq("complaint_id", complaintId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function submitFeedback(
  complaintId,
  studentId,
  rating,
  comments
) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Rating must be between 1 and 5.");
  }

  const { data, error } = await supabase
    .from("feedback")
    .insert({
      complaint_id: complaintId,
      student_id: studentId,
      rating: rating,
      comments: comments?.trim() || null,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}