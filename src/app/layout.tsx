import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Cormorant_Garamond,
  DM_Sans,
  Instrument_Serif,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { PortfolioProvider } from "@/context/PortfolioContext";
import { PortalShell } from "@/components/PortalShell";
import { getHighlights, getProfile, getProjects } from "@/sanity/lib/queries";

const displaySerif = Cormorant_Garamond({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

const metricSerif = Instrument_Serif({
  variable: "--font-metric-serif",
  subsets: ["latin"],
  weight: ["400"],
});

const uiSans = DM_Sans({
  variable: "--font-ui-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const techMono = JetBrains_Mono({
  variable: "--font-tech-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Dhruv — Systems, AI & Product Engineering",
  description:
    "Portfolio of Dhruv: bare-metal Rust kernels, distributed Kubernetes microservices, multi-model AI pipelines, and precision product interfaces.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [projects, highlights, profile] = await Promise.all([
    getProjects(),
    getHighlights(),
    getProfile(),
  ]);

  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${displaySerif.variable} ${metricSerif.variable} ${uiSans.variable} ${techMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('portfolio-theme');document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark');}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased selection:bg-[#584dff] selection:text-white">
        <Suspense fallback={<div className="min-h-screen bg-[var(--bg)]" />}>
          <PortfolioProvider
            initialProjects={projects}
            initialHighlights={highlights}
            initialProfile={profile}
          >
            <PortalShell>{children}</PortalShell>
          </PortfolioProvider>
        </Suspense>
      </body>
    </html>
  );
}
