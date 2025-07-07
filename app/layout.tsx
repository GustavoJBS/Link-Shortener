// app/layout.tsx
import './globals.css';
import { AuthUserProvider } from '../context/AuthContext';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/toaster'; // Import Toaster

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Next.js Firebase Link Shortener',
  description: 'A simple link shortener built with Next.js and Firebase.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body>
        <AuthUserProvider>
          {children}
        </AuthUserProvider>
        <Toaster /> {/* Place Toaster here */}
      </body>
    </html>
  );
}