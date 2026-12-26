import { supabase } from "../lib/supabase";

export async function reportSimilarIssue(complaintId, studentId) {
  const { data, error } = await supabase
    .from("similar_reports")
    .insert({
      complaint_id: complaintId,
      student_id: studentId,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function hasReportedSimilarIssue(complaintId, studentId) {
  const { data, error } = await supabase
    .from("similar_reports")
    .select("id")
    .eq("complaint_id", complaintId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data !== null;
}