// app/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, onSnapshot, serverTimestamp, QueryDocumentSnapshot, DocumentData, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import AuthStatus from '../components/AuthStatus';
import LinkItem from '../components/LinkItem';
import ConfirmationModal from '../components/ConfirmationModal';
import { useToast } from '@/components/ui/use-toast';

interface LinkItemData {
  id: string;
  longUrl: string;
  shortCode: string;
  clicks: number;
  createdAt?: { toDate: () => Date };
}

export default function HomePage() {
  const { user, loading, db } = useAuth();
  const [longUrl, setLongUrl] = useState<string>('');
  const [userLinks, setUserLinks] = useState<LinkItemData[]>([]);
  const [isShorteningLoading, setIsShorteningLoading] = useState<boolean>(false); // New state for shortening
  const [isDeletingLoading, setIsDeletingLoading] = useState<boolean>(false);   // New state for deleting
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [linkToDeleteId, setLinkToDeleteId] = useState<string | null>(null);

  const appId = process.env.NEXT_PUBLIC_APP_ID;

  useEffect(() => {
    if (!appId) {
      console.error("NEXT_PUBLIC_APP_ID is not defined. Please set it in your .env.local file.");
      toast({
        title: "Configuration Error",
        description: "Application ID is not configured. Please set it in your .env.local file.",
        variant: "destructive",
      });
      return;
    }

    if (!loading && user && db) {
      const q = query(collection(db, `artifacts/${appId}/users/${user.uid}/shortened_urls`));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const links = snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
          id: doc.id,
          ...doc.data() as Omit<LinkItemData, 'id'>
        }));
        setUserLinks(links.sort((a, b) => (b.createdAt?.toDate()?.getTime() || 0) - (a.createdAt?.toDate()?.getTime() || 0)));
      }, (error) => {
        console.error("Error fetching user links:", error);
        toast({
          title: "Error",
          description: "Error fetching your links.",
          variant: "destructive",
        });
      });
      return () => unsubscribe();
    } else if (!loading && !user) {
      setUserLinks([]);
    }
  }, [user, loading, db, appId, toast]);

  const generateShortCode = (): string => {
    return Math.random().toString(36).substring(2, 8);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to shorten URLs.",
        variant: "destructive",
      });
      return;
    }
    if (!longUrl.trim()) {
      toast({
        title: "Input Error",
        description: "Please enter a valid URL.",
        variant: "destructive",
      });
      return;
    }
    if (!appId) {
      toast({
        title: "Configuration Error",
        description: "Application ID is not configured. Cannot shorten URL.",
        variant: "destructive",
      });
      return;
    }

    setIsShorteningLoading(true); // Set loading true
    // setMessage(''); // No longer needed for toasts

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
      toast({
        title: "Link Shortened!",
        description: `Your short URL: ${window.location.origin}/${shortCode}`,
        variant: "success",
      });
    } catch (error) {
      console.error("Error shortening URL:", error);
      toast({
        title: "Shortening Failed",
        description: "Failed to shorten URL. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsShorteningLoading(false); // Set loading false
    }
  };

  const confirmDelete = (linkId: string) => {
    setLinkToDeleteId(linkId);
    setIsModalOpen(true);
  };

  const handleDeleteLink = async () => {
    if (!user || !db || !appId || !linkToDeleteId) {
      toast({
        title: "Error",
        description: "Could not delete link. Missing information.",
        variant: "destructive",
      });
      setIsModalOpen(false);
      setLinkToDeleteId(null);
      return;
    }

    setIsDeletingLoading(true);

    try {
      const linkDocRef = doc(db, `artifacts/${appId}/users/${user.uid}/shortened_urls`, linkToDeleteId);
      await deleteDoc(linkDocRef);
      toast({
        title: "Link Deleted",
        description: "The shortened link has been successfully deleted.",
        variant: "success",
      });
    } catch (error) {
      console.error("Error deleting link:", error);
      toast({
        title: "Deletion Failed",
        description: "Failed to delete the link. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsModalOpen(false);
      setLinkToDeleteId(null);
      setIsDeletingLoading(false); // Set loading false
    }
  };

  const handleCancelDelete = () => {
    setIsModalOpen(false);
    setLinkToDeleteId(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-2xl p-6 md:p-10">
        <header className="flex flex-col gap-6 md:flex-row justify-between items-center mb-8 pb-4 border-b border-gray-200">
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
              disabled={isShorteningLoading || !user || !appId} // Disable button when shortening
              className="cursor-pointer px-6 py-3 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition duration-300 ease-in-out font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isShorteningLoading ? ( // Show loading text/spinner
                <span className="flex items-center">
                  <svg className="animate-spin h-5 w-5 mr-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Shortening...
                </span>
              ) : (
                'Shorten URL'
              )}
            </button>
          </form>
          {!user && !loading && (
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
            <p className="text-gray-600">You haven&apos;t shortened any links yet. Start by entering a URL above!</p>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {userLinks.map((link) => (
                <LinkItem
                  key={link.id}
                  link={link}
                  onDelete={confirmDelete}
                  isDeletingLoading={isDeletingLoading && linkToDeleteId === link.id} // Pass loading state specific to this item
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmationModal
        isOpen={isModalOpen}
        title="Confirm Deletion"
        message="Are you sure you want to delete this shortened link? This action cannot be undone."
        onConfirm={handleDeleteLink}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}