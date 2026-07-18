import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Κεφαλονιά Καλοκαίρι 2026 — Εκδηλώσεις & Πανηγύρια",
  description: "Το συγκεντρωτικό πολιτιστικό ημερολόγιο της Κεφαλονιάς για τον Ιούλιο και τον Αύγουστο του 2026.",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="el">
      <body>
        {children}
        <Script id="google-translate-init" strategy="afterInteractive">
          {`
            (function () {
              var supported = ['en', 'it', 'fr', 'de', 'es', 'nl', 'ro', 'sq'];
              var browserLanguage = (navigator.language || '').slice(0, 2).toLowerCase();
              if (browserLanguage !== 'el' && supported.indexOf(browserLanguage) !== -1 && !document.cookie.includes('googtrans=')) {
                document.cookie = 'googtrans=/el/' + browserLanguage + ';path=/;SameSite=Lax';
              }

              window.googleTranslateElementInit = function () {
                new window.google.translate.TranslateElement({
                  pageLanguage: 'el',
                  includedLanguages: 'el,en,it,fr,de,es,nl,ro,sq',
                  autoDisplay: true,
                  layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
                }, 'google_translate_element');
              };
            })();
          `}
        </Script>
        <Script
          src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
