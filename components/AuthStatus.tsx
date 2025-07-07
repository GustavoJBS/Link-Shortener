// components/AuthStatus.tsx
import React from 'react';
import { useAuth } from '../context/AuthContext'; // Adjust path if your context is elsewhere

/**
 * AuthStatus Component
 * Displays the current user's authentication status and provides
 * buttons for signing in with Google or signing out.
 */
function AuthStatus() {
  const { user, loading, signInWithGoogle, signOutUser } = useAuth();

  if (loading) {
    return <div className="text-gray-600">Loading authentication...</div>;
  }

  return (
    <div className="flex items-center space-x-4">
      {user ? (
        // If a user is logged in, display their name/email and a Sign Out button
        <>
          <span className="text-gray-700 text-sm md:text-base">
            Welcome, {user.displayName || user.email || user.uid}
          </span>
          <button
            onClick={signOutUser}
            className="cursor-pointer px-4 py-2 bg-red-500 text-white rounded-lg shadow-md hover:bg-red-600 transition duration-300 ease-in-out text-sm md:text-base"
          >
            Sign Out
          </button>
        </>
      ) : (
        // If no user is logged in, display a Sign In with Google button
        <button
          onClick={signInWithGoogle}
          className="cursor-pointer px-4 py-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 transition duration-300 ease-in-out text-sm md:text-base"
        >
          Sign In with Google
        </button>
      )}
    </div>
  );
}

export default AuthStatus;