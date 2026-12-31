import "./globals.css";
import { Lobster } from "next/font/google";

const lobster = Lobster({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-lobster",
});

export const metadata = {
  title: "Heureuse Année",
  description: "Vœux de bonheur pour la nouvelle année",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={lobster.variable}>
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
