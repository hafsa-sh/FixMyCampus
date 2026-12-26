import { supabase } from "../lib/supabase";

export async function getComplaintReporter(studentId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, email, roll_no, department, semester, status")
    .eq("id", studentId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function getSimilarReportsCount(complaintId) {
  const { count, error } = await supabase
    .from("similar_reports")
    .select("id", { count: "exact", head: true })
    .eq("complaint_id", complaintId);

  if (error) {
    throw error;
  }

  return count ?? 0;
}

export async function getAdminComplaintFeedback(complaintId) {
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .eq("complaint_id", complaintId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function getComplaintStatusHistory(complaintId) {
  const { data, error } = await supabase
    .from("status_history")
    .select("*")
    .eq("complaint_id", complaintId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
}

export async function updateComplaintStatus(
  complaintId,
  newStatus,
  staffName,
  remarks,
  verified
) {
  const { error } = await supabase.rpc(
    "update_complaint_status",
    {
      p_complaint_id: complaintId,
      p_new_status: newStatus,
      p_staff_name: staffName.trim(),
      p_remarks: remarks.trim(),
      p_verified: verified === true,
    }
  );

  if (error) {
    throw error;
  }
}