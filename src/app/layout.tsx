import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import ErrorBoundary from "@/components/ErrorBoundary";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";
import MobileSplashScreen from "@/components/MobileSplashScreen";
import { ThemeProvider } from "@/components/ThemeProvider";
import { DensityProvider } from "@/components/DensityProvider";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans-loaded",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono-loaded",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#090D16" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "paniund — ATS Resume Optimizer",
    template: "%s | paniund",
  },
  description:
    "paniund is an advanced ATS resume optimization and candidate intelligence platform. Engineered to maximize ATS match rates with precision telemetry.",
  keywords: [
    "paniund",
    "ATS resume optimizer",
    "resume parser",
    "job search tracker",
    "career operating system",
    "application tracking",
    "PWA",
  ],
  authors: [{ name: "paniund" }],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "paniund",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icons/icon-192.svg",
  },
  openGraph: {
    title: "paniund — ATS Resume Optimizer",
    description:
      "Analyze ATS gaps, optimize resumes with AI, and track applications with precision.",
    type: "website",
  },
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('paniund_theme');
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (saved === 'dark' || (!saved && prefersDark)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const umamiWebsiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  const umamiScriptUrl =
    process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL || "https://cloud.umami.is/script.js";

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=window.matchMedia("(max-width: 767px)").matches||window.matchMedia("(display-mode: standalone)").matches||Boolean(window.navigator.standalone);if(m&&sessionStorage.getItem("paniund_splash_seen")!=="1"){document.documentElement.classList.add("splash-pending");}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-[100dvh] bg-canvas-secondary text-ink antialiased transition-colors duration-200">
        {umamiWebsiteId && (
          <Script
            src={umamiScriptUrl}
            data-website-id={umamiWebsiteId}
            strategy="afterInteractive"
          />
        )}
        <ThemeProvider>
          <DensityProvider>
            <MobileSplashScreen />
            <ErrorBoundary>
              {children}
              <PwaInstallPrompt />
            </ErrorBoundary>
          </DensityProvider>
        </ThemeProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
