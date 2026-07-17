import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AmplifyHub Outreach OS",
  description: "A focused UK prospecting tracker for web design outreach.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
