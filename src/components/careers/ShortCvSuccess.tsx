/**
 * ShortCvSuccess — the confirmation screen after a position
 * application lands in Supabase: thanks, what happens next, and
 * the contact card pulled from the CMS so it never drifts.
 */
import { PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/lib/content";

export function ShortCvSuccess({
  name,
  position,
}: {
  name: string;
  position: string;
}) {
  const settings = useSiteSettings();
  const firstName = name.trim().split(" ")[0] ?? "";

  return (
    <div className="container py-28 max-w-xl text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/15">
        <PartyPopper className="text-primary" size={28} />
      </div>
      <h1 className="font-serif-display text-3xl sm:text-4xl mb-6">
        Thank you for applying!
      </h1>
      <div className="space-y-4 text-muted-foreground leading-relaxed text-left">
        <p>
          Thank you{firstName ? `, ${firstName}` : ""} for your interest in joining
          O Studio Innovations as our {position}.
        </p>
        <p>
          We've received your details and CV. Our team will review every
          application and contact shortlisted candidates about the next steps.
        </p>
        <p className="text-foreground">
          Only shortlisted candidates will be contacted — please keep an eye on
          your phone and email.
        </p>
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground space-y-1.5 text-left">
        <p className="font-serif-display text-base text-foreground">
          O Studio Innovations
        </p>
        <p>Email: {settings.contact_email}</p>
        <p>Phone / WhatsApp: {settings.contact_phone}</p>
        <p>Location: {settings.contact_address}</p>
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        Your application is in — no further action needed on your side.
      </p>

      <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
        <Button asChild className="rounded-full px-8">
          <a href="/">Return Home</a>
        </Button>
      </div>
    </div>
  );
}
