import { DM_Sans, Fraunces } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import ChatWidget from "@/components/ai/ChatWidget";
import "./globals.css";

const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });
const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });

export const metadata = {
  title: { default: "CaterPro", template: "%s | CaterPro" },
  description: "Discover and book catering packages for your events.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body className="min-h-screen antialiased">
        {children}
        <ChatWidget />
        <Toaster theme="light" richColors position="top-center" />
      </body>
    </html>
  );
}