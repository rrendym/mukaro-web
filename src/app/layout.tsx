import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ReferralTracker } from "@/components/ReferralTracker";
import { PwaRegister } from "@/components/PwaRegister";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2563EB",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://mukaro.id"),
  title: {
    default: "Mukaro — Platform QR Self-Order & POS Resto Modern",
    template: "%s | Mukaro",
  },
  description:
    "Platform SaaS multi-tenant QR Self-Order, Kasir POS, Manajemen Stok Resep, dan Pembayaran QRIS untuk kafe, restoran, dan food court di Indonesia.",
  openGraph: {
    title: "Mukaro — Ubah Antrean Kafe Jadi Transaksi Otomatis",
    description:
      "Sistem QR Self-Order, kasir POS, layar dapur live, stok bahan baku, dan pembayaran QRIS instan dengan 0% komisi transaksi.",
    url: "https://mukaro.id",
    siteName: "Mukaro",
    locale: "id_ID",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Mukaro",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icons/icon-192x192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} ${bricolage.variable} h-full antialiased scroll-smooth`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=localStorage.getItem('mukaro-theme');var d=p==='dark'||((!p||p==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-canvas text-text-primary">
        <ThemeProvider>
          <PwaRegister />
          <ReferralTracker />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
