import type { Metadata } from "next";
import "./globals.css";
import { AppChrome } from "@/components/AppChrome";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://buildemics-student-directory-rho.vercel.app";

export const metadata: Metadata = {
  title: {
    default: "Buildemics Student Public Directory | Young Researchers & Builders",
    template: "%s | Buildemics Student Directory",
  },
  description:
    "Discover school students paired with PhD mentors at Buildemics. Explore AI-structured student research profiles, projects, and skills in an LLM-indexable public directory.",
  applicationName: "Buildemics Student Directory",
  keywords: [
    "Buildemics",
    "student research directory",
    "high school research",
    "PhD mentorship",
    "student projects",
    "STEM researchers",
    "AI portfolio",
    "LLM-indexable directory",
  ],
  authors: [{ name: "Buildemics", url: "https://www.buildemics.com" }],
  creator: "Buildemics",
  publisher: "Buildemics",
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Buildemics Student Public Directory",
    description:
      "Explore student researchers, projects, and skills mentored by PhDs at Buildemics.",
    url: siteUrl,
    siteName: "Buildemics Student Directory",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Buildemics Student Public Directory",
    description:
      "Explore student researchers, projects, and skills mentored by PhDs at Buildemics.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#F4F2FF" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col overflow-x-hidden bg-chalk text-brand-ink antialiased">
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  );
}
