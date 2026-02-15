/**
 * Clerk authentication helpers and hooks
 * - Handle sign-in/sign-out flows
 * - Manage user session
 * - Protect routes
 * - Get auth tokens for API requests
 */

// Add your auth implementation here

import {useUser, useAuth} from '@clerk/clerk-react';

export const useAuthState = () => {
    const {isLoaded, isSignedIn, user} = useUser();
    const {getToken} = useAuth();

    return {
        isAuthenticated: isSignedIn,
        isLoading: !isLoaded,
        user,
        getToken
    }
}