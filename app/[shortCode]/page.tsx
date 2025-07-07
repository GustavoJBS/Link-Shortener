"use client";

import React, { useEffect, useState } from 'react';
import { collectionGroup, query, where, updateDoc, getDocs, DocumentData, DocumentReference } from 'firebase/firestore';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function ShortCodeRedirectPage() {
  const params = useParams();
  const shortCode = params.shortCode as string | undefined;
  const { db } = useAuth();
  const [redirectStatus, setRedirectStatus] = useState<string>('Loading...');

  const appId = process.env.NEXT_PUBLIC_APP_ID;

  useEffect(() => {
    document.title = "Redirecting...";
  }, []);

  useEffect(() => {
    const handleRedirect = async () => {
      if (!shortCode || !db || !appId) {
        setRedirectStatus('Invalid link, database not ready, or application ID not configured.');
        return;
      }

      try {
        let longUrl: string | null = null;
        let linkDocRef: DocumentReference<DocumentData> | null = null;
        let initialClicks: number = 0;

        // --- CHANGE STARTS HERE ---
        // Use collectionGroup to query across all 'shortened_urls' subcollections
        const linksCollectionGroupRef = collectionGroup(db, 'shortened_urls');
        const linkQuery = query(linksCollectionGroupRef, where("shortCode", "==", shortCode));
        const linkSnapshot = await getDocs(linkQuery);

        if (!linkSnapshot.empty) {
          const linkDoc = linkSnapshot.docs[0];
          const linkData = linkDoc.data();
          longUrl = linkData.longUrl;
          linkDocRef = linkDoc.ref; // .ref correctly returns a DocumentReference
          initialClicks = linkData.clicks || 0;
        }
        // --- CHANGE ENDS HERE ---

        if (longUrl && linkDocRef) {
          await updateDoc(linkDocRef, {
            clicks: initialClicks + 1
          });
          setRedirectStatus('Redirecting...');
          window.location.replace(longUrl);
        } else {
          setRedirectStatus('Shortened link not found.');
        }
      } catch (error) {
        console.error("Error redirecting or tracking click:", error);
        setRedirectStatus('An error occurred during redirection.');
      }
    };

    if (shortCode && db && appId) {
      handleRedirect();
    }
  }, [shortCode, db, appId]);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center font-sans">
      <div className="text-center p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{redirectStatus}</h1>
        {redirectStatus.includes('error') || redirectStatus.includes('not found') ? (
          <p className="text-gray-600">Please check the URL or try again later.</p>
        ) : (
          <p className="text-gray-600">If you are not redirected, there might be an issue with the link.</p>
        )}
      </div>
    </div>
  );
}