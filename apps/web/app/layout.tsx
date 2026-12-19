import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AssistantFab } from "@/components/assistant/assistant-launcher";
import { ChatDrawer } from "@/components/assistant/chat-drawer";
import { ChatProvider } from "@/components/assistant/chat-provider";
import { CartBar } from "@/components/layout/cart-bar";
import { Header } from "@/components/layout/header";
import { ThemeVariables } from "@/components/layout/theme-variables";
import { SheetsProvider } from "@/components/commerce/sheets";
import { ShopProvider } from "@/components/providers/shop-provider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Fairdeal Market: groceries in 10 minutes",
  description: "Personalized grocery shopping with an AI shopping assistant.",
};

export const viewport: Viewport = { themeColor: "#0F7B5F" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <head>
        <ThemeVariables />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <ShopProvider>
          <SheetsProvider>
            <ChatProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <CartBar />
              <AssistantFab />
              <ChatDrawer />
            </ChatProvider>
          </SheetsProvider>
        </ShopProvider>
      </body>
    </html>
  );
}
