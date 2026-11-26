/**
 * ShortCvForm — the short CV application for open positions:
 * name, phone, email, then a CV/portfolio link with a direct
 * PDF upload as the fallback when the link doesn't work. Lands
 * in `job_applications` via src/lib/jobApplications.ts and swaps
 * to the confirmation screen in place on success.
 */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitJobApplication } from "@/lib/jobApplications";
import { ShortCvSuccess } from "@/components/careers/ShortCvSuccess";
import type { JobPosting } from "@/data/jobPostings";

interface FormValues {
  fullName: string;
  phone: string;
  email: string;
  cvLink: string;
}

// Client-side cap for the fallback PDF (the form is the only caller).
const MAX_CV_BYTES = 5 * 1024 * 1024;

export function ShortCvForm({ posting }: { posting: JobPosting }) {
  const [submitted, setSubmitted] = useState(false);
  const [applicantName, setApplicantName] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  // The PDF lives outside react-hook-form (file inputs are uncontrolled):
  // picked file, "at least one of link/PDF" notice, file type/size error.
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvNotice, setCvNotice] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { fullName: "", phone: "", email: "", cvLink: "" },
  });

  // Link is optional on its own — the PDF is the fallback — so the rule
  // only checks the shape when a value is present.
  const linkRegister = register("cvLink", {
    validate: (value) => {
      const link = value.trim();
      if (!link) return true;
      return (
        /^(https?:\/\/)?\S+\.\S+$/.test(link) ||
        "Please paste a valid link (https://…)"
      );
    },
  });

  const onSubmit = async (data: FormValues) => {
    const link = data.cvLink.trim();
    // Link OR PDF — at least one (the link may be broken, hence the file).
    if (!link && !cvFile) {
      setCvNotice("Please add a CV link — or upload a PDF below.");
      return;
    }
    if (cvFile) {
      const isPdf =
        cvFile.type === "application/pdf" ||
        cvFile.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) {
        setFileError("Please choose a PDF file.");
        return;
      }
      if (cvFile.size > MAX_CV_BYTES) {
        setFileError("That PDF is over 5 MB — please upload a smaller file.");
        return;
      }
    }
    setCvNotice(null);
    setFileError(null);

    // Supabase is the ONLY submission path: the row must exist in
    // `job_applications` (the admin Applications screen) before we
    // congratulate the applicant. Answers are kept on failure.
    setSending(true);
    setSendError(null);
    try {
      await submitJobApplication({
        position: posting.position,
        fullName: data.fullName.trim(),
        phone: data.phone.trim(),
        email: data.email.trim(),
        cvLink: link,
        cvFile: cvFile ?? undefined,
      });
      setApplicantName(data.fullName);
      setSubmitted(true);
      reset();
      setCvFile(null);
    } catch (err) {
      console.error("[O Studio] position application failed to send", err);
      setSendError(
        err instanceof Error
          ? err.message
          : "We couldn't send your application just now — please try again."
      );
    } finally {
      setSending(false);
    }
  };

  if (submitted) {
    return <ShortCvSuccess name={applicantName} position={posting.position} />;
  }

  return (
    <section className="border-t border-border py-20" id="apply">
      <div className="container max-w-2xl">
        <div className="mb-10 text-center">
          <p className="text-xs tracking-widest-plus uppercase text-primary mb-4">
            Quick apply
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl">Send your CV</h2>
          <p className="mt-4 text-muted-foreground">
            Just a few quick fields — we'll take it from there.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-card border border-border rounded-2xl p-8 sm:p-10 shadow-card space-y-6"
        >
          <div className="space-y-2">
            <Label htmlFor="cvFullName">Full Name *</Label>
            <Input id="cvFullName" placeholder="Your name" {...register("fullName", {
              required: "Please enter your full name",
              minLength: { value: 2, message: "Please enter your full name" },
            })} />
            {errors.fullName && (
              <p className="text-xs text-destructive">{errors.fullName.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cvPhone">Phone Number / WhatsApp Number *</Label>
            <Input id="cvPhone" placeholder="+234..." {...register("phone", {
              required: "Please enter a valid phone / WhatsApp number",
              minLength: { value: 7, message: "Please enter a valid phone / WhatsApp number" },
            })} />
            {errors.phone && (
              <p className="text-xs text-destructive">{errors.phone.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cvEmail">Email Address *</Label>
            <Input
              id="cvEmail"
              type="email"
              placeholder="you@example.com"
              {...register("email", {
                required: "Please enter a valid email address",
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: "Please enter a valid email address",
                },
              })}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cvLink">CV / Portfolio Link</Label>
            <Input
              id="cvLink"
              placeholder="Google Drive, Dropbox, Behance…"
              {...linkRegister}
              onChange={(e) => {
                setCvNotice(null);
                linkRegister.onChange(e);
              }}
            />
            <p className="text-xs text-muted-foreground">
              Paste a shareable link to your CV or portfolio. Make sure anyone
              with the link can open it.
            </p>
            {(errors.cvLink || cvNotice) && (
              <p className="text-xs text-destructive">
                {errors.cvLink?.message ?? cvNotice}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cvFile">Upload CV (PDF)</Label>
            <Input
              id="cvFile"
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => {
                setCvFile(e.target.files?.[0] ?? null);
                setFileError(null);
                setCvNotice(null);
              }}
            />
            <p className="text-xs text-muted-foreground">
              If your link isn't working, upload your CV as a PDF instead —
              max 5 MB. Either the link or the file is fine.
            </p>
            {fileError && (
              <p className="text-xs text-destructive">{fileError}</p>
            )}
          </div>

          {/* SEND ERROR — form data is kept, applicant can retry */}
          {sendError && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
            >
              <p>{sendError}</p>
            </div>
          )}

          <div className="flex justify-center pt-2">
            <Button type="submit" className="rounded-full px-8" disabled={sending}>
              {sending ? "Sending…" : "Submit Application"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
