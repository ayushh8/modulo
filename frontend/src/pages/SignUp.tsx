import { SignUp } from "@clerk/clerk-react";
import { dark } from "@clerk/themes";

const SignUpPage = () => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-[rgb(var(--bg))]">
            <SignUp 
            routing="path"
            path="/sign-up"
            signInUrl="/sign-in"
            fallbackRedirectUrl="/dashboard"
            appearance={{ theme: dark,
                elements: {
                    formButtonPrimary: "bg-primary hover:bg-primary/90",
                    card: "bg-background",
                }
            }}
            />
        </div>
        
    )
}

export default SignUpPage;
