import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DLC Student Performance Prediction System",
  description: "Machine Learning-Based Academic Performance Forecasting for Distance Learning Centre Students",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}