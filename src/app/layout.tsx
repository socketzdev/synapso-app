import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import "@radix-ui/themes/styles.css";
import "@workos-inc/widgets/styles.css";
import "./globals.css";
import { ConvexClientProvider } from "@/components/convex-client-provider";
import { TRPCReactProvider } from "@/trpc/client";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { ShortcutsProvider } from "@/components/ShortcutsProvider";
import { ImageProtector } from "@/components/image-protector";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Synapso | Foco Sem Limites.",
  description: "Um espaço de trabalho centralizado para equipes construírem o impossível. Tarefas, Documentos e Insights em um só lugar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ImageProtector />
          <ConvexClientProvider>
            <TRPCReactProvider>
              <NuqsAdapter>
                {children}
              </NuqsAdapter>
              <Toaster />
            </TRPCReactProvider>
          </ConvexClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
