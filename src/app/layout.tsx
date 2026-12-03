import type { Metadata } from "next";
import "./globals.css";
import { AppChrome } from "@/components/AppChrome";

export const metadata: Metadata = {
  title: {
    default: "Buildemics | Student Public Directory & Research Showcase",
    template: "%s | Buildemics",
  },
  description:
    "Discover school students paired with PhD mentors at Buildemics. Explore AI-structured research profiles, projects, and skills in an LLM-indexable public directory.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  openGraph: {
    title: "Buildemics | Student Public Directory",
    description:
      "Explore student researchers, projects, and skills in the Buildemics public directory.",
    type: "website",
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
