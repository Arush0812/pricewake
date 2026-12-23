import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata = {
  title: "Pricewake | My watchlist",
  description: "Follow product prices and compare changes in your watchlist.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}

        <Toaster richColors />
      </body>
    </html>
  );
}

import "./watch.css";
