import { Navbar } from "../common/Navbar"
import type { ReactNode } from "react"

interface AppLayoutProps {
  children: ReactNode
}

export const AppLayout = ({ children }: AppLayoutProps) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Navbar />
      <main style={{ flex: 1, padding: "1rem" }}>{children}</main>
      <hr />
      <footer className="text-center text-black dark:text-gray-50 p-4 font-bold">
         © 2025 <div className="size-3 ml-auto mr-auto inline-flex  rounded-full bg-gradient-to-br from-yellow-200 to-blue-500"></div> Modulo 
      </footer>
    </div>
  )
}