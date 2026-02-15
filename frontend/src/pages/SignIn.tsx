/**
 * Sign In Page
 * - Handles authentication flow
 * - Integrates with Clerk
 * - Supports OAuth providers
 * - Redirects after success
 * 
 * Features:
 * - Email/password login
 * - Social login buttons
 * - Error handling
 * - Loading states
 * - Remember me option
 */

import { SignIn } from "@clerk/clerk-react";
import { dark } from "@clerk/themes";

const SignInPage = () => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-[rgb(var(--bg))]">
            <SignIn 
            path="/sign-in"
             routing="path" 
             signUpUrl="/sign-up" 
             fallbackRedirectUrl="/dashboard" 
             appearance={{
                 theme: dark,
                 elements: {
                     formButtonPrimary: "bg-primary hover:bg-primary/90",
                     card: "bg-background",
                 }
             }}
             />
        </div>
    )
}

export default SignInPage;