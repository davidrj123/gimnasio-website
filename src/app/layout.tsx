import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FITNESS CLUB — Supera tus Límites | Inscripción en Línea",
  description:
    "Club de entrenamiento de fuerza, hipertrofia, HIIT y coaching personalizado. Inscríbete en línea en minutos o agenda tu pase de prueba gratuito.",
  keywords: [
    "gimnasio",
    "inscripción gimnasio",
    "fitness club",
    "entrenamiento fuerza",
    "hipertrofia",
    "coaching personal",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0B0D",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${barlowCondensed.variable} ${barlow.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#0B0B0D] text-white antialiased selection:bg-[#E5A900] selection:text-[#0B0B0D]">
        {children}
      </body>
    </html>
  );
}
