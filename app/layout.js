"use client";
import "./globals.css";
import Header from "@/components/Header/header";
import { SessionProvider } from "next-auth/react";

// Add metadata for your app here, e.g.:
// export const metadata = {
//   title: "My App",
//   description: "Describe your app here.",
// };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>
          <Header />
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
