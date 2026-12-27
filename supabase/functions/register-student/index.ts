import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "@supabase/supabase-js";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(
  data: Record<string, unknown>,
  status = 200
) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse(
      { error: "Method not allowed." },
      405
    );
  }

  try {
    // 1. Initialize server-side Supabase client

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get(
      "SUPABASE_SERVICE_ROLE_KEY"
    );

    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse(
        { error: "Server configuration error." },
        500
      );
    }

    const supabaseAdmin = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // 2. Verify caller authentication

    const authHeader = req.headers.get("Authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return jsonResponse(
        { error: "Authentication required." },
        401
      );
    }

    const token = authHeader.slice(7);

    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token);

    if (authError || !user) {
      return jsonResponse(
        { error: "Invalid or expired session." },
        401
      );
    }

    // 3. Verify active admin role

    const {
      data: adminProfile,
      error: adminError,
    } = await supabaseAdmin
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .maybeSingle();

    if (adminError) {
      console.error("Admin profile lookup failed.");

      return jsonResponse(
        { error: "Unable to verify permissions." },
        500
      );
    }

    if (
      !adminProfile ||
      adminProfile.role !== "admin" ||
      adminProfile.status !== "Active"
    ) {
      return jsonResponse(
        { error: "Only active admins can register students." },
        403
      );
    }

    // 4. Read registration data

    let body;

    try {
      body = await req.json();
    } catch {
      return jsonResponse(
        { error: "Invalid request data." },
        400
      );
    }

    if (!body || typeof body !== "object") {
      return jsonResponse(
        { error: "Invalid request data." },
        400
      );
    }

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const rollNo =
      typeof body.rollNo === "string"
        ? body.rollNo.trim().toUpperCase()
        : "";

    const department =
      typeof body.department === "string"
        ? body.department.trim()
        : "";

    const semester =
      typeof body.semester === "number" ||
      typeof body.semester === "string"
        ? Number(body.semester)
        : NaN;

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    // 5. Validate input

    if (
      !name ||
      !email ||
      !rollNo ||
      !department ||
      !password
    ) {
      return jsonResponse(
        { error: "All fields are required." },
        400
      );
    }

    if (
      name.length > 100 ||
      rollNo.length > 30 ||
      department.length > 100 ||
      email.length > 254
    ) {
      return jsonResponse(
        { error: "One or more fields are too long." },
        400
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return jsonResponse(
        { error: "Enter a valid email address." },
        400
      );
    }

    if (
      !Number.isInteger(semester) ||
      semester < 1 ||
      semester > 8
    ) {
      return jsonResponse(
        { error: "Semester must be between 1 and 8." },
        400
      );
    }

    if (
      password.length < 8 ||
      new TextEncoder().encode(password).length > 72
    ) {
      return jsonResponse(
        { error: "Password must contain at least 8 characters and no more than 72 bytes." },
        400
      );
    }

    // 6. Check duplicate email

    const {
      data: existingEmail,
      error: emailError,
    } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (emailError) {
      return jsonResponse(
        { error: "Unable to validate email." },
        500
      );
    }

    if (existingEmail) {
      return jsonResponse(
        { error: "This email is already registered." },
        409
      );
    }

    // 7. Check duplicate roll number

    const {
      data: existingRoll,
      error: rollError,
    } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("roll_no", rollNo)
      .maybeSingle();

    if (rollError) {
      return jsonResponse(
        { error: "Unable to validate roll number." },
        500
      );
    }

    if (existingRoll) {
      return jsonResponse(
        { error: "This roll number is already registered." },
        409
      );
    }

    // 8. Create authentication account

    const {
      data: authData,
      error: createError,
    } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (createError || !authData.user) {
      if (
        createError?.code === "email_exists" ||
        createError?.code === "user_already_exists"
      ) {
        return jsonResponse(
          { error: "This email is already registered." },
          409
        );
      }

      console.error(
        "Account creation failed:",
        createError?.code
      );

      return jsonResponse(
        { error: "Unable to create student account." },
        400
      );
    }

    const studentId = authData.user.id;

    // 9. Create student profile

    const {
      data: student,
      error: profileError,
    } = await supabaseAdmin
      .from("profiles")
      .insert({
        id: studentId,
        name,
        email,
        roll_no: rollNo,
        department,
        semester,
        role: "student",
        status: "Active",
      })
      .select(
        "id, name, email, roll_no, department, semester, role, status"
      )
      .single();

    // 10. Cleanup if profile creation fails

    if (profileError) {
      const { error: cleanupError } =
        await supabaseAdmin.auth.admin.deleteUser(
          studentId
        );

      if (cleanupError) {
        console.error(
          "Account cleanup failed for:",
          studentId
        );

        return jsonResponse(
          {
            error:
              "Registration incomplete. Contact the system administrator.",
          },
          500
        );
      }

      if (profileError.code === "23505") {
        return jsonResponse(
          { error: "Email or roll number already exists." },
          409
        );
      }

      console.error(
        "Profile creation failed:",
        profileError.code
      );

      return jsonResponse(
        { error: "Unable to create student profile." },
        500
      );
    }

    // 11. Return successful response

    return jsonResponse(
      {
        success: true,
        message: "Student registered successfully.",
        student,
      },
      201
    );
  } catch {
    console.error("Unexpected registration error.");

    return jsonResponse(
      { error: "An unexpected server error occurred." },
      500
    );
  }
});