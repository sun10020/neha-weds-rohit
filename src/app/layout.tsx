import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Great_Vibes, Lato, Tiro_Devanagari_Hindi } from "next/font/google";
import { wedding } from "@/config/wedding";
import { getSiteUrl } from "@/lib/site";
import { SvgDefs } from "@/components/illustrations/SvgDefs";
import { INTRO_STORAGE_KEY } from "@/lib/constants";
import { LANG_STORAGE_KEY } from "@/i18n/translate";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-lato",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-great-vibes",
  display: "swap",
});

const tiro = Tiro_Devanagari_Hindi({
  subsets: ["devanagari"],
  weight: "400",
  variable: "--font-tiro",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: wedding.seo.title,
    template: `%s · ${wedding.bride.firstName} & ${wedding.groom.firstName}`,
  },
  description: wedding.seo.description,
  applicationName: `${wedding.bride.firstName} & ${wedding.groom.firstName} Wedding`,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: `${wedding.bride.firstName} & ${wedding.groom.firstName}`,
    title: wedding.seo.title,
    description: wedding.seo.description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: wedding.seo.title,
    description: wedding.seo.description,
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#f8f3e9",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before first paint: skips the welcome screen for returning visitors (same tab session)
// and applies the saved / ?lang= language, both without a flash.
const headScript = `try{var d=document.documentElement;if(sessionStorage.getItem(${JSON.stringify(INTRO_STORAGE_KEY)})==="1")d.dataset.intro="seen";var p=new URLSearchParams(location.search).get("lang");if(p==="hi"||p==="en")localStorage.setItem(${JSON.stringify(LANG_STORAGE_KEY)},p);var l=localStorage.getItem(${JSON.stringify(LANG_STORAGE_KEY)});if(l==="hi"){d.dataset.lang="hi";d.lang="hi"}}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${lato.variable} ${greatVibes.variable} ${tiro.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ivory focus:px-4 focus:py-2 focus:shadow"
        >
          Skip to content
        </a>
        <SvgDefs />
        {children}
      </body>
    </html>
  );
}
