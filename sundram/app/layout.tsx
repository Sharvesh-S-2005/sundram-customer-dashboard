import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SUN-DRAM · Zero Trust Platform",
  description: "Zero Trust Security Platform Dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: "#0A0C10" }}>{children}</body>
    </html>
  );
}
