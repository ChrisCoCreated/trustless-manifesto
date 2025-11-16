import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "We Are Trustless",
  description: "Tracking all addresses that signed the Trustless Manifesto on Ethereum",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

