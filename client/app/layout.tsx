import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Wayfind — Career Guidance Platform',
  description: 'AI-powered career recommendations and counseling for students.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-body min-h-screen">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
