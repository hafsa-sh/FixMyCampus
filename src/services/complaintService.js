import { supabase } from "../lib/supabase";

function formatComplaint(complaint) {
  return {
    id: complaint.id,
    complaintNo: `CMP-${String(complaint.complaint_no).padStart(3, "0")}`,
    title: complaint.title,
    category: complaint.category,
    building: complaint.building,
    location: complaint.location,
    description: complaint.description,
    status: complaint.status,
    studentId: complaint.student_id,
    photoPath: complaint.photo_path,
    createdAt: complaint.created_at,
    updatedAt: complaint.updated_at,
    date: new Date(complaint.created_at).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
  };
}

export async function createComplaint(complaint) {
  const { data, error } = await supabase
    .from("complaints")
    .insert({
      student_id: complaint.studentId,
      title: complaint.title.trim(),
      category: complaint.category,
      building: complaint.building.trim(),
      location: complaint.location.trim(),
      description: complaint.description.trim(),
      photo_path: complaint.photoPath ?? null,
    })
    .select()
    .single();

  if (error) throw error;

  return formatComplaint(data);
}

export async function getAllComplaints() {
  const { data, error } = await supabase
    .from("complaints")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data.map(formatComplaint);
}

export async function getStudentComplaints(studentId) {
  const { data, error } = await supabase
    .from("complaints")
    .select("*")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data.map(formatComplaint);
}

export async function getComplaintById(id) {
  const { data, error } = await supabase
    .from("complaints")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? formatComplaint(data) : null;
}