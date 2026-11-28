import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import ErrorBoundary from "@/components/ErrorBoundary";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";
import { ThemeProvider } from "@/components/ThemeProvider";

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
    statusBarStyle: "default",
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.cdnfonts.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.cdnfonts.com/css/proxima-nova-2"
          rel="stylesheet"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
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
          <ErrorBoundary>
            {children}
            <PwaInstallPrompt />
          </ErrorBoundary>
        </ThemeProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
