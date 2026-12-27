import { supabase } from "../lib/supabase";

// Convert database fields into application fields

function formatStudent(student) {
  return {
    id: student.id,
    name: student.name,
    email: student.email,
    rollNo: student.roll_no ?? "",
    department: student.department ?? "",
    semester: student.semester,
    role: student.role,
    status: student.status,
    createdAt: student.created_at,
  };
}

// Get all registered students

export async function getAllStudents() {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(formatStudent);
}

// Get a student by UUID

export async function getStudentById(studentId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", studentId)
    .eq("role", "student")
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? formatStudent(data) : null;
}

// Update student personal and academic information

export async function updateStudentProfile(
  studentId,
  studentData
) {
  const { data, error } = await supabase
    .from("profiles")
    .update({
      name: studentData.name.trim(),
      roll_no: studentData.rollNo.trim(),
      department: studentData.department.trim(),
      semester: Number(studentData.semester),
    })
    .eq("id", studentId)
    .eq("role", "student")
    .select()
    .single();

  if (error) {
    throw error;
  }

  return formatStudent(data);
}

// Activate or deactivate a student account

export async function updateStudentStatus(
  studentId,
  status
) {
  if (!["Active", "Inactive"].includes(status)) {
    throw new Error("Invalid student status.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      status: status,
    })
    .eq("id", studentId)
    .eq("role", "student")
    .select()
    .single();

  if (error) {
    throw error;
  }

  return formatStudent(data);
}
// Register a new student through the secure Edge Function

export async function registerStudent(studentData) {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError || !session?.access_token) {
    throw new Error(
      "Your session has expired. Please log in again."
    );
  }

  const { data, error } = await supabase.functions.invoke(
    "register-student",
    {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
      body: {
        name: studentData.name.trim(),
        email: studentData.email.trim().toLowerCase(),
        rollNo: studentData.rollNo.trim().toUpperCase(),
        department: studentData.department.trim(),
        semester: Number(studentData.semester),
        password: studentData.password,
      },
    }
  );

  if (error) {
    let message =
      "Unable to confirm registration. Check the students list before retrying.";

    if (error.context?.json) {
      try {
        const response = await error.context.json();

        if (typeof response?.error === "string") {
          message = response.error;
        }
      } catch {
        if (error.context.status === 401) {
          message =
            "Your session has expired. Please log in again.";
        } else if (error.context.status === 403) {
          message =
            "Only active admins can register students.";
        } else if (error.context.status === 409) {
          message =
            "This email or roll number is already registered.";
        }
      }
    }

    throw new Error(message);
  }

  if (!data?.success || !data?.student?.id) {
    throw new Error(
      "Unable to confirm registration. Check the students list before retrying."
    );
  }

  return formatStudent(data.student);
}