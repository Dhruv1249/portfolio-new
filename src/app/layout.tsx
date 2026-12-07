import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { PortfolioProvider } from "@/context/PortfolioContext";
import { PortalShell } from "@/components/PortalShell";

const displaySerif = Cormorant_Garamond({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${displaySerif.variable} ${uiSans.variable} ${techMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#584dff] selection:text-white">
        <PortfolioProvider>
          <PortalShell>{children}</PortalShell>
        </PortfolioProvider>
      </body>
    </html>
  );
}
