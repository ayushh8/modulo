import { useTheme } from "../hooks/useTheme";
import {Emoji, EmojiStyle} from "emoji-picker-react";
import { useNavigate } from "react-router-dom";
import { useClerk } from "@clerk/clerk-react";
import { useUser } from "@clerk/clerk-react";

const SignOutButton = () => {
    const {signOut} = useClerk();
    const navigate = useNavigate();
    const {user} = useUser();


    const handleSignOut = async () => {
      await signOut();
      navigate("/sign-in");
    }
    return (

        <button onClick={handleSignOut} className="p-2 font-bold inline-flex items-center rounded-lg cursor-pointer bg-white dark:bg-gray-800 absolute right-20">
          {user?.firstName ? 
          <>
          <span>Sign Out</span> 
          </> : 
          <>
          <span>Sign In</span>
          </>
}
        </button>
    )
}

export const ThemeToggle = () => {
    const {theme, toggleTheme} = useTheme();

    return (
        <button onClick={toggleTheme} className="p-2 rounded-lg cursor-pointer bg-white dark:bg-gray-800">
            {theme === "dark" ? <Emoji size={24} unified="2600-fe0f" emojiStyle={EmojiStyle.APPLE} /> : <Emoji size={24} unified="1f319" emojiStyle={EmojiStyle.APPLE} />}
        </button>
    )
}


export const Navbar = () => {
  const {user} = useUser();
  const navigate = useNavigate();

  const takeToHomePage = () => {
      navigate("/");
    }

  return (
    <nav className="flex w-full items-center justify-between border-t border-b border-neutral-200 px-4 py-4 dark:border-neutral-800">
      <div className="flex items-center gap-2 cursor-pointer" onClick={takeToHomePage}>
        <div className="size-7 rounded-full bg-gradient-to-br from-yellow-200 to-blue-500" />
        <h1 className="text-base font-bold md:text-2xl text-[rgb(var(--text))]">Modulo</h1>
      </div>
      {user?.firstName && 
      <>
      <span className="absolute inline-flex items-center right-50 font-bold text-[rgb(var(--text))]">Hello, {user?.firstName}! <Emoji size={20} unified="1f44b" emojiStyle={EmojiStyle.APPLE} />
      </span>
      </>
      }
      <SignOutButton />
        <ThemeToggle />
    </nav>
  );
};