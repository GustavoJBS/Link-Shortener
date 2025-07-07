// app/layout.tsx
import './globals.css';
import { AuthUserProvider } from '../context/AuthContext'; // This is a Client Component
import { Inter } from 'next/font/google';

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
        <AuthUserProvider> {/* AuthUserProvider is a client component */}
          {children}
        </AuthUserProvider>
      </body>
    </html>
  );
}