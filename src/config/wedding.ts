/**
 * ─────────────────────────────────────────────────────────────
 *  WEDDING CONFIGURATION — the single source of truth.
 *  Edit this file to personalise the entire website.
 *  No React component needs to change when details change.
 * ─────────────────────────────────────────────────────────────
 *
 *  • Dates use ISO 8601 with an explicit offset (+05:30 = IST) so the
 *    countdown and every displayed time are identical for all guests,
 *    wherever they are. `timezone` controls how times are displayed.
 *  • Images: drop real photos into /public/images/... and update `src`,
 *    `width`, `height`, then remove `placeholder: true`.
 *  • Secrets (Google credentials, passwords) NEVER go here — use
 *    environment variables (see .env.example).
 */
import type { WeddingConfig } from "@/types/wedding";

const PALACE = {
  name: "Rajmahal Heritage Palace",
  addressLines: ["12 Lake Palace Road", "Near Gangaur Ghat"],
  city: "Udaipur, Rajasthan 313001, India",
  mapsQuery: "City Palace Udaipur Rajasthan",
};

export const wedding: WeddingConfig = {
  bride: {
    firstName: "Neha",
    fullName: "Neha Chaturvedi",
    parentsLine: "Daughter of Mrs. & Mr. Chaturvedi",
    bio: "A classical Kathak dancer at heart and an architect by profession, Neha finds poetry in old havelis, monsoon evenings and a perfectly brewed cup of masala chai. She is the friend who remembers every birthday and the sister who plans every family trip.",
    photo: {
      src: "/images/couple/bride.svg",
      alt: "Portrait of the bride — placeholder",
      width: 800,
      height: 1000,
      placeholder: true,
    },
  },
  groom: {
    firstName: "Rohit",
    fullName: "Rohit Gupta",
    parentsLine: "Son of Mrs. & Mr. Gupta",
    bio: "A software engineer who still writes letters by hand, Rohit loves long drives, old Kishore Kumar songs and cooking Sunday breakfasts for everyone he loves. Calm, curious and endlessly kind — the steady heartbeat of every gathering.",
    photo: {
      src: "/images/couple/groom.svg",
      alt: "Portrait of the groom — placeholder",
      width: 800,
      height: 1000,
      placeholder: true,
    },
  },
  hashtag: "#RohitWedsNeha",
  weddingDate: "2027-02-14T18:30:00+05:30",
  timezone: "Asia/Kolkata",
  locale: "en-IN",

  intro: {
    mantra: "॥ श्री गणेशाय नमः ॥",
    blessing: "With the blessings of Lord Ganesha",
    invitationMessage:
      "Together with our families, we joyfully invite you to celebrate the beginning of our forever.",
    buttonLabel: "Open Wedding Invitation",
  },

  hero: {
    announcement: "We are getting married",
    subline: "Two hearts, two families, one beautiful journey",
    photo: {
      src: "/images/couple/hero.svg",
      alt: "Neha and Rohit — couple photograph placeholder",
      width: 1200,
      height: 1500,
      placeholder: true,
    },
  },

  story: {
    title: "Our Story",
    subtitle: "Every love story is beautiful, but ours is our favourite",
    milestones: [
      {
        id: "first-meeting",
        title: "How We Met",
        dateLabel: "Monsoon, 2019",
        description:
          "A borrowed umbrella outside a tiny bookstore in Pune. He walked her to the bus stop; she forgot to return the umbrella. He still says it was the best thing he ever lost.",
        icon: "coffee",
      },
      {
        id: "friendship",
        title: "From Strangers to Best Friends",
        dateLabel: "2019 – 2021",
        description:
          "Countless cups of cutting chai, late-night conversations about everything and nothing, and a shared playlist that grew longer every week.",
        icon: "sparkles",
      },
      {
        id: "journey",
        title: "Our Journey Together",
        dateLabel: "2021 – 2025",
        description:
          "Road trips to the mountains, a slightly disastrous attempt at baking, two cities, one long-distance year and a love that only grew stronger.",
        icon: "plane",
      },
      {
        id: "engagement",
        title: "The Proposal",
        dateLabel: "December 2025",
        description:
          "At sunrise on the ghats of Udaipur — where it all began for her grandparents — he knelt with a ring and a borrowed umbrella. She said yes before he finished the question.",
        icon: "ring",
      },
      {
        id: "memories",
        title: "Special Memories",
        dateLabel: "Always",
        description:
          "Diwali at both homes, cricket matches with our fathers, cooking lessons from our mothers — two families slowly becoming one.",
        icon: "camera",
      },
      {
        id: "forever",
        title: "Forever Begins",
        dateLabel: "14 February 2027",
        description:
          "And now, surrounded by everyone we love, we take the seven pheras and begin our happily ever after.",
        icon: "heart",
      },
    ],
  },

  events: [
    {
      id: "mehndi",
      name: "Mehndi Ceremony",
      tagline: "Henna, laughter & love",
      description:
        "An afternoon of intricate henna, folk songs and sweet beginnings as the bride's hands bloom with the colours of love.",
      start: "2027-02-12T16:00:00+05:30",
      end: "2027-02-12T20:00:00+05:30",
      venue: { ...PALACE, name: "The Garden Courtyard, Rajmahal Heritage Palace" },
      dressCode: "Shades of green & floral prints",
      theme: { primary: "#4E6B3A", secondary: "#A3B18A", background: "#EEF2E3", text: "#2F3B24" },
    },
    {
      id: "haldi",
      name: "Haldi Ceremony",
      tagline: "Turmeric & marigolds",
      description:
        "A golden morning of turmeric, marigolds and blessings — get ready for joyful chaos, splashes of yellow and plenty of laughter.",
      start: "2027-02-13T10:00:00+05:30",
      end: "2027-02-13T13:00:00+05:30",
      venue: { ...PALACE, name: "Lakeside Lawns, Rajmahal Heritage Palace" },
      dressCode: "Yellow & sunshine hues",
      theme: { primary: "#B9770E", secondary: "#F2C14E", background: "#FFF5D9", text: "#5A3A07" },
    },
    {
      id: "sangeet",
      name: "Sangeet Night",
      tagline: "Music, dance & celebration",
      description:
        "An evening of music, dance and dazzling performances as our two families take the stage — bring your best moves!",
      start: "2027-02-13T19:00:00+05:30",
      end: "2027-02-13T23:30:00+05:30",
      venue: { ...PALACE, name: "Durbar Hall, Rajmahal Heritage Palace" },
      dressCode: "Festive glamour — pinks & golds",
      theme: { primary: "#B04A6F", secondary: "#C9A45C", background: "#FCEBEF", text: "#4D1F30" },
    },
    {
      id: "wedding",
      name: "Wedding Ceremony",
      tagline: "Seven vows, one forever",
      description:
        "Under the sacred mandap, with the holy fire as our witness, we take the seven pheras and promise each other a lifetime.",
      start: "2027-02-14T18:30:00+05:30",
      end: "2027-02-14T23:00:00+05:30",
      venue: { ...PALACE, name: "The Palace Gardens, Rajmahal Heritage Palace" },
      dressCode: "Traditional Indian attire",
      theme: { primary: "#8E1F2B", secondary: "#B69A62", background: "#FFFDF7", text: "#3F1218" },
    },
    {
      id: "reception",
      name: "Reception",
      tagline: "An elegant evening together",
      description:
        "Join us for an elegant evening of dinner, toasts and dancing as we celebrate as husband and wife for the very first time.",
      start: "2027-02-15T19:30:00+05:30",
      end: "2027-02-15T23:30:00+05:30",
      venue: {
        name: "Crystal Ballroom, The Lakeview Grand",
        addressLines: ["45 Fateh Sagar Road"],
        city: "Udaipur, Rajasthan 313004, India",
        mapsQuery: "Fateh Sagar Lake Udaipur Rajasthan",
      },
      dressCode: "Cocktail / Indo-western elegance",
      theme: { primary: "#9C6B5A", secondary: "#E3B9B4", background: "#F9EFE8", text: "#4A3027" },
    },
  ],

  gallery: {
    title: "Moments Together",
    subtitle: "A few frames from our journey so far",
    images: [
      { id: "g1", src: "/images/gallery/photo-01.svg", alt: "Pre-wedding photo 1 placeholder", caption: "Where it all began", width: 800, height: 1100, placeholder: true },
      { id: "g2", src: "/images/gallery/photo-02.svg", alt: "Pre-wedding photo 2 placeholder", caption: "Golden hour by the lake", width: 1200, height: 800, placeholder: true },
      { id: "g3", src: "/images/gallery/photo-03.svg", alt: "Pre-wedding photo 3 placeholder", caption: "Laughing at nothing", width: 800, height: 1000, placeholder: true },
      { id: "g4", src: "/images/gallery/photo-04.svg", alt: "Pre-wedding photo 4 placeholder", caption: "Our first trip together", width: 1000, height: 1000, placeholder: true },
      { id: "g5", src: "/images/gallery/photo-05.svg", alt: "Pre-wedding photo 5 placeholder", caption: "The proposal", width: 800, height: 1200, placeholder: true },
      { id: "g6", src: "/images/gallery/photo-06.svg", alt: "Pre-wedding photo 6 placeholder", caption: "Monsoon walks", width: 1200, height: 900, placeholder: true },
      { id: "g7", src: "/images/gallery/photo-07.svg", alt: "Pre-wedding photo 7 placeholder", caption: "Family dinners", width: 900, height: 1200, placeholder: true },
      { id: "g8", src: "/images/gallery/photo-08.svg", alt: "Pre-wedding photo 8 placeholder", caption: "Forever starts here", width: 1100, height: 800, placeholder: true },
    ],
    video: {
      kind: "none",
      title: "Our Pre-Wedding Film",
      description: "Our pre-wedding film will premiere here soon. Stay tuned!",
    },
  },

  invitation: {
    invocation: "॥ श्री गणेशाय नमः ॥",
    brideFamily: "Mrs. & Mr. Chaturvedi",
    groomFamily: "Mrs. & Mr. Gupta",
    request:
      "request the honour of your presence with family at the auspicious wedding ceremony of their beloved children",
    closing: "Your gracious presence and blessings will make our celebration complete.",
    rsvpNote: "Kindly confirm your presence by 15 January 2027",
    hosts: ["The Chaturvedi Family", "The Gupta Family"],
  },

  venue: {
    ...PALACE,
    description:
      "Overlooking the shimmering waters of Lake Pichola, the palace's courtyards, gardens and durbar hall will host every celebration of our wedding weekend.",
    photo: {
      src: "/images/venue/venue.svg",
      alt: "Wedding venue — photograph placeholder",
      width: 1200,
      height: 800,
      placeholder: true,
    },
    parking: [
      "Complimentary valet parking at the main palace gate.",
      "Additional parking at the Lake Palace Road public lot (3 min walk).",
      "Golf-cart shuttles run between the parking lot and the venue every 10 minutes.",
    ],
    travel: [
      { title: "By Air", detail: "Maharana Pratap Airport (UDR) is 25 km away — about 40 minutes by car." },
      { title: "By Train", detail: "Udaipur City Railway Station (UDZ) is 4 km away — about 15 minutes by car." },
      { title: "Local Transport", detail: "Pre-paid taxis and app cabs are available. Our team can arrange pickups — just let us know." },
    ],
    accommodation:
      "Rooms are reserved for out-station guests at the palace and The Lakeview Grand. Please contact the family to confirm your stay.",
  },

  whatsapp: {
    // ⚠️ Dummy number — replace with the couple's WhatsApp number (country code + number, digits only).
    phoneNumber: "910000000000",
    recipientLabel: "Neha & Rohit",
    greetingFormat:
      "Dear {bride} & {groom} ❤️\n\n{guest}{relationship} sends you lots of love and wishes!\n\n{message}\n\nWishing you a lifetime of happiness and togetherness!",
    templates: [
      {
        id: "blessings",
        label: "Blessings",
        message:
          "May your journey together be filled with love, laughter and countless beautiful moments. Congratulations to you both!",
      },
      {
        id: "forever",
        label: "Forever",
        message:
          "Here's to a love that grows stronger with every sunrise. Wishing you a forever full of joy!",
      },
      {
        id: "family",
        label: "Family",
        message:
          "Two wonderful families becoming one — we couldn't be happier for you. Lots of love and blessings!",
      },
      {
        id: "fun",
        label: "Fun",
        message:
          "Finally! 🎉 Can't wait to dance at the sangeet and eat all the mithai. Congratulations, you two!",
      },
      {
        id: "hindi",
        label: "शुभकामनाएँ",
        message:
          "आप दोनों को विवाह की हार्दिक शुभकामनाएँ! ईश्वर आपकी जोड़ी को सदा सलामत रखे।",
      },
    ],
    shareMessage:
      "You're invited! 💌 Neha & Rohit are getting married on 14 February 2027 in Udaipur. View the wedding invitation:",
  },

  guestbook: {
    sampleWishes: [
      {
        name: "Meera Kapoor",
        relationship: "Bride's best friend",
        message: "From college canteen gossip to your wedding day — I've loved every chapter. Love you both!",
      },
      {
        name: "Rohan Verma",
        relationship: "Groom's cousin",
        message: "Bhaiya, you finally found someone who laughs at your jokes. Congratulations! 🎉",
      },
      {
        name: "Nani",
        relationship: "Grandmother",
        message: "Sada khush raho, mere bachchon. Bahut saara aashirwad.",
      },
    ],
  },

  rsvp: {
    enabled: true,
    deadline: "2027-01-15T23:59:00+05:30",
    maxGuests: 8,
    dietaryOptions: ["Vegetarian", "Jain", "Vegan", "Non-vegetarian", "No preference"],
  },

  liveStream: {
    // Paste your YouTube Live / Zoom / Google Meet link to show a "Watch live" button during the ceremony.
    url: "",
    label: "Watch the pheras live",
    showFrom: "2027-02-14T17:30:00+05:30",
    showUntil: "2027-02-15T01:00:00+05:30",
  },

  music: {
    // Placeholder ambient track generated for this project (royalty-free).
    // Replace with your own licensed song, e.g. /music/our-song.mp3
    src: "/music/wedding-theme.wav",
    title: "Wedding theme",
    volume: 0.45,
  },

  uploads: {
    maxPhotoSizeMB: 30,
    maxVideoSizeMB: 2048,
    maxFilesPerBatch: 50,
    concurrency: 2,
    sessionsPerWindow: 120,
    windowMinutes: 15,
    rootFolderName: "Wedding Memories",
  },

  closing: {
    title: "Thank You",
    message:
      "Your love, blessings and presence mean the world to us. We can't wait to celebrate with you and create memories that will last a lifetime.",
    signature: "With love, Neha & Rohit",
  },

  seo: {
    title: "Neha & Rohit — Wedding Invitation · 14 February 2027",
    description:
      "With the blessings of Lord Ganesha, Neha Chaturvedi and Rohit Gupta invite you to celebrate their wedding in Udaipur, 12–15 February 2027.",
  },
};

export const coupleNames = `${wedding.bride.firstName} & ${wedding.groom.firstName}`;
