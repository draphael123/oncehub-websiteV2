import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Oncehub Availability Dashboard',
  description: 'Availability dashboard for Oncehub scrape results',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0f172a] text-[#f1f5f9] antialiased">
        {children}
      </body>
    </html>
  );
}
