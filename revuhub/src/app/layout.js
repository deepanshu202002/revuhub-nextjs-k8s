import "./globals.css";
import { Inter } from "next/font/google";
import Navbar from "../components/Navbar";
import Providers from "./providers";
import { Suspense } from "react";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "RevuHub",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-gray-900`}>
        <Providers>
          <Suspense
            fallback={<div className="text-center p-4">Loading...</div>}
          >
            <Navbar />
            <main className="min-h-screen">{children}</main>
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
