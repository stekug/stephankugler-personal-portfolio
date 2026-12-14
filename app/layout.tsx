import type { Metadata } from "next";

import { roboto } from "./_components/fonts";

import "@/app/_styles/globals.css";
import Header from "./_components/Header";
import PageBackground from "./_components/PageBackground";

export const metadata: Metadata = {
  title: "Stephan Kugler - portfolio",
  description: "A portfolio about Stephan Kugler, made by Stephan Kugler.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html data-scroll-behavior="smooth">
      <body
        className={`${roboto.className} relative isolate flex min-h-screen flex-col bg-surface-1 text-primary-1 antialiased`}
      >
        <PageBackground />
        <Header />
        <div>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
