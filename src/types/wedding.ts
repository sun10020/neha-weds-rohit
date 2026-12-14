export type EventId = "engagement" | "haldi" | "mehndi" | "sangeet" | "wedding" | "reception";

export interface Person {
  firstName: string;
  fullName: string;
  /** e.g. "Daughter of Mrs. & Mr. Chaturvedi" */
  parentsLine: string;
  bio: string;
  photo: ImageAsset;
}

export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** True while the asset is a stand-in. Renders a "replace me" badge. */
  placeholder?: boolean;
}

export interface Venue {
  name: string;
  addressLines: string[];
  city: string;
  /** Free-text query used for Google Maps search + embed. */
  mapsQuery: string;
  /** Optional explicit Google Maps link (e.g. a shared place link). */
  mapsUrl?: string;
  /** Optional precise location ("lat,lng") for the embedded map. Falls back to mapsQuery. */
  embedQuery?: string;
}

export interface EventTheme {
  /** Main accent colour (headings, buttons). */
  primary: string;
  /** Secondary accent (borders, ornaments). */
  secondary: string;
  /** Soft card background. */
  background: string;
  /** Text colour on the card. */
  text: string;
}

export interface WeddingEvent {
  id: EventId;
  name: string;
  tagline: string;
  description: string;
  /** ISO 8601 with offset, e.g. 2027-05-08T10:00:00+05:30. Omit while the date is to be announced. */
  start?: string;
  end?: string;
  /** Omit while the venue is to be announced. */
  venue?: Venue;
  /** "celebrated" for events that already happened (shown as a memory, no RSVP/directions). */
  status?: "upcoming" | "celebrated";
  dressCode?: string;
  theme: EventTheme;
}

export interface StoryMilestone {
  id: string;
  title: string;
  dateLabel: string;
  description: string;
  icon: "sparkles" | "coffee" | "plane" | "heart" | "ring" | "camera" | "home" | "star";
  image?: ImageAsset;
}

export interface GalleryImage extends ImageAsset {
  id: string;
  caption: string;
}

export type GalleryVideo =
  | { kind: "none"; title: string; description: string; poster?: ImageAsset }
  | { kind: "youtube"; title: string; description: string; youtubeId: string }
  | { kind: "file"; title: string; description: string; src: string; poster?: ImageAsset };

export interface GreetingTemplate {
  id: string;
  label: string;
  message: string;
}

export interface SampleWish {
  name: string;
  relationship?: string;
  message: string;
}

export interface WeddingConfig {
  bride: Person;
  groom: Person;
  /** Short display couple name, e.g. "Neha & Rohit". Derived if omitted. */
  hashtag: string;
  /** Main ceremony moment used by the countdown (ISO with offset). */
  weddingDate: string;
  /** IANA timezone used to display every date & time. */
  timezone: string;
  /** Locale for date formatting. */
  locale: string;
  intro: {
    blessing: string;
    mantra: string;
    invitationMessage: string;
    buttonLabel: string;
    envelopeLabel: string;
    soundHint: string;
  };
  hero: {
    announcement: string;
    subline: string;
    photo: ImageAsset;
    countdownLabel: string;
  };
  story: {
    title: string;
    subtitle: string;
    milestones: StoryMilestone[];
  };
  events: WeddingEvent[];
  gallery: {
    title: string;
    subtitle: string;
    images: GalleryImage[];
    video: GalleryVideo;
  };
  invitation: {
    invocation: string;
    brideFamily: string;
    groomFamily: string;
    request: string;
    closing: string;
    rsvpNote: string;
    hosts: string[];
  };
  venue: Venue & {
    description: string;
    photo: ImageAsset;
    parking: string[];
    travel: { title: string; detail: string }[];
    accommodation?: string;
  };
  whatsapp: {
    /** International format, digits only — e.g. 919876543210. */
    phoneNumber: string;
    /** Who receives the greetings (shown in UI). */
    recipientLabel: string;
    /**
     * Greeting template. Tokens: {bride} {groom} {guest} {relationship} {message}
     * {relationship} renders as " (Friend of the bride)" or empty.
     */
    greetingFormat: string;
    templates: GreetingTemplate[];
    shareMessage: string;
  };
  guestbook: {
    sampleWishes: SampleWish[];
  };
  rsvp: {
    enabled: boolean;
    /** ISO date-time after which the form closes. */
    deadline: string;
    maxGuests: number;
    dietaryOptions: string[];
  };
  liveStream: {
    /** Leave empty to hide. YouTube/Zoom/Meet link. */
    url: string;
    label: string;
    /** The "Watch live" button is visible only between these instants (ISO). */
    showFrom: string;
    showUntil: string;
  };
  music: {
    src: string;
    title: string;
    /** 0 – 1 */
    volume: number;
  };
  uploads: UploadSettings;
  closing: {
    title: string;
    message: string;
    signature: string;
  };
  seo: {
    title: string;
    description: string;
  };
  /** Headings & copy for every section (everything not tied to a specific data block). */
  sections: SectionsText;
  /** Optional overrides for built-in English UI labels: { "Directions": "Get there" }. */
  uiText?: Record<string, string>;
}

export interface SectionCopy {
  eyebrow: string;
  title?: string;
  subtitle?: string;
}

export interface SectionsText {
  story: SectionCopy;
  events: SectionCopy & { title: string };
  gallery: SectionCopy & { carouselHint: string };
  invitation: SectionCopy & { title: string; complimentsLabel: string; joiner: string };
  rsvp: SectionCopy & { title: string };
  whatsapp: SectionCopy & { title: string; shareQuestion: string };
  guestbook: SectionCopy & { title: string };
  venue: SectionCopy;
  shareMemories: { eyebrow: string; title: string; text: string; button: string };
  uploadPage: {
    title: string;
    subtitle: string;
    tipsTitle: string;
    tips: { icon: "wifi" | "clock" | "battery" | "lock"; title: string; text: string }[];
  };
}

export interface UploadSettings {
  maxPhotoSizeMB: number;
  maxVideoSizeMB: number;
  maxFilesPerBatch: number;
  /** Parallel file uploads from one browser. */
  concurrency: number;
  /** Rate limit: max upload sessions per IP per window. */
  sessionsPerWindow: number;
  windowMinutes: number;
  rootFolderName: string;
}
