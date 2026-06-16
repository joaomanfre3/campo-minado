import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-jetbrains",
});

export const metadata: Metadata = {
  title: "Campo Minado",
  description:
    "O clássico Campo Minado no navegador: três níveis, primeiro clique sempre seguro, bandeiras, cronômetro e recorde. Funciona offline.",
  applicationName: "Campo Minado",
  openGraph: {
    title: "Campo Minado",
    description: "O clássico Campo Minado, com níveis, bandeiras e cronômetro.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#eef1f5",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${inter.variable} ${jetbrains.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
