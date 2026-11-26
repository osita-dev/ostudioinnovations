import { NOT_CONNECTED_MESSAGE, supabase } from "@/lib/supabase";

// ============================================================
// APPLICATION LAYER — short CV applications for open positions
//
// Same contract as src/lib/applications.ts (never modified):
// INSERT into `job_applications` — the second source on the
// admin Applications screen — and THROW a plain-English error
// on failure, so the form keeps the applicant's answers and
// lets them retry. Supabase stays the only submission path.
// The optional PDF (the fallback when a CV link won't open) is
// uploaded first to the private `job-cvs` bucket; its storage
// path lands in the row's `cv_file` column.
// ============================================================

const CV_BUCKET = "job-cvs";

export interface JobApplicationInput {
  position: string;
  fullName: string;
  phone: string;
  email: string;
  cvLink?: string;
  cvFile?: File;
}

export async function submitJobApplication(data: JobApplicationInput): Promise<void> {
  if (!supabase) {
    console.error("[O Studio] Supabase env missing — see .env.example");
    throw new Error(NOT_CONNECTED_MESSAGE);
  }

  // 1) Optional PDF → private bucket first, so a row never exists
  //    with a path that doesn't resolve. Client validates type/size;
  //    the raw error is logged, the applicant sees plain English.
  let cvPath: string | null = null;
  if (data.cvFile) {
    const nameSlug =
      data.fullName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "applicant";
    cvPath = `applications/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}-${nameSlug}.pdf`;

    const { error } = await supabase.storage.from(CV_BUCKET).upload(cvPath, data.cvFile, {
      contentType: "application/pdf",
      upsert: false,
    });
    if (error) {
      console.error("[O Studio] CV upload failed:", error.message);
      throw new Error(
        "We couldn't upload your CV file just now — please try again, or paste a link instead."
      );
    }
  }

  // 2) The row — `cv_link` is null when only the PDF was sent.
  const { error } = await supabase.from("job_applications").insert({
    position: data.position,
    full_name: data.fullName,
    phone: data.phone,
    email: data.email,
    cv_link: data.cvLink?.trim() || null,
    cv_file: cvPath,
    status: "new",
  });

  if (error) {
    // Raw message is logged for debugging, never shown to the applicant.
    console.error("[O Studio] job application insert failed:", error.message);
    // Best-effort cleanup so a failed row leaves no orphan file behind.
    if (cvPath) {
      const { error: cleanup } = await supabase.storage.from(CV_BUCKET).remove([cvPath]);
      if (cleanup) console.error("[O Studio] orphan CV cleanup failed:", cleanup.message);
    }
    throw new Error(NOT_CONNECTED_MESSAGE);
  }
}
