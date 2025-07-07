// components/LinkItem.tsx
"use client";

import React from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Trash2 } from 'lucide-react'; // Import a trash icon

interface LinkItemProps {
  link: {
    id: string;
    longUrl: string;
    shortCode: string;
    clicks: number;
    createdAt?: { toDate: () => Date };
  };
  onDelete: (linkId: string) => void;
  isDeletingLoading: boolean; // New prop for loading state
}

function LinkItem({ link, onDelete, isDeletingLoading }: LinkItemProps) {
  const shortUrl = `${window.location.origin}/${link.shortCode}`;
  const { toast } = useToast();

  const copyToClipboard = () => {
    const el = document.createElement('textarea');
    el.value = shortUrl;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);

    toast({
      title: "Copied!",
      description: "Short URL copied to clipboard.",
      variant: "success",
    });
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row items-start md:items-center justify-between space-y-2 md:space-y-0 md:space-x-4 mb-4 border border-gray-200">
      <div className="flex-1 overflow-hidden max-w-full">
        <p className="text-sm text-gray-500 truncate max-w-full">Original: <a href={link.longUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{link.longUrl}</a></p>
        <p className="font-semibold text-blue-700 break-all">
          Short: <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">{shortUrl}</a>
        </p>
        <p className="text-gray-600 text-sm">Clicks: {link.clicks}</p>
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={copyToClipboard}
          className="px-3 py-1 bg-green-500 text-white rounded-md shadow-sm hover:bg-green-600 transition duration-300 ease-in-out text-sm"
        >
          Copy Short URL
        </button>
        <button
          onClick={() => onDelete(link.id)}
          className="cursor-pointer p-2 bg-red-500 text-white rounded-md shadow-sm hover:bg-red-600 transition duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Delete link"
          disabled={isDeletingLoading} // Disable button when deleting
        >
          {isDeletingLoading ? (
            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}

export default LinkItem;