/**
 * App Context Provider
 * - Manages global application state
 * - Provides theme settings
 * - Stores user preferences
 * - Maintains active document context
 * 
 * Available contexts:
 * - useTheme() - dark/light mode
 * - useActiveDocument() - current document
 * - usePreferences() - user settings
 */

import { createContext, useContext, useEffect, useState } from "react";
import {useUser, useAuth} from '@clerk/clerk-react';
import type { ReactNode } from "react";

type Theme = 'light' | 'dark';

type GetToken = () => Promise<string | null>;

interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
}

interface AppContextType {
    isAuthenticated: boolean | undefined;
    isLoading: boolean | undefined;
    user: any | null | undefined;
    getToken: GetToken
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const ThemeContext = createContext<ThemeContextType>({
    theme: 'light',
    toggleTheme: () => {},
});

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error("useAppContext must be used within an AppProvider");
    }
    return context;
}


export const AppProvider = ({ children }: { children: ReactNode }) => {
    const [theme, setTheme] = useState<Theme>(()=>{
        const saved = localStorage.getItem("theme");
        if (saved === "light" || saved === "dark") return saved;
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
});

    const toggleTheme = () => {
        setTheme(prev => {
            const newTheme = prev === 'light' ? 'dark' : 'light';
            localStorage.setItem("theme", newTheme);
            return newTheme;
        })
    }

    useEffect(()=>{
        document.documentElement.classList.remove('light', 'dark');
        document.documentElement.classList.add(theme);
    }, [theme])

    return (
        <ThemeContext.Provider value={{theme, toggleTheme}}>
            {children}
        </ThemeContext.Provider>
    )
}

export const AppContextProvider = ({children}: {children: ReactNode}) => {
    const {isLoaded, isSignedIn, user} = useUser();
    const {getToken} = useAuth();

    const value = {
        isAuthenticated: isSignedIn ?? false,
        isLoading: !isLoaded,
        user,
        getToken
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}