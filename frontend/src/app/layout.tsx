import type { Metadata } from "next";
import "./globals.css";
import { DatasetProvider } from "@/lib/store";
import { ThemeProvider } from "@/lib/theme";
import Header from "@/components/layout/Header";
import { Geist, Plus_Jakarta_Sans } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "DataSense — Web-Based Data Analysis & Cleaning Platform",
  description: "Fast, no-code data exploration, cleaning, transformation, statistical analysis, and interactive visualization in the browser.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable, plusJakarta.variable)}>
      <body className="min-h-screen bg-background text-foreground flex flex-col antialiased selection:bg-[#6B2BEA]/15 selection:text-[#010205]">
        <ThemeProvider>
          <DatasetProvider>
            <Header />
            <main className="flex-1 flex flex-col">
              {children}
            </main>
          </DatasetProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
