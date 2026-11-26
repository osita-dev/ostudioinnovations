// ============================================================
// Open position — Customer Relations & Marketing Officer.
// The full posting copy, verbatim from the official advert, so
// the /careers/customer-relations page only handles layout.
// ============================================================

export interface JobPosting {
  /** Position label stored on every application row in Supabase. */
  position: string;
  title: string;
  industry: string;
  /** Opening questions and the "we are looking for" paragraph. */
  intro: string[];
  responsibilities: string[];
  requirements: string[];
  /** "What We Are Looking For" — lead line plus the list. */
  lookingForLead: string;
  lookingFor: string[];
  /** How to Apply — email, subject line and deadline (verbatim). */
  applyEmail: string;
  applySubject: string;
  deadline: string;
  closing: string;
  hashtags: string[];
}

export const customerRelationsPosting: JobPosting = {
  position: "Customer Relations & Marketing Officer",
  title: "Customer Relations & Marketing Officer",
  industry: "Creative Arts, Entertainment & Events",
  intro: [
    "Are you creative, energetic, sociable and passionate about customer engagement, marketing and entertainment?",
    "Do you have a flair for connecting with people, promoting exciting experiences and turning ideas into business opportunities?",
    "We are looking for a Customer Relations & Marketing Officer to join our team and help us grow our audience, strengthen customer relationships and promote our creative, artistic and entertainment activities.",
  ],
  responsibilities: [
    "Manage customer enquiries, bookings, reservations and general customer interactions.",
    "Build and maintain positive relationships with existing and prospective customers.",
    "Develop and implement marketing strategies to promote our creative, artistic and entertainment activities.",
    "Manage social media platforms and create engaging promotional content.",
    "Promote events, exhibitions, workshops, entertainment programmes and other activities.",
    "Identify new business opportunities, attract customers and develop strategic partnerships.",
    "Follow up on customer enquiries and convert potential customers into paying clients.",
    "Gather customer feedback and ensure excellent customer experience.",
    "Support event planning, coordination and promotional activities.",
    "Prepare regular customer engagement and marketing performance reports.",
  ],
  requirements: [
    "A Bachelor's degree or HND in Marketing, Mass Communication, Business Administration, Public Relations or a related field.",
    "1–3 years of relevant experience in marketing, customer service, entertainment, events or the creative industry.",
    "Excellent communication, interpersonal and relationship management skills.",
    "Good knowledge of social media platforms, particularly Instagram, Facebook, TikTok and WhatsApp Business.",
    "Ability to create engaging content, promotional captions and marketing materials.",
    "Familiarity with Canva and basic video editing tools such as CapCut will be an added advantage.",
    "Creative thinking, self-motivation and a strong customer-focused attitude.",
    "Good organisational skills and ability to work independently and as part of a team.",
    "Willingness to work weekends or outside regular working hours when required for events.",
  ],
  lookingForLead: "We want someone who is:",
  lookingFor: [
    "Creative, enthusiastic and innovative.",
    "Friendly, confident and approachable.",
    "Passionate about arts, entertainment and customer experiences.",
    "Proactive and results-oriented.",
    "Able to combine creativity with commercial and business development thinking.",
  ],
  applyEmail: "ostudioinnovations@gmail.com",
  applySubject: "Application – Customer Relations & Marketing Officer",
  deadline: "9th December, 2026",
  closing:
    "Come and be part of a team creating exciting experiences through arts, creativity and entertainment!",
  hashtags: [
    "#WeAreHiring",
    "#JobOpportunity",
    "#MarketingJobs",
    "#CustomerRelations",
    "#CreativeIndustry",
    "#EntertainmentJobs",
    "#LagosJobs",
  ],
};
