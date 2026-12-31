import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chinese & French Daily Learner",
  description: "Minimalist daily Chinese and French practice",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-background text-foreground">
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col border-x border-border/50 bg-card shadow-sm">
          {children}
        </div>
      </body>
    </html>
  );
}
