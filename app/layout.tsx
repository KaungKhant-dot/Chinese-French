import type { Metadata } from "next";
import { Noto_Sans_Myanmar, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const myanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "600", "700"],
  variable: "--font-myanmar",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DailySpeak — Chinese & French (English & မြန်မာ)",
  description:
    "Minimalist Duolingo-style daily language learning with English and Burmese support",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${myanmar.variable}`}>
      <body
        className="min-h-dvh bg-background text-foreground"
        style={{
          fontFamily:
            "var(--font-sans), var(--font-myanmar), 'Pyidaungsu', 'Padauk', system-ui, sans-serif",
        }}
      >
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col border-x border-border/50 bg-card shadow-sm">
          {children}
        </div>
      </body>
    </html>
  );
}
