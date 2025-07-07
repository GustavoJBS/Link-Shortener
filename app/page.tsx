"use client"

// pages/index.tsx
import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, onSnapshot, serverTimestamp, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import Head from 'next/head';
import AuthStatus from '../components/AuthStatus';

// Define types for LinkItem
interface LinkItemProps {
  link: {
    id: string;
    longUrl: string;
    shortCode: string;
    clicks: number;
    createdAt?: { toDate: () => Date };
  };
}

// LinkItem component
function LinkItem({ link }: LinkItemProps) {
  const shortUrl = `${window.location.origin}/${link.shortCode}`;

  const copyToClipboard = () => {
    const el = document.createElement('textarea');
    el.value = shortUrl;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    alert('Short URL copied to clipboard!');
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row items-start md:items-center justify-between space-y-2 md:space-y-0 md:space-x-4 mb-4 border border-gray-200">
      <div className="flex-1 overflow-hidden">
        <p className="text-sm text-gray-500 truncate">Original: <a href={link.longUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{link.longUrl}</a></p>
        <p className="font-semibold text-blue-700 break-all">
          Short: <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">{shortUrl}</a>
        </p>
        <p className="text-gray-600 text-sm">Clicks: {link.clicks}</p>
      </div>
      <button
        onClick={copyToClipboard}
        className="px-3 py-1 bg-green-500 text-white rounded-md shadow-sm hover:bg-green-600 transition duration-300 ease-in-out text-sm"
      >
        Copy Short URL
      </button>
    </div>
  );
}

export default function HomePage() {
  const { user, loading, db } = useAuth(); // Removed appId from useAuth destructuring
  const [longUrl, setLongUrl] = useState<string>('');
  const [userLinks, setUserLinks] = useState<LinkItemProps['link'][]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');

  // Get appId from environment variable
  const appId = process.env.NEXT_PUBLIC_APP_ID;

  useEffect(() => {
    if (!appId) {
      console.error("NEXT_PUBLIC_APP_ID is not defined. Please set it in your .env.local file.");
      setMessage("Application ID is not configured. Please check your environment variables.");
      return;
    }

    if (!loading && user && db) {
      const q = query(collection(db, `artifacts/${appId}/users/${user.uid}/shortened_urls`));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const links = snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
          id: doc.id,
          ...doc.data() as Omit<LinkItemProps['link'], 'id'>
        }));
        setUserLinks(links.sort((a, b) => (b.createdAt?.toDate()?.getTime() || 0) - (a.createdAt?.toDate()?.getTime() || 0)));
      }, (error) => {
        console.error("Error fetching user links:", error);
        setMessage("Error fetching your links.");
      });
      return () => unsubscribe();
    } else if (!loading && !user) {
      setUserLinks([]);
    }
  }, [user, loading, db, appId]); // Added appId to dependencies

  const generateShortCode = (): string => {
    return Math.random().toString(36).substring(2, 8);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setMessage("Please sign in to shorten URLs.");
      return;
    }
    if (!longUrl.trim()) {
      setMessage("Please enter a valid URL.");
      return;
    }
    if (!appId) {
      setMessage("Application ID is not configured. Cannot shorten URL.");
      return;
    }

    setIsSubmitting(true);
    setMessage('');

    try {
      const shortCode = generateShortCode();
      const urlsCollectionRef = collection(db, `artifacts/${appId}/users/${user.uid}/shortened_urls`);

      await addDoc(urlsCollectionRef, {
        longUrl: longUrl,
        shortCode: shortCode,
        userId: user.uid,
        clicks: 0,
        createdAt: serverTimestamp()
      });

      setLongUrl('');
      setMessage(`URL shortened successfully! Your short URL: ${window.location.origin}/${shortCode}`);
    } catch (error) {
      console.error("Error shortening URL:", error);
      setMessage("Failed to shorten URL. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <Head>
        <title>Next.js Firebase Link Shortener</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="w-full max-w-4xl bg-white rounded-xl shadow-2xl p-6 md:p-10">
        <header className="flex justify-between items-center mb-8 pb-4 border-b border-gray-200">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">🔗 Link Shortener</h1>
          <AuthStatus />
        </header>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Shorten a New URL</h2>
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
            <input
              type="url"
              value={longUrl}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLongUrl(e.target.value)}
              placeholder="Enter your long URL here (e.g., https://example.com/very/long/path)"
              className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-800"
              required
            />
            <button
              type="submit"
              disabled={isSubmitting || !user || !appId} // Disable if appId is missing
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition duration-300 ease-in-out font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Shortening...' : 'Shorten URL'}
            </button>
          </form>
          {message && (
            <p className="mt-4 text-center text-sm font-medium text-blue-600 bg-blue-50 p-3 rounded-md border border-blue-200">
              {message}
            </p>
          )}
          {!user && (
            <p className="mt-4 text-center text-sm font-medium text-red-600 bg-red-50 p-3 rounded-md border border-red-200">
              You need to be signed in to shorten URLs.
            </p>
          )}
          {!appId && (
            <p className="mt-4 text-center text-sm font-medium text-red-600 bg-red-50 p-3 rounded-md border border-red-200">
              Error: NEXT_PUBLIC_APP_ID is not configured. Please set it in your .env.local file.
            </p>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Your Shortened Links</h2>
          {loading ? (
            <p className="text-gray-600">Loading your links...</p>
          ) : !user ? (
            <p className="text-gray-600">Sign in to see your shortened links.</p>
          ) : userLinks.length === 0 ? (
            <p className="text-gray-600">You haven't shortened any links yet. Start by entering a URL above!</p>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {userLinks.map((link) => (
                <LinkItem key={link.id} link={link} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}