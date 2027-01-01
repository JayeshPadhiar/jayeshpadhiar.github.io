import "./globals.css";
import type { Metadata } from "next";
import { Onest } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import StageWatcher from "@/components/stage/StageWatcher";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "@fortawesome/fontawesome-free/css/all.min.css";

// Nothing is set heavier than medium.
const onest = Onest({
  subsets: ["latin"],
  weight: ["400", "500"],
});

const TITLE = `${SITE_NAME} | Founder & Builder`;
const DESCRIPTION =
  "Jayesh Padhiar, Jay for short, builds shippin.io so software can be launched, grown and sold. Blogs, articles, a bookshelf and what I'm doing now.";
const SHARE_IMAGE = "/images/profile-share.jpg";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s | ${SITE_NAME}` },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: SHARE_IMAGE, width: 948, height: 948, alt: SITE_NAME }],
  },
  twitter: { card: "summary" },
};

// Runs before first paint so the saved theme is applied without a flash.
const themeScript = `try{var t=localStorage.getItem("theme");document.documentElement.setAttribute("data-theme",t==="light"?"light":"dark")}catch(e){document.documentElement.setAttribute("data-theme","dark")}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${onest.className} antialiased min-h-dvh flex flex-col`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:border focus:border-foreground"
        >
          Skip to content
        </a>
        <div className="stage-ground" aria-hidden="true"></div>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <StageWatcher />
      </body>
    </html>
  );
}
